/* Runs `node learn/gui.js` and exchanges one line per request with it. The
 * answers come in the order of the requests, so a queue pairs them up. */

#include "app.h"

#include <string.h>

struct Engine {
    App *app;
    GSubprocess *process;
    GDataInputStream *output;
    GCancellable *stop;
    GQueue *waiting;        /* of struct Request */
};

typedef struct {
    EngineReply reply;
    gpointer data;
    GDestroyNotify release;
} Request;

static void request_free(gpointer pointer)
{
    Request *request = pointer;

    if (request->release != NULL) {
        request->release(request->data);
    }
    g_free(request);
}

static void read_next(Engine *engine);

static void got_line(GObject *source, GAsyncResult *result, gpointer data)
{
    GError *error = NULL;
    char *line = g_data_input_stream_read_line_finish(G_DATA_INPUT_STREAM(source), result, NULL, &error);

    if (g_error_matches(error, G_IO_ERROR, G_IO_ERROR_CANCELLED)) {
        g_error_free(error);    /* the engine was closed: `data` is gone */
        return;
    }
    Engine *engine = data;
    App *app = engine->app;
    if (line == NULL) {
        g_clear_error(&error);
        app->engine_stopped = TRUE;
        if (app->closing) {
            gtk_window_destroy(app->window);
            return;
        }
        app_failed(app, T("The lesson engine stopped. Close CodeLearner and open it again."));
        return;
    }
    if (app->debug) {
        g_printerr("engine > %.400s%s\n", line, strlen(line) > 400 ? "..." : "");
    }

    Request *request = g_queue_pop_head(engine->waiting);
    GVariant *answer = g_variant_parse(G_VARIANT_TYPE_VARDICT, line, NULL, NULL, &error);
    g_free(line);
    read_next(engine);
    if (request == NULL) {
        g_printerr("codelearner-gui: an answer nobody asked for\n");
    } else if (answer == NULL) {
        app_failed(app, error->message);
    } else if (field_text(answer, "failed") != NULL) {
        app_failed(app, field_text(answer, "failed"));
    } else {
        request->reply(answer, request->data);
    }
    g_clear_error(&error);
    g_clear_pointer(&answer, g_variant_unref);
    g_clear_pointer(&request, request_free);
}

static void read_next(Engine *engine)
{
    g_data_input_stream_read_line_async(engine->output, G_PRIORITY_DEFAULT, engine->stop, got_line, engine);
}

Engine *engine_new(App *app)
{
    GSubprocessLauncher *launcher = g_subprocess_launcher_new(G_SUBPROCESS_FLAGS_STDIN_PIPE | G_SUBPROCESS_FLAGS_STDOUT_PIPE);
    char *script = g_build_filename(app->root, "learn", "gui.js", NULL);
    GError *error = NULL;
    gboolean portuguese = g_strcmp0(app->settings.language, "pt-pt") == 0;

    g_subprocess_launcher_setenv(launcher, "CODELEARNER_LANG", portuguese ? "pt-pt" : "", TRUE);
    GSubprocess *process = g_subprocess_launcher_spawn(launcher, &error, "node", script, NULL);
    g_free(script);
    g_object_unref(launcher);
    if (process == NULL) {
        app_failed(app, T("The courses need Node.js, and it could not be started. Install it (the package is usually called nodejs), then open CodeLearner again."));
        g_error_free(error);
        return NULL;
    }

    Engine *engine = g_new0(Engine, 1);
    engine->app = app;
    engine->process = process;
    engine->output = g_data_input_stream_new(g_subprocess_get_stdout_pipe(process));
    engine->stop = g_cancellable_new();
    engine->waiting = g_queue_new();
    read_next(engine);
    return engine;
}

static void add_json_text(GString *out, const char *text)
{
    g_string_append_c(out, '"');
    for (const char *p = text; *p != '\0'; p++) {
        if (*p == '"' || *p == '\\') {
            g_string_append_printf(out, "\\%c", *p);
        } else if ((unsigned char)*p < 0x20) {
            g_string_append_printf(out, "\\u%04x", *p);
        } else {
            g_string_append_c(out, *p);
        }
    }
    g_string_append_c(out, '"');
}

/* The strings after `name`, up to NULL, are the request's arguments. */
void engine_ask(Engine *engine, EngineReply reply, gpointer data, GDestroyNotify release,
                const char *name, ...)
{
    if (engine == NULL) {
        if (release != NULL) {
            release(data);
        }
        return;
    }
    Request *request = g_new(Request, 1);
    GString *line = g_string_new("[");
    va_list arguments;
    GError *error = NULL;

    *request = (Request){ reply, data, release };
    g_queue_push_tail(engine->waiting, request);
    add_json_text(line, name);
    va_start(arguments, name);
    for (const char *text; (text = va_arg(arguments, const char *)) != NULL;) {
        g_string_append_c(line, ',');
        add_json_text(line, text);
    }
    va_end(arguments);
    g_string_append(line, "]\n");
    if (engine->app->debug) {
        g_printerr("engine < %.200s%s", line->str, line->len > 200 ? "...\n" : "");
    }
    /* This only waits if the engine is busy and the pipe (64 KiB on Linux)
     * is full, which takes a very long practice file. */
    if (!g_output_stream_write_all(g_subprocess_get_stdin_pipe(engine->process), line->str, line->len, NULL, NULL, &error)) {
        g_printerr("codelearner-gui: %s\n", error->message);    /* got_line tells the user */
        g_error_free(error);
    }
    g_string_free(line, TRUE);
}

/* Requests already sent are still carried out: closing its input ends the
 * engine only after it has read every line, so a last save is not lost. */
void engine_free(Engine *engine)
{
    if (engine == NULL) {
        return;
    }
    g_cancellable_cancel(engine->stop);
    g_output_stream_close(g_subprocess_get_stdin_pipe(engine->process), NULL, NULL);
    g_queue_free_full(engine->waiting, request_free);
    g_object_unref(engine->output);
    g_object_unref(engine->process);
    g_object_unref(engine->stop);
    g_free(engine);
}

const char *field_text(GVariant *dictionary, const char *name)
{
    const char *text = NULL;

    g_variant_lookup(dictionary, name, "&s", &text);
    return text;
}

int field_number(GVariant *dictionary, const char *name)
{
    int number = 0;

    g_variant_lookup(dictionary, name, "i", &number);
    return number;
}

gboolean field_true(GVariant *dictionary, const char *name)
{
    gboolean yes = FALSE;

    g_variant_lookup(dictionary, name, "b", &yes);
    return yes;
}

GVariant *field_list(GVariant *dictionary, const char *name)
{
    GVariant *list = g_variant_lookup_value(dictionary, name, G_VARIANT_TYPE("av"));

    return list != NULL ? list : g_variant_ref_sink(g_variant_new("av", NULL));
}

GVariant *list_item(GVariant *list, gsize i)
{
    GVariant *item;

    g_variant_get_child(list, i, "v", &item);
    return item;
}

/* The text belongs to the list. */
const char *list_text(GVariant *list, gsize i)
{
    GVariant *item = list_item(list, i);
    const char *text = g_variant_get_string(item, NULL);

    g_variant_unref(item);
    return text;
}
