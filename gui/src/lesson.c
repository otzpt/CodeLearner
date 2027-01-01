/* Everything shown in the page: the start page, a course's page, the screens
 * of a lesson, its exercises, and Remember's questions. */

#include "app.h"

#include <string.h>

/* ------------------------------------------------------------ small pieces */

static GtkWidget *label(const char *text, const char *css_class)
{
    GtkWidget *widget = gtk_label_new(text);

    gtk_label_set_xalign(GTK_LABEL(widget), 0);
    gtk_label_set_wrap(GTK_LABEL(widget), TRUE);
    gtk_label_set_wrap_mode(GTK_LABEL(widget), PANGO_WRAP_WORD_CHAR);
    /* Longer lines are hard to read; code gets the whole column. */
    gtk_label_set_max_width_chars(GTK_LABEL(widget), 75);
    gtk_widget_set_halign(widget, GTK_ALIGN_START);
    if (css_class != NULL) {
        gtk_widget_add_css_class(widget, css_class);
    }
    return widget;
}

static GtkWidget *add(GtkWidget *box, GtkWidget *child)
{
    gtk_box_append(GTK_BOX(box), child);
    return child;
}

/* Text the student may want to copy. */
static GtkWidget *add_text(GtkWidget *box, const char *text, const char *css_class)
{
    GtkWidget *widget = label(text, css_class);

    gtk_label_set_selectable(GTK_LABEL(widget), TRUE);
    return add(box, widget);
}

static GtkWidget *add_title(GtkWidget *box, const char *text)
{
    return add(box, label(text, "title"));
}

static GtkWidget *button(const char *text, GCallback clicked, gpointer data)
{
    GtkWidget *widget = gtk_button_new_with_label(text);

    g_signal_connect(widget, "clicked", clicked, data);
    return widget;
}

static void clear(GtkWidget *box)
{
    GtkWidget *child;

    while ((child = gtk_widget_get_first_child(box)) != NULL) {
        gtk_box_remove(GTK_BOX(box), child);
    }
}

static GtkWidget *row_of_buttons(void)
{
    GtkWidget *row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);

    gtk_widget_set_margin_top(row, 4);
    return row;
}

static void colour_span(int start, int end, enum Kind kind, gpointer data)
{
    gpointer *both = data;
    PangoAttrList *attributes = both[0];
    App *app = both[1];
    GdkRGBA colour;

    gdk_rgba_parse(&colour, highlight_colour(kind, app->dark));
    PangoAttribute *attribute = pango_attr_foreground_new((guint16)(colour.red * 65535), (guint16)(colour.green * 65535), (guint16)(colour.blue * 65535));
    attribute->start_index = (guint)start;
    attribute->end_index = (guint)end;
    pango_attr_list_insert(attributes, attribute);
}

/* A label that keeps its lines, in a frame that scrolls sideways. */
static GtkWidget *framed(GtkWidget *text, const char *css_class)
{
    GtkWidget *scroller = gtk_scrolled_window_new();

    gtk_label_set_wrap(GTK_LABEL(text), FALSE);
    gtk_label_set_selectable(GTK_LABEL(text), TRUE);
    gtk_widget_set_valign(text, GTK_ALIGN_START);
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(scroller), GTK_POLICY_AUTOMATIC, GTK_POLICY_NEVER);
    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(scroller), text);
    gtk_widget_add_css_class(scroller, css_class);
    return scroller;
}

static void add_code(App *app, GtkWidget *box, const char *code)
{
    GtkWidget *text = label(code, "code");
    PangoAttrList *attributes = pango_attr_list_new();
    gpointer both[] = { attributes, app };

    highlight(code, app->course, colour_span, both);
    gtk_label_set_attributes(GTK_LABEL(text), attributes);
    pango_attr_list_unref(attributes);
    add(box, framed(text, "block"));
}

/* Output or an expected result: `lines` has {text, typed}, and what is typed
 * is bold. */
static void add_lines(GtkWidget *box, GVariant *lines, const char *title)
{
    enum { MOST = 200 };
    gsize count = g_variant_n_children(lines);
    GString *markup = g_string_new(NULL);

    if (count == 0) {
        g_string_free(markup, TRUE);
        return;
    }
    for (gsize i = 0; i < count && i < MOST; i++) {
        GVariant *line = list_item(lines, i);
        const char *typed = field_text(line, "typed");
        char *plain = g_markup_escape_text(field_text(line, "text"), -1);

        g_string_append_printf(markup, "%s%s", i > 0 ? "\n" : "", plain);
        if (typed != NULL) {
            char *bold = g_markup_escape_text(typed, -1);

            g_string_append_printf(markup, "<b><u>%s</u></b>", bold);
            g_free(bold);
        }
        g_free(plain);
        g_variant_unref(line);
    }
    if (count > MOST) {
        g_string_append(markup, "\n...");
    }
    add(box, label(title, "small"));
    GtkWidget *text = label(NULL, "code");
    gtk_label_set_markup(GTK_LABEL(text), markup->str);
    add(box, framed(text, "output"));
    g_string_free(markup, TRUE);
}

static void add_warnings(GtkWidget *box, GVariant *answer)
{
    GVariant *warnings = field_list(answer, "warnings");

    for (gsize i = 0; i < g_variant_n_children(warnings); i++) {
        add_text(box, list_text(warnings, i), "warning");
    }
    g_variant_unref(warnings);
}

static void add_error(GtkWidget *box, GVariant *answer)
{
    const char *error = field_text(answer, "error");
    int line = field_number(answer, "line");

    if (error == NULL) {
        return;
    }
    char *text = line > 0 ? g_strdup_printf("%s (%s %d)", error, T("line"), line) : g_strdup(error);
    add_text(box, text, "error");
    g_free(text);
    if (field_text(answer, "meaning") != NULL) {
        text = g_strdup_printf("%s %s", T("What this means:"), field_text(answer, "meaning"));
        add_text(box, text, NULL);
        g_free(text);
    }
}

/* Lines set out in columns only line up in a fixed-width font. */
static gboolean has_columns(const char *text)
{
    return strstr(text, "   ") != NULL || strstr(text, "\n  ") != NULL;
}

/* ------------------------------------------------------- running examples */

typedef struct {
    App *app;
    GtkWidget *box;     /* where the result goes; it may be off screen by then */
    char *course, *number, *screen, *index;
} Run;

static void run_free(gpointer pointer)
{
    Run *run = pointer;

    g_object_unref(run->box);
    g_free(run->course);
    g_free(run->number);
    g_free(run->screen);
    g_free(run->index);
    g_free(run);
}

static void run_next(App *app);

static void got_run(GVariant *answer, gpointer data)
{
    Run *run = data;
    const char *command = field_text(answer, "command");

    clear(run->box);
    if (command != NULL) {
        char *text = g_strdup_printf("%s %s", T("Command:"), command);
        add_text(run->box, text, "small");
        g_free(text);
    }
    add_warnings(run->box, answer);
    if (field_text(answer, "note") != NULL) {
        add_text(run->box, field_text(answer, "note"), "small");
    }
    GVariant *lines = field_list(answer, "lines");
    add_lines(run->box, lines, T("Output"));
    g_variant_unref(lines);
    add_error(run->box, answer);
    run->app->running = FALSE;
    run_next(run->app);
}

/* One example at a time, and only those of the screen being read: the engine
 * answers in order, so the ones of a screen already left would hold it up. */
static void run_next(App *app)
{
    Run *run = app->running ? NULL : g_queue_pop_head(app->runs);

    if (run != NULL) {
        app->running = TRUE;
        engine_ask(app->engine, got_run, run, run_free, "run", run->course, run->number, run->screen, run->index, NULL);
    }
}

static void forget_runs(App *app)
{
    Run *run;

    while ((run = g_queue_pop_head(app->runs)) != NULL) {
        run_free(run);
    }
}

static void add_run(App *app, GtkWidget *box, int index)
{
    Run *run = g_new(Run, 1);
    GtkWidget *result = gtk_box_new(GTK_ORIENTATION_VERTICAL, 6);

    add(result, label(T("Running..."), "small"));
    add(box, result);
    *run = (Run){ app, g_object_ref(result), g_strdup(app->course), g_strdup_printf("%d", app->number),
                  g_strdup_printf("%d", app->screen), g_strdup_printf("%d", index) };
    g_queue_push_tail(app->runs, run);
}

static void open_memory(GtkButton *widget, gpointer data)
{
    App *app = data;

    memory_open(app, app->screen, GPOINTER_TO_INT(g_object_get_data(G_OBJECT(widget), "index")));
}

static GtkWidget *memory_button(App *app, int index)
{
    GtkWidget *widget = button(T("See the memory"), G_CALLBACK(open_memory), app);

    g_object_set_data(G_OBJECT(widget), "index", GINT_TO_POINTER(index));
    gtk_widget_set_halign(widget, GTK_ALIGN_START);
    gtk_widget_set_tooltip_text(widget, T("Follow this program line by line and see its variables, pointers and malloc blocks"));
    return widget;
}

/* ---------------------------------------------------------------- quizzes */

typedef struct {
    GVariant *block;
    GtkWidget *choices, *answer;
    int attempts;
} Quiz;

static void quiz_free(gpointer pointer)
{
    Quiz *quiz = pointer;

    g_variant_unref(quiz->block);
    g_free(quiz);
}

static void choose(GtkButton *clicked, gpointer data)
{
    Quiz *quiz = data;
    int choice = GPOINTER_TO_INT(g_object_get_data(G_OBJECT(clicked), "number"));
    int right = field_number(quiz->block, "answer");
    const char *start;

    quiz->attempts++;
    if (choice != right && quiz->attempts == 1) {
        gtk_widget_add_css_class(GTK_WIDGET(clicked), "wrong");
        gtk_widget_set_sensitive(GTK_WIDGET(clicked), FALSE);
        gtk_label_set_text(GTK_LABEL(quiz->answer), T("Not quite. Have another go."));
        gtk_widget_set_visible(quiz->answer, TRUE);
        return;
    }
    start = choice == right ? T("Right.") : T("Not quite. The right one is marked.");
    for (GtkWidget *child = gtk_widget_get_first_child(quiz->choices); child != NULL; child = gtk_widget_get_next_sibling(child)) {
        int number = GPOINTER_TO_INT(g_object_get_data(G_OBJECT(child), "number"));

        if (number == right) {
            gtk_widget_add_css_class(child, "right");
        } else if (child == GTK_WIDGET(clicked)) {
            gtk_widget_add_css_class(child, "wrong");
        }
        gtk_widget_set_sensitive(child, FALSE);
    }
    char *text = g_strdup_printf("%s %s", start, field_text(quiz->block, "why"));
    gtk_label_set_text(GTK_LABEL(quiz->answer), text);
    gtk_widget_set_visible(quiz->answer, TRUE);
    g_free(text);
}

static void add_quiz(GtkWidget *box, GVariant *block)
{
    Quiz *quiz = g_new0(Quiz, 1);
    GVariant *choices = field_list(block, "choices");

    quiz->block = g_variant_ref(block);
    add_text(box, field_text(block, "text"), "question");
    quiz->choices = add(box, gtk_box_new(GTK_ORIENTATION_VERTICAL, 6));
    g_object_set_data_full(G_OBJECT(quiz->choices), "quiz", quiz, quiz_free);
    for (gsize i = 0; i < g_variant_n_children(choices); i++) {
        GtkWidget *choice = gtk_button_new();

        gtk_button_set_child(GTK_BUTTON(choice), label(list_text(choices, i), NULL));
        gtk_widget_add_css_class(choice, "choice");
        g_object_set_data(G_OBJECT(choice), "number", GINT_TO_POINTER((int)i + 1));
        g_signal_connect(choice, "clicked", G_CALLBACK(choose), quiz);
        add(quiz->choices, choice);
    }
    quiz->answer = add(box, label("", NULL));
    gtk_widget_set_visible(quiz->answer, FALSE);
    g_variant_unref(choices);
}

/* -------------------------------------------------------------- exercises */

struct Exercise {
    App *app;
    guint id;               /* a page built again has another one */
    GVariant *block;
    char *course, *number, *screen, *index;
    GtkWidget *editor, *path, *result, *check;
    GtkTextBuffer *buffer;
    char *stored;           /* the text as last read or saved; NULL until read */
    guint save_later;
    guint hints_shown;
};

static void exercise_free(gpointer pointer)
{
    struct Exercise *exercise = pointer;

    if (exercise->save_later != 0) {
        g_source_remove(exercise->save_later);
    }
    g_variant_unref(exercise->block);
    g_free(exercise->course);
    g_free(exercise->number);
    g_free(exercise->screen);
    g_free(exercise->index);
    g_free(exercise->stored);
    g_object_unref(exercise->editor);
    g_free(exercise);
}

static char *exercise_text(struct Exercise *exercise)
{
    GtkTextIter start, end;

    gtk_text_buffer_get_bounds(exercise->buffer, &start, &end);
    return gtk_text_buffer_get_text(exercise->buffer, &start, &end, TRUE);
}

/* A text on its way to the disk. It has its own copy of everything, because
 * the student may leave the exercise before the answer comes. */
typedef struct {
    App *app;
    guint exercise;
    char *course, *number, *screen, *index, *text;
    gboolean then_check;
} Save;

static void save_free(gpointer pointer)
{
    Save *save = pointer;

    g_free(save->course);
    g_free(save->number);
    g_free(save->screen);
    g_free(save->index);
    g_free(save->text);
    g_free(save);
}

static Save *save_copy(const Save *save)
{
    Save *copy = g_new(Save, 1);

    *copy = (Save){ save->app, save->exercise, g_strdup(save->course), g_strdup(save->number), g_strdup(save->screen),
                    g_strdup(save->index), g_strdup(save->text), save->then_check };
    return copy;
}

/* An answer may come after the page is gone, or was built again with a new
 * editor that has not read the file yet. */
static gboolean still_open(App *app, guint exercise)
{
    return app->exercise != NULL && app->exercise->id == exercise;
}

static void got_check(GVariant *answer, gpointer data);
static void nothing(GVariant *answer, gpointer data);
static void got_save(GVariant *answer, gpointer data);

static void send_save(Save *save, const char *force)
{
    engine_ask(save->app->engine, got_save, save, save_free, "save", save->course, save->number,
               save->screen, save->index, save->text, force, NULL);
}

static void conflict_answered(GtkDialog *dialog, int answer, gpointer data)
{
    Save *save = data;

    save->app->asking = FALSE;
    if (answer == GTK_RESPONSE_ACCEPT) {
        send_save(save_copy(save), "force");
    } else if (still_open(save->app, save->exercise)) {
        g_clear_pointer(&save->app->exercise->stored, g_free);
        lesson_reload_file(save->app);
    }
    gtk_window_destroy(GTK_WINDOW(dialog));
}

/* The file was changed in another program and here. Only the student knows
 * which one to keep. */
static void ask_which(const Save *save)
{
    App *app = save->app;

    if (app->asking) {
        return;
    }
    app->asking = TRUE;
    if (app->closing) {
        app->closing = FALSE;
        gtk_widget_set_visible(GTK_WIDGET(app->window), TRUE);
    }
    GtkWidget *dialog = gtk_message_dialog_new(app->window, GTK_DIALOG_MODAL | GTK_DIALOG_DESTROY_WITH_PARENT,
                                               GTK_MESSAGE_QUESTION, GTK_BUTTONS_NONE, "%s", T("This file was also changed outside CodeLearner"));
    Save *kept = save_copy(save);

    gtk_message_dialog_format_secondary_text(GTK_MESSAGE_DIALOG(dialog), "%s", T("Which text do you want to keep? The other one is lost."));
    gtk_dialog_add_button(GTK_DIALOG(dialog), T("The one from the file"), GTK_RESPONSE_REJECT);
    gtk_dialog_add_button(GTK_DIALOG(dialog), T("The one written here"), GTK_RESPONSE_ACCEPT);
    g_object_set_data_full(G_OBJECT(dialog), "save", kept, save_free);
    g_signal_connect(dialog, "response", G_CALLBACK(conflict_answered), kept);
    gtk_window_present(GTK_WINDOW(dialog));
}

static void got_save(GVariant *answer, gpointer data)
{
    Save *save = data;
    App *app = save->app;

    if (field_true(answer, "conflict")) {
        ask_which(save);
        if (still_open(app, save->exercise)) {
            gtk_widget_set_sensitive(app->exercise->check, TRUE);
        }
        return;
    }
    if (app->closing) {
        gtk_window_destroy(app->window);
        return;
    }
    if (!still_open(app, save->exercise)) {
        lesson_reload_file(app);    /* in case the open one shows this file */
        return;
    }
    g_free(app->exercise->stored);
    app->exercise->stored = g_strdup(save->text);
    if (save->then_check) {
        Save *check = save_copy(save);
        engine_ask(app->engine, got_check, check, save_free, "check", check->course, check->number, check->screen, check->index, NULL);
    }
}

static void save_exercise(struct Exercise *exercise, gboolean then_check)
{
    if (exercise->save_later != 0) {
        g_source_remove(exercise->save_later);
        exercise->save_later = 0;
    }
    /* Not read yet: there is nothing of the student's here. */
    if (exercise->stored == NULL || exercise->app->asking) {
        return;
    }
    char *text = exercise_text(exercise);
    if (then_check || strcmp(text, exercise->stored) != 0) {
        Save *save = g_new(Save, 1);

        *save = (Save){ exercise->app, exercise->id, g_strdup(exercise->course), g_strdup(exercise->number),
                        g_strdup(exercise->screen), g_strdup(exercise->index), g_strdup(text), then_check };
        send_save(save, "");
    }
    g_free(text);
}

static gboolean save_now(gpointer data)
{
    struct Exercise *exercise = data;

    exercise->save_later = 0;
    save_exercise(exercise, FALSE);
    return G_SOURCE_REMOVE;
}

static void exercise_changed(GtkTextBuffer *buffer, gpointer data)
{
    struct Exercise *exercise = data;

    (void)buffer;
    if (exercise->save_later != 0) {
        g_source_remove(exercise->save_later);
    }
    exercise->save_later = g_timeout_add(1000, save_now, exercise);
}

static void got_file(GVariant *answer, gpointer data)
{
    Run *where = data;
    App *app = where->app;

    if (app->exercise == NULL || where->box != app->exercise->editor) {
        return;
    }
    struct Exercise *exercise = app->exercise;
    const char *text = field_text(answer, "text");
    char *here = exercise_text(exercise);
    gboolean first = exercise->stored == NULL;

    if (exercise->stored != NULL && strcmp(here, exercise->stored) != 0 && strcmp(text, exercise->stored) != 0) {
        Save save = { app, exercise->id, exercise->course, exercise->number, exercise->screen, exercise->index, here, FALSE };
        ask_which(&save);
    } else if (strcmp(here, text) != 0 && (exercise->stored == NULL || strcmp(text, exercise->stored) != 0)) {
        gtk_text_buffer_begin_irreversible_action(exercise->buffer);
        gtk_text_buffer_set_text(exercise->buffer, text, -1);
        gtk_text_buffer_end_irreversible_action(exercise->buffer);
        g_free(exercise->stored);
        exercise->stored = g_strdup(text);
    } else if (exercise->stored == NULL) {
        exercise->stored = g_strdup(text);
    }
    g_free(here);
    if (strcmp(exercise->stored, text) == 0) {
        engine_ask(app->engine, nothing, NULL, NULL, "seen", exercise->course, exercise->number, exercise->screen, exercise->index, text, NULL);
    }
    if (first) {
        GtkTextIter start;

        gtk_widget_set_sensitive(exercise->editor, TRUE);
        gtk_text_buffer_get_start_iter(exercise->buffer, &start);
        gtk_text_buffer_place_cursor(exercise->buffer, &start);
        gtk_widget_grab_focus(g_object_get_data(G_OBJECT(exercise->editor), "view"));
    }

    char *shown = g_strdup_printf(T("Your file: %s"), field_text(answer, "path"));
    gtk_label_set_text(GTK_LABEL(exercise->path), shown);
    gtk_widget_set_sensitive(exercise->check, TRUE);
    g_free(shown);
}

/* Reads the file, the first time and whenever the window gets the focus back:
 * the student may use another editor. */
void lesson_reload_file(App *app)
{
    struct Exercise *exercise = app->exercise;

    if (exercise == NULL || app->asking) {
        return;
    }
    Run *where = g_new(Run, 1);
    *where = (Run){ app, g_object_ref(exercise->editor), g_strdup(exercise->course), g_strdup(exercise->number),
                    g_strdup(exercise->screen), g_strdup(exercise->index) };
    engine_ask(app->engine, got_file, where, run_free, "open", where->course, where->number, where->screen, where->index, NULL);
}

gboolean lesson_unsaved(App *app)
{
    if (app->exercise == NULL || app->exercise->stored == NULL) {
        return FALSE;
    }
    char *text = exercise_text(app->exercise);
    gboolean unsaved = strcmp(text, app->exercise->stored) != 0;

    g_free(text);
    return unsaved;
}

void lesson_save(App *app)
{
    if (app->exercise != NULL) {
        save_exercise(app->exercise, FALSE);
    }
}

/* The first frame gives a new widget its place, so this scrolls on the second. */
static gboolean scroll_to(GtkWidget *widget, GdkFrameClock *clock, gpointer data)
{
    App *app = data;
    graphene_rect_t place;

    (void)clock;
    if (g_object_get_data(G_OBJECT(widget), "placed") == NULL) {
        g_object_set_data(G_OBJECT(widget), "placed", widget);
        return G_SOURCE_CONTINUE;
    }
    g_object_set_data(G_OBJECT(widget), "placed", NULL);
    if (gtk_widget_compute_bounds(widget, app->scroller, &place)) {
        GtkAdjustment *scroll = gtk_scrolled_window_get_vadjustment(GTK_SCROLLED_WINDOW(app->scroller));
        double below = place.origin.y + place.size.height + 24 - gtk_adjustment_get_page_size(scroll);

        /* All of it if it fits, and its start if it does not. */
        if (below > 0) {
            gtk_adjustment_set_value(scroll, gtk_adjustment_get_value(scroll) + MIN(below, place.origin.y - 24));
        }
    }
    return G_SOURCE_REMOVE;
}

void lesson_scroll_to(App *app, GtkWidget *widget)
{
    gtk_widget_add_tick_callback(widget, scroll_to, app, NULL);
}

static void show_result(struct Exercise *exercise)
{
    lesson_scroll_to(exercise->app, exercise->result);
}

static void add_labelled(GtkWidget *box, const char *title, const char *text)
{
    char *whole = g_strdup_printf("%s %s", title, text);

    add_text(box, whole, NULL);
    g_free(whole);
}

static void got_check(GVariant *answer, gpointer data)
{
    Save *check = data;
    App *app = check->app;

    if (field_true(answer, "passed")) {
        app_refresh_sidebar(app);
    }
    if (!still_open(app, check->exercise)) {
        return;
    }
    GtkWidget *box = app->exercise->result;
    GVariant *lines = field_list(answer, "lines"), *extra = field_list(answer, "extraLines");

    gtk_widget_set_sensitive(app->exercise->check, TRUE);
    clear(box);
    if (field_text(answer, "extra") != NULL) {
        add_text(box, field_text(answer, "extra"), NULL);
        if (field_text(answer, "extraKeys") != NULL) {
            add_labelled(box, T("The checker presses:"), field_text(answer, "extraKeys"));
        }
        add_lines(box, extra, T("It should look like this"));
    }
    add_text(box, field_text(answer, "title"), field_true(answer, "passed") ? "success" : "error");
    if (field_true(answer, "passed")) {
        gtk_widget_remove_css_class(app->exercise->check, "main");
        gtk_widget_add_css_class(app->next, "main");
    }
    add_warnings(box, answer);
    add_lines(box, lines, T("Output"));
    add_error(box, answer);
    if (field_text(answer, "difference") != NULL) {
        add_text(box, field_text(answer, "difference"), "code");
    }
    if (field_number(answer, "line") > 0) {
        editor_mark_line(app->exercise->editor, field_number(answer, "line"));
    }
    show_result(app->exercise);
    g_variant_unref(lines);
    g_variant_unref(extra);
}

void lesson_check(App *app)
{
    struct Exercise *exercise = app->exercise;

    if (exercise == NULL || exercise->stored == NULL || !gtk_widget_get_sensitive(exercise->check)) {
        return;
    }
    gtk_widget_set_sensitive(exercise->check, FALSE);
    clear(exercise->result);
    add(exercise->result, label(T("Checking..."), "small"));
    save_exercise(exercise, TRUE);
}

static void check_clicked(GtkButton *widget, gpointer data)
{
    (void)widget;
    lesson_check(data);
}

static void show_hint(GtkButton *widget, gpointer data)
{
    struct Exercise *exercise = data;
    GVariant *hints = field_list(exercise->block, "hints");
    gsize count = g_variant_n_children(hints);

    if (exercise->hints_shown < count) {
        add_labelled(exercise->result, T("Hint:"), list_text(hints, exercise->hints_shown));
        exercise->hints_shown++;
        show_result(exercise);
    }
    gtk_widget_set_sensitive(GTK_WIDGET(widget), exercise->hints_shown < count);
    g_variant_unref(hints);
}

static void show_solution(GtkButton *widget, gpointer data)
{
    struct Exercise *exercise = data;

    add(exercise->result, label(T("One way to write it. Yours can look different and still be right."), "small"));
    add_code(exercise->app, exercise->result, field_text(exercise->block, "solution"));
    show_result(exercise);
    gtk_widget_set_sensitive(GTK_WIDGET(widget), FALSE);
}

static void add_exercise(App *app, GtkWidget *box, GVariant *block, int index)
{
    GVariant *expected = field_list(block, "expected");
    const char *need = field_text(block, "need");

    add(box, label(T("Your turn"), "heading"));
    add_text(box, field_text(block, "text"), has_columns(field_text(block, "text")) ? "code" : NULL);
    if (need != NULL) {
        add_text(box, need, "small");
        g_variant_unref(expected);
        return;
    }
    if (field_text(block, "keys") != NULL) {
        add_labelled(box, T("The checker presses:"), field_text(block, "keys"));
    }
    gboolean types = FALSE;
    for (gsize i = 0; i < g_variant_n_children(expected); i++) {
        GVariant *line = list_item(expected, i);

        types = types || field_text(line, "typed") != NULL;
        g_variant_unref(line);
    }
    add_lines(box, expected, types ? T("It must look like this. What you type is underlined.") : T("It must print"));
    g_variant_unref(expected);
    if (field_true(block, "also")) {
        add(box, label(T("The checker also tries other input."), "small"));
    }

    struct Exercise *exercise = g_new0(struct Exercise, 1);
    static guint last_id;

    exercise->app = app;
    exercise->id = ++last_id;
    exercise->block = g_variant_ref(block);
    exercise->course = g_strdup(app->course);
    exercise->number = g_strdup_printf("%d", app->number);
    exercise->screen = g_strdup_printf("%d", app->screen);
    exercise->index = g_strdup_printf("%d", index);
    exercise->editor = g_object_ref_sink(editor_new(app, app->course, TRUE, &exercise->buffer));
    app->exercise = exercise;

    GtkScrolledWindow *scroller = GTK_SCROLLED_WINDOW(exercise->editor);
    gtk_scrolled_window_set_min_content_height(scroller, 260);
    gtk_scrolled_window_set_max_content_height(scroller, 520);
    gtk_scrolled_window_set_propagate_natural_height(scroller, TRUE);
    gtk_widget_set_sensitive(exercise->editor, FALSE);      /* until the file is in it */
    add(box, exercise->editor);
    exercise->path = add_text(box, "", "small");

    GtkWidget *row = add(box, row_of_buttons());
    exercise->check = add(row, button(T("Check"), G_CALLBACK(check_clicked), app));
    gtk_widget_add_css_class(exercise->check, "main");
    gtk_widget_set_tooltip_text(exercise->check, "Ctrl+Enter");
    gtk_widget_set_sensitive(exercise->check, FALSE);
    add(row, button(T("Hint"), G_CALLBACK(show_hint), exercise));
    add(row, button(T("Show a solution"), G_CALLBACK(show_solution), exercise));
    if (field_true(block, "trace")) {
        add(row, memory_button(app, index));
    }
    exercise->result = add(box, gtk_box_new(GTK_ORIENTATION_VERTICAL, 8));
    g_signal_connect(exercise->buffer, "changed", G_CALLBACK(exercise_changed), exercise);
    lesson_reload_file(app);
}

/* ----------------------------------------------------------------- pages */

/* Empties the page. What was written in an exercise is saved first. */
static void new_page(App *app)
{
    lesson_save(app);
    if (app->exercise != NULL) {
        g_signal_handlers_disconnect_by_data(app->exercise->buffer, app->exercise);
        g_clear_pointer(&app->exercise, exercise_free);
    }
    forget_runs(app);
    clear(app->content);
    gtk_widget_set_visible(app->footer, FALSE);
    memory_close(app);
    gtk_adjustment_set_value(gtk_scrolled_window_get_vadjustment(GTK_SCROLLED_WINDOW(app->scroller)), 0);
}

void lesson_close(App *app)
{
    new_page(app);
}

void lesson_show_home(App *app)
{
    new_page(app);
    add_title(app->content, "CodeLearner");
    add(app->content, label(T("Pick a course on the left. Each lesson explains one idea, runs real examples, and ends with a small program you write yourself and the course checks."), NULL));
}

static void start_next(GtkButton *widget, gpointer data)
{
    lesson_open(data, GPOINTER_TO_INT(g_object_get_data(G_OBJECT(widget), "number")));
}

void lesson_show_course(App *app)
{
    GVariant *lessons = field_list(app->course_data, "lessons");
    int count = (int)g_variant_n_children(lessons), done = 0, next = 0;
    char *text;

    new_page(app);
    add_title(app->content, field_text(app->course_data, "title"));
    for (int i = count - 1; i >= 0; i--) {
        GVariant *lesson = list_item(lessons, (gsize)i);

        if (field_true(lesson, "done")) {
            done++;
        } else {
            next = i + 1;
        }
        g_variant_unref(lesson);
    }
    text = g_strdup_printf(T("%d of %d lessons done."), done, count);
    add(app->content, label(text, NULL));
    g_free(text);
    if (next > 0) {
        GVariant *lesson = list_item(lessons, (gsize)next - 1);

        text = g_strdup_printf(T("Start lesson %d: %s"), next, field_text(lesson, "title"));
        GtkWidget *start = add(app->content, button(text, G_CALLBACK(start_next), app));
        g_object_set_data(G_OBJECT(start), "number", GINT_TO_POINTER(next));
        gtk_widget_add_css_class(start, "main");
        gtk_widget_set_halign(start, GTK_ALIGN_START);
        gtk_widget_grab_focus(start);
        g_free(text);
        g_variant_unref(lesson);
    }
    g_variant_unref(lessons);
}

static void add_recap(GtkWidget *box, GVariant *recap)
{
    for (gsize i = 0; i < g_variant_n_children(recap); i++) {
        GtkWidget *row = add(box, gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 10));
        GtkWidget *number;
        char text[16];

        g_snprintf(text, sizeof text, "%d.", (int)i + 1);
        number = add(row, label(text, "small"));
        gtk_widget_set_valign(number, GTK_ALIGN_BASELINE);
        gtk_widget_set_hexpand(add_text(row, list_text(recap, i), NULL), TRUE);
    }
}

static void nothing(GVariant *answer, gpointer data)
{
    (void)answer;
    (void)data;
}

static void lesson_done(GVariant *answer, gpointer data)
{
    (void)answer;
    app_refresh_sidebar(data);
}

/* Draws the screen app->screen of app->lesson. */
void lesson_redraw(App *app)
{
    if (app->lesson == NULL) {
        if (app->course_data != NULL) {
            lesson_show_course(app);
        } else {
            lesson_show_home(app);
        }
        return;
    }
    new_page(app);
    GVariant *screens = field_list(app->lesson, "screens");
    int count = (int)g_variant_n_children(screens);
    char *title = g_strdup_printf("%d. %s", app->number, field_text(app->lesson, "title"));

    app->screen = CLAMP(app->screen, 0, count);
    add_title(app->content, title);
    g_free(title);
    if (app->screen == count) {
        GVariant *recap = field_list(app->lesson, "recap");

        add(app->content, label(T("What you learned"), "heading"));
        add_recap(app->content, recap);
        g_variant_unref(recap);
        char number[16];
        g_snprintf(number, sizeof number, "%d", app->number);
        engine_ask(app->engine, lesson_done, app, NULL, "done", app->course, number, NULL);
    } else {
        GVariant *item = list_item(screens, (gsize)app->screen);

        for (gsize i = 0; i < g_variant_n_children(item); i++) {
            GVariant *block = list_item(item, i);
            const char *kind = field_text(block, "kind");
            const char *text = field_text(block, "text");

            if (strcmp(kind, "text") == 0) {
                add_text(app->content, text, has_columns(text) ? "code" : NULL);
            } else if (strcmp(kind, "tip") == 0) {
                char *tip = g_strdup_printf("%s %s", T("Remember:"), text);
                add_text(app->content, tip, "tip");
                g_free(tip);
            } else if (strcmp(kind, "code") == 0) {
                if (field_text(block, "label") != NULL) {
                    add(app->content, label(field_text(block, "label"), "small"));
                }
                add_code(app, app->content, field_text(block, "code"));
                if (field_true(block, "run")) {
                    add_run(app, app->content, (int)i);
                }
                if (field_true(block, "trace")) {
                    add(app->content, memory_button(app, (int)i));
                }
            } else if (strcmp(kind, "quiz") == 0) {
                add_quiz(app->content, block);
            } else if (strcmp(kind, "exercise") == 0) {
                add_exercise(app, app->content, block, (int)i);
            }
            g_variant_unref(block);
        }
        g_variant_unref(item);
    }
    g_variant_unref(screens);

    char where[32];
    g_snprintf(where, sizeof where, "%d / %d", app->screen + 1, count + 1);
    gtk_label_set_text(GTK_LABEL(app->where), where);
    gtk_widget_set_sensitive(app->back, app->screen > 0);
    gtk_button_set_label(GTK_BUTTON(app->next), app->screen == count ? T("Finish") : T("Next"));
    gtk_widget_set_visible(app->footer, TRUE);
    /* One main button on a page: in an exercise it is Check. */
    if (app->exercise == NULL) {
        gtk_widget_add_css_class(app->next, "main");
        gtk_widget_grab_focus(app->next);
    } else {
        gtk_widget_remove_css_class(app->next, "main");
    }
    run_next(app);
}

void lesson_go(App *app, int step)
{
    if (app->lesson == NULL || !gtk_widget_get_visible(app->footer)) {
        return;
    }
    GVariant *screens = field_list(app->lesson, "screens");
    int count = (int)g_variant_n_children(screens);

    g_variant_unref(screens);
    if (app->screen + step > count) {
        g_clear_pointer(&app->lesson, g_variant_unref);
        app_open_course(app, app->course);
    } else if (app->screen + step >= 0) {
        app->screen += step;
        lesson_redraw(app);
    }
}

static void got_lesson(GVariant *answer, gpointer data)
{
    App *app = data;

    if (g_strcmp0(field_text(answer, "course"), app->course) != 0) {
        return;     /* another course was opened meanwhile */
    }
    g_clear_pointer(&app->lesson, g_variant_unref);
    app->lesson = g_variant_ref(answer);
    if (app->number != field_number(answer, "number")) {
        app->number = field_number(answer, "number");
        app->screen = 0;
    }
    app_mark_lesson(app);
    lesson_redraw(app);
}

void lesson_open(App *app, int number)
{
    char text[16];

    g_snprintf(text, sizeof text, "%d", number);
    engine_ask(app->engine, got_lesson, app, NULL, "lesson", app->course, text, NULL);
}

/* --------------------------------------------------------------- Remember */

typedef struct {
    App *app;
    GVariant *lesson;
    gsize question;
    gboolean forgot;
} Asking;

static void asking_free(gpointer pointer)
{
    Asking *asking = pointer;

    g_variant_unref(asking->lesson);
    g_free(asking);
}

static void next_question(Asking *asking);

static void answered(GtkButton *widget, gpointer data)
{
    Asking *asking = data;
    const char *knew = g_object_get_data(G_OBJECT(widget), "knew");
    char number[16], question[16];

    asking->forgot = asking->forgot || strcmp(knew, "knew") != 0;
    g_snprintf(number, sizeof number, "%d", field_number(asking->lesson, "number"));
    g_snprintf(question, sizeof question, "%d", (int)asking->question);
    engine_ask(asking->app->engine, nothing, NULL, NULL, "answer", asking->app->course, number, question, knew, NULL);
    asking->question++;
    next_question(asking);
}

static void show_answer(GtkButton *widget, gpointer data)
{
    Asking *asking = data;
    GtkWidget *box = asking->app->content;
    GVariant *questions = field_list(asking->lesson, "questions");
    GVariant *question = list_item(questions, asking->question);
    GtkWidget *row, *knew, *forgot;

    gtk_widget_set_visible(GTK_WIDGET(widget), FALSE);
    add_text(box, field_text(question, "answer"), "question");
    row = add(box, row_of_buttons());
    knew = add(row, button(T("I knew it"), G_CALLBACK(answered), asking));
    forgot = add(row, button(T("I forgot it"), G_CALLBACK(answered), asking));
    g_object_set_data(G_OBJECT(knew), "knew", "knew");
    g_object_set_data(G_OBJECT(forgot), "knew", "forgot");
    gtk_widget_grab_focus(knew);
    g_variant_unref(question);
    g_variant_unref(questions);
}

static void next_remember(GtkButton *widget, gpointer data)
{
    (void)widget;
    lesson_remember(data);
}

/* The current question, or the recap after the last one. `asking` lives as
 * long as the page's title. */
static void next_question(Asking *asking)
{
    App *app = asking->app;
    GVariant *questions = field_list(asking->lesson, "questions");
    gsize count = g_variant_n_children(questions);
    Asking *kept = g_new(Asking, 1);

    *kept = (Asking){ app, g_variant_ref(asking->lesson), asking->question, asking->forgot };
    new_page(app);      /* this may free `asking` */
    GtkWidget *title = add_title(app->content, field_text(kept->lesson, "title"));
    g_object_set_data_full(G_OBJECT(title), "asking", kept, asking_free);
    if (kept->question < count) {
        GVariant *question = list_item(questions, kept->question);
        char *text = g_strdup_printf(T("Question %d of %d"), (int)kept->question + 1, (int)count);

        add(app->content, label(text, "small"));
        g_free(text);
        add_text(app->content, field_text(question, "question"), NULL);
        add(app->content, label(T("Answer it from memory first."), "small"));
        GtkWidget *show = add(app->content, button(T("Show the answer"), G_CALLBACK(show_answer), kept));
        gtk_widget_set_halign(show, GTK_ALIGN_START);
        gtk_widget_grab_focus(show);
        g_variant_unref(question);
    } else {
        GVariant *recap = field_list(kept->lesson, "recap");

        add_recap(app->content, recap);
        g_variant_unref(recap);
        add_labelled(app->content, T("The trap:"), field_text(kept->lesson, "trap"));
        if (kept->forgot) {
            add(app->content, label(T("It will come back in 2 days."), "small"));
        }
        GtkWidget *more = add(app->content, button(T("Next lesson to remember"), G_CALLBACK(next_remember), app));
        gtk_widget_set_halign(more, GTK_ALIGN_START);
        gtk_widget_grab_focus(more);
    }
    g_variant_unref(questions);
}

static void got_remember(GVariant *answer, gpointer data)
{
    App *app = data;

    if (g_strcmp0(field_text(answer, "course"), app->course) != 0) {
        return;     /* another course was opened meanwhile */
    }
    g_clear_pointer(&app->lesson, g_variant_unref);
    if (field_text(answer, "title") == NULL) {
        new_page(app);
        add_title(app->content, T("Remember"));
        add(app->content, label(T("Nothing to ask today. Questions come from lessons you have finished, and one you forgot comes back after 2 days."), NULL));
        return;
    }
    Asking asking = { app, answer, 0, FALSE };
    next_question(&asking);
}

void lesson_remember(App *app)
{
    engine_ask(app->engine, got_remember, app, NULL, "remember", app->course, NULL);
}
