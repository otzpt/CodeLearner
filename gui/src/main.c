/* The window, the sidebar and the settings.
 *
 *   codelearner-gui [--debug]     --debug prints what the engine is asked */

#include "app.h"

#include <fontconfig/fontconfig.h>
#include <gdk/gdkkeysyms.h>
#include <locale.h>
#include <math.h>
#include <string.h>

/* --------------------------------------------------------------- settings */

static char *settings_path(const char *file)
{
    return g_build_filename(g_get_user_config_dir(), "codelearner", file, NULL);
}

static const char *const DEFAULT_FILE =
    "# CodeLearner's window. Changes show the next time it is opened.\n"
    "# style.css, next to this file, is loaded on top of the program's own style\n"
    "# (gui/style.css in the program's folder), so it can change anything there.\n"
    "\n"
    "[gui]\n"
    "# system, en or pt-pt\n"
    "language=system\n"
    "# system, light or dark\n"
    "theme=system\n"
    "# course (each has its own), system, or a colour such as #2a7f62\n"
    "accent=course\n"
    "# a font name such as Noto Serif, system, or nothing for CodeLearner's own\n"
    "font=\n"
    "code-font=\n"
    "# points\n"
    "text-size=12\n";

static GKeyFile *read_settings_file(void)
{
    GKeyFile *file = g_key_file_new();
    char *path = settings_path("gui.conf");
    GError *error = NULL;

    g_key_file_load_from_data(file, DEFAULT_FILE, (gsize)-1, G_KEY_FILE_KEEP_COMMENTS, NULL);
    if (g_file_test(path, G_FILE_TEST_EXISTS)) {
        GKeyFile *own = g_key_file_new();

        if (g_key_file_load_from_file(own, path, G_KEY_FILE_KEEP_COMMENTS, &error)) {
            g_key_file_unref(file);
            file = own;
        } else {
            g_printerr("codelearner-gui: %s: %s\n", path, error->message);
            g_error_free(error);
            g_key_file_unref(own);
        }
    }
    g_free(path);
    return file;
}

static char *setting(GKeyFile *file, const char *name, const char *otherwise)
{
    char *value = g_key_file_get_string(file, "gui", name, NULL);

    return value != NULL ? g_strstrip(value) : g_strdup(otherwise);
}

static void load_settings(Settings *settings)
{
    GKeyFile *file = read_settings_file();
    int size = g_key_file_get_integer(file, "gui", "text-size", NULL);

    settings->language = setting(file, "language", "system");
    if (strcmp(settings->language, "system") == 0) {
        /* The launcher passes its own language on; otherwise the desktop's. */
        const char *asked = g_getenv("CODELEARNER_LANG");
        const char *system = setlocale(LC_MESSAGES, NULL);
        gboolean portuguese = asked != NULL && asked[0] != '\0' ? strcmp(asked, "pt-pt") == 0
                                                                : system != NULL && g_str_has_prefix(system, "pt");

        g_free(settings->language);
        settings->language = g_strdup(portuguese ? "pt-pt" : "en");
    }
    settings->theme = setting(file, "theme", "system");
    settings->accent = setting(file, "accent", "course");
    settings->font = setting(file, "font", "");
    settings->code_font = setting(file, "code-font", "");
    settings->text_size = size != 0 ? CLAMP(size, MIN_TEXT, MAX_TEXT) : 12;
    g_key_file_unref(file);
}

/* Changes one setting in the file and leaves the rest, comments too. */
static void store_setting(App *app, const char *name, const char *value)
{
    char *folder = settings_path(NULL), *path = settings_path("gui.conf");
    GKeyFile *file = read_settings_file();
    GError *error = NULL;

    if (name != NULL) {
        g_key_file_set_string(file, "gui", name, value);
    }
    g_mkdir_with_parents(folder, 0755);
    if (!g_key_file_save_to_file(file, path, &error)) {
        app_failed(app, error->message);
        g_error_free(error);
    }
    g_key_file_unref(file);
    g_free(path);
    g_free(folder);
}

/* ---------------------------------------------------------------- courses */

/* What the rail shows of each course, and its colour. The engine's list says
 * which there are and in which order; one missing here gets its own id. */
static const struct { const char *id, *name, *colour; } LOOKS[] = {
    { "c", "C", "#6ea8ff" }, { "cpp", "C++", "#8f9bff" }, { "assembly", "asm", "#c792ea" }, { "rust", "rs", "#ff9a62" },
    { "arduino", "ino", "#4fd1c5" }, { "micropython", "mpy", "#9ccc65" }, { "python", "py", "#ffd54a" }, { "javascript", "js", "#e8e06a" },
    { "java", "java", "#ff7f6e" }, { "csharp", "C#", "#a98bff" }, { "html", "html", "#ff8a5c" }, { "css", "css", "#5cb8ff" },
    { "webjs", "web", "#f2cf5b" }, { "security", "sec", "#7ddc8a" }, { "gtk", "gtk", "#86a8ff" }, { "raylib", "ray", "#d5d5d8" },
    { "git", "git", "#ff8a5c" },
};
enum { RAIL_ROW = 40 };     /* as in style.css */

const char *course_inside(const char *id)
{
    const char *dash = strchr(id, '-');

    return dash != NULL ? dash + 1 : id;
}

static enum Part part_of(const char *id)
{
    return g_str_has_prefix(id, "lib-") ? LIBRARIES : g_str_has_prefix(id, "mem-") ? REMEMBER : LESSONS;
}

const char *course_short(const char *id)
{
    id = course_inside(id);
    for (gsize i = 0; i < G_N_ELEMENTS(LOOKS); i++) {
        if (strcmp(LOOKS[i].id, id) == 0) {
            return LOOKS[i].name;
        }
    }
    return id;
}

/* ---------------------------------------------------------------- colours */

/* What the desktop says through its settings portal; NULL without one. */
static GVariant *desktop_setting(const char *name)
{
    GDBusConnection *bus = g_bus_get_sync(G_BUS_TYPE_SESSION, NULL, NULL);
    GVariant *answer, *boxed, *value = NULL;

    if (bus == NULL) {
        return NULL;
    }
    answer = g_dbus_connection_call_sync(bus, "org.freedesktop.portal.Desktop", "/org/freedesktop/portal/desktop",
                                         "org.freedesktop.portal.Settings", "Read",
                                         g_variant_new("(ss)", "org.freedesktop.appearance", name),
                                         G_VARIANT_TYPE("(v)"), G_DBUS_CALL_FLAGS_NONE, 500, NULL, NULL);
    if (answer != NULL) {
        g_variant_get(answer, "(v)", &boxed);
        /* Read boxes its answer twice. */
        value = g_variant_is_of_type(boxed, G_VARIANT_TYPE_VARIANT) ? g_variant_get_variant(boxed) : g_variant_ref(boxed);
        g_variant_unref(boxed);
        g_variant_unref(answer);
    }
    g_object_unref(bus);
    return value;
}

static gboolean desktop_is_dark(void)
{
    GVariant *scheme = desktop_setting("color-scheme");
    gboolean dark = FALSE;

    if (scheme != NULL && g_variant_is_of_type(scheme, G_VARIANT_TYPE_UINT32)) {
        dark = g_variant_get_uint32(scheme) == 1;
    } else {
        g_object_get(gtk_settings_get_default(), "gtk-application-prefer-dark-theme", &dark, NULL);
    }
    g_clear_pointer(&scheme, g_variant_unref);
    return dark;
}

/* The desktop's accent colour, or the GTK theme's when it has none. */
static GdkRGBA desktop_accent(App *app)
{
    GdkRGBA colour = { 0.21f, 0.52f, 0.89f, 1 };
    GVariant *accent = desktop_setting("accent-color");
    double red, green, blue;

    if (accent != NULL && g_variant_is_of_type(accent, G_VARIANT_TYPE("(ddd)"))) {
        g_variant_get(accent, "(ddd)", &red, &green, &blue);
    } else {
        red = -1;
    }
    g_clear_pointer(&accent, g_variant_unref);
    if (red >= 0 && red <= 1 && green >= 0 && green <= 1 && blue >= 0 && blue <= 1) {
        return (GdkRGBA){ (float)red, (float)green, (float)blue, 1 };
    }
    gtk_style_context_lookup_color(gtk_widget_get_style_context(GTK_WIDGET(app->window)), "theme_selected_bg_color", &colour);
    return colour;
}

/* WCAG 2 relative luminance and contrast. */
static double luminance(const GdkRGBA *colour)
{
    const double parts[] = { colour->red, colour->green, colour->blue };
    const double weights[] = { 0.2126, 0.7152, 0.0722 };
    double sum = 0;

    for (int i = 0; i < 3; i++) {
        sum += weights[i] * (parts[i] <= 0.04045 ? parts[i] / 12.92 : pow((parts[i] + 0.055) / 1.055, 2.4));
    }
    return sum;
}

static double contrast(const GdkRGBA *a, const GdkRGBA *b)
{
    double one = luminance(a), two = luminance(b);

    return (MAX(one, two) + 0.05) / (MIN(one, two) + 0.05);
}

/* The colour, moved towards the text's until it can be read on the page. */
static GdkRGBA readable(App *app, GdkRGBA colour)
{
    for (int i = 0; i < 20 && contrast(&colour, &app->page) < 4.5; i++) {
        colour.red += (app->text.red - colour.red) * 0.1f;
        colour.green += (app->text.green - colour.green) * 0.1f;
        colour.blue += (app->text.blue - colour.blue) * 0.1f;
    }
    return colour;
}

/* The open course's own colour; black and white where there is none. */
static GdkRGBA course_accent(App *app)
{
    GdkRGBA colour = app->text;

    for (gsize i = 0; app->course != NULL && i < G_N_ELEMENTS(LOOKS); i++) {
        if (strcmp(LOOKS[i].id, course_inside(app->course)) == 0) {
            gdk_rgba_parse(&colour, LOOKS[i].colour);
        }
    }
    return readable(app, colour);
}

static void apply_style(App *app)
{
    static const char *const LIGHT[] = { "#fbfbfa", "#f2f2f0", "#eeeeeb", "#d8d8d3", "#232321", "#666661", "#1a6e38", "#b3261e" };
    static const char *const DARK[] = { "#0a0a0b", "#0e0e0f", "#18181a", "#29292c", "#f4f4f2", "#9b9ba1", "#8ee07f", "#ff7b70" };
    static const GdkRGBA WHITE = { 1, 1, 1, 1 }, BLACK = { 0, 0, 0, 1 };
    const Settings *settings = &app->settings;
    GdkRGBA side;

    app->dark = strcmp(settings->theme, "system") == 0 ? desktop_is_dark() : strcmp(settings->theme, "dark") == 0;
    /* GTK's own widgets (menus, scrollbars). The property changed in 4.20. */
    GtkSettings *gtk = gtk_settings_get_default();
    /* The style here is written on top of GTK's own theme. Others bring
     * sizes and pictures that do not fit it. */
    g_object_set(gtk, "gtk-theme-name", "Default", NULL);
    if (g_object_class_find_property(G_OBJECT_GET_CLASS(gtk), "gtk-interface-color-scheme") != NULL) {
        enum { DARK_SCHEME = 2, LIGHT_SCHEME = 3 };     /* GtkInterfaceColorScheme */
        g_object_set(gtk, "gtk-interface-color-scheme", app->dark ? DARK_SCHEME : LIGHT_SCHEME, NULL);
    } else {
        g_object_set(gtk, "gtk-application-prefer-dark-theme", app->dark, NULL);
    }

    const char *const *colours = app->dark ? DARK : LIGHT;
    GdkRGBA *const places[] = { &app->page, &side, &app->block, &app->line, &app->text, &app->dim, &app->good, &app->bad };
    static const char *const NAMES[] = { "page", "side", "block", "line", "text", "dim", "good", "bad" };
    GString *css = g_string_new(NULL);

    for (gsize i = 0; i < G_N_ELEMENTS(places); i++) {
        gdk_rgba_parse(places[i], colours[i]);
        g_string_append_printf(css, "@define-color cl_%s %s;\n", NAMES[i], colours[i]);
    }
    if (strcmp(settings->accent, "system") == 0) {
        app->accent = desktop_accent(app);
    } else if (!gdk_rgba_parse(&app->accent, settings->accent)) {
        app->accent = course_accent(app);
    }
    char *accent = gdk_rgba_to_string(&app->accent);
    g_string_append_printf(css, "@define-color cl_accent %s;\n@define-color cl_on_accent %s;\n", accent,
                           contrast(&app->accent, &WHITE) >= contrast(&app->accent, &BLACK) ? "#ffffff" : "#000000");
    g_free(accent);
    app->accent = readable(app, app->accent);
    char *focus = gdk_rgba_to_string(&app->accent);
    g_string_append_printf(css, "@define-color cl_focus %s;\n", focus);
    g_free(focus);

    for (gsize i = 0; i < G_N_ELEMENTS(LOOKS); i++) {
        GdkRGBA colour;

        gdk_rgba_parse(&colour, LOOKS[i].colour);
        colour = readable(app, colour);
        char *own = gdk_rgba_to_string(&colour);
        g_string_append_printf(css, ".k-%s:hover, .tag.k-%s { color: %s; }\n", LOOKS[i].id, LOOKS[i].id, own);
        g_free(own);
    }
    g_string_append_printf(css, ".marker { transform: translateY(%dpx); opacity: %d; }\n", MAX(app->rail_place, 0) * RAIL_ROW, app->rail_place >= 0);

    /* One rule for the page and one for everything in a fixed width. */
    const char *const fonts[] = { settings->font, settings->code_font }, *const own_fonts[] = { "Geist", "Geist Mono" };
    const char *const rules[] = { "window.codelearner", "window.codelearner .code, window.codelearner .mono, .tab, .tag, .digit, .number" };
    g_string_append_printf(css, "window.codelearner { font-size: %dpt; }\n", settings->text_size);
    for (int i = 0; i < 2; i++) {
        const char *font = fonts[i][0] == '\0' ? own_fonts[i] : fonts[i];

        if (strcmp(font, "system") != 0) {
            g_string_append_printf(css, "%s { font-family: \"%s\"%s; }\n", rules[i], font, i == 1 ? ", monospace" : "");
        } else if (i == 1) {
            g_string_append_printf(css, "%s { font-family: monospace; }\n", rules[i]);
        }
    }
    gtk_css_provider_load_from_data(app->colours, css->str, -1);
    g_string_free(css, TRUE);
}

static void restyle(App *app)
{
    apply_style(app);
    lesson_redraw(app);
}

static void desktop_changed(GDBusConnection *bus, const char *sender, const char *object, const char *interface,
                            const char *signal, GVariant *parameters, gpointer data)
{
    const char *group;

    (void)bus, (void)sender, (void)object, (void)interface, (void)signal;
    if (g_variant_is_of_type(parameters, G_VARIANT_TYPE("(ssv)"))) {
        g_variant_get(parameters, "(&s&sv)", &group, NULL, NULL);
        if (strcmp(group, "org.freedesktop.appearance") == 0) {
            restyle(data);
        }
    }
}

static void load_styles(App *app)
{
    GdkDisplay *display = gtk_widget_get_display(GTK_WIDGET(app->window));
    GtkCssProvider *style = gtk_css_provider_new();
    char *own = g_build_filename(app->root, "gui", "style.css", NULL), *user = settings_path("style.css");

    app->colours = gtk_css_provider_new();
    app->user_style = gtk_css_provider_new();
    gtk_css_provider_load_from_path(style, own);
    if (g_file_test(user, G_FILE_TEST_EXISTS)) {
        gtk_css_provider_load_from_path(app->user_style, user);
    }
    gtk_style_context_add_provider_for_display(display, GTK_STYLE_PROVIDER(app->colours), GTK_STYLE_PROVIDER_PRIORITY_APPLICATION);
    gtk_style_context_add_provider_for_display(display, GTK_STYLE_PROVIDER(style), GTK_STYLE_PROVIDER_PRIORITY_APPLICATION);
    gtk_style_context_add_provider_for_display(display, GTK_STYLE_PROVIDER(app->user_style), GTK_STYLE_PROVIDER_PRIORITY_USER);
    g_object_unref(style);
    g_free(own);
    g_free(user);
}

/* ---------------------------------------------------------------- sidebar */

GtkWidget *progress_bar(int done, int total)
{
    GtkWidget *bar = gtk_progress_bar_new();

    gtk_progress_bar_set_fraction(GTK_PROGRESS_BAR(bar), total > 0 ? (double)done / total : 0);
    /* GTK draws a dot for zero, which looks like a start. */
    gtk_widget_add_css_class(bar, done == 0 ? "empty" : done == total ? "done" : "some");
    gtk_widget_set_valign(bar, GTK_ALIGN_CENTER);
    return bar;
}

/* ------------------------------------------------------------------- rail */

static void rail_clicked(GtkButton *widget, gpointer data)
{
    app_open_course(data, g_object_get_data(G_OBJECT(widget), "course"));
}

static void mark_rail(App *app)
{
    int place = 0;

    app->rail_place = -1;
    for (GtkWidget *child = gtk_widget_get_first_child(app->rail); child != NULL; child = gtk_widget_get_next_sibling(child), place++) {
        if (g_strcmp0(g_object_get_data(G_OBJECT(child), "course"), app->course) == 0) {
            gtk_widget_add_css_class(child, "open");
            app->rail_place = place;
        } else {
            gtk_widget_remove_css_class(child, "open");
        }
    }
}

/* The courses of the open part. The main menu has none. */
static void fill_rail(App *app)
{
    static const char *const LISTS[] = { "", "courses", "manuals", "memories" };
    GtkWidget *child;

    if (app->courses == NULL || app->rail_part == app->part) {
        return;
    }
    while ((child = gtk_widget_get_first_child(app->rail)) != NULL) {
        gtk_box_remove(GTK_BOX(app->rail), child);
    }
    app->rail_part = app->part;
    GVariant *courses = field_list(app->courses, LISTS[app->part]);
    for (gsize i = 0; i < g_variant_n_children(courses); i++) {
        GVariant *course = list_item(courses, i);
        const char *id = field_text(course, "id"), *title = field_text(course, "title");
        GtkWidget *button = gtk_button_new_with_label(course_short(id));
        char *own = g_strconcat("k-", course_inside(id), NULL);

        gtk_widget_add_css_class(button, "course");
        gtk_widget_add_css_class(button, "mono");
        gtk_widget_add_css_class(button, own);
        g_free(own);
        gtk_widget_set_tooltip_text(button, title);
        gtk_accessible_update_property(GTK_ACCESSIBLE(button), GTK_ACCESSIBLE_PROPERTY_LABEL, title, -1);
        g_object_set_data_full(G_OBJECT(button), "course", g_strdup(id), g_free);
        g_signal_connect(button, "clicked", G_CALLBACK(rail_clicked), app);
        gtk_box_append(GTK_BOX(app->rail), button);
        g_variant_unref(course);
    }
    g_variant_unref(courses);
    mark_rail(app);
}

/* In a lesson the list of lessons is only there when asked for. */
void app_arrange(App *app)
{
    gboolean in_course = app->course != NULL, in_lesson = in_course && app->lesson != NULL;
    const char *course = app->course_data != NULL ? field_text(app->course_data, "title") : NULL;

    gtk_widget_set_visible(app->toggle, in_lesson);
    gtk_widget_set_visible(app->sidebar, in_course && (!in_lesson || app->sidebar_on[app->part]));
    for (int part = LESSONS; part < PARTS; part++) {
        if (part == (int)app->part) {
            gtk_widget_add_css_class(app->switches[part], "open");
        } else {
            gtk_widget_remove_css_class(app->switches[part], "open");
        }
    }
    if (course != NULL && app->lesson != NULL) {
        GVariant *lessons = field_list(app->course_data, "lessons");
        char *title = g_strdup_printf(T("%s, lesson %d of %d"), course, app->number, (int)g_variant_n_children(lessons));

        gtk_window_set_title(app->window, title);
        g_free(title);
        g_variant_unref(lessons);
    } else {
        gtk_window_set_title(app->window, course != NULL ? course : "CodeLearner");
    }
}

/* `number` is 0 for a page of a manual, which has its group instead. */
static GtkWidget *lesson_row(int number, GVariant *lesson)
{
    const char *title = field_text(lesson, "title"), *about = field_text(lesson, "about");
    GtkWidget *row = gtk_list_box_row_new();
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    GtkWidget *name = gtk_label_new(title), *left = gtk_label_new(NULL), *done = gtk_image_new_from_icon_name("object-select-symbolic");
    char text[16];

    GtkWidget *both = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0), *note = gtk_label_new(about);

    g_snprintf(text, sizeof text, "%d", number);
    gtk_label_set_text(GTK_LABEL(left), text);
    gtk_widget_set_visible(left, number > 0);
    gtk_label_set_xalign(GTK_LABEL(note), 0);
    gtk_label_set_ellipsize(GTK_LABEL(note), PANGO_ELLIPSIZE_END);
    gtk_widget_add_css_class(note, "small");
    gtk_widget_set_visible(note, about != NULL);
    gtk_label_set_width_chars(GTK_LABEL(left), 2);
    gtk_label_set_xalign(GTK_LABEL(left), 1);
    gtk_widget_set_valign(left, GTK_ALIGN_BASELINE);
    gtk_widget_add_css_class(left, "small");
    gtk_label_set_xalign(GTK_LABEL(name), 0);
    gtk_label_set_wrap(GTK_LABEL(name), TRUE);
    gtk_label_set_wrap_mode(GTK_LABEL(name), PANGO_WRAP_WORD_CHAR);
    gtk_widget_set_valign(both, GTK_ALIGN_BASELINE);
    gtk_widget_set_hexpand(both, TRUE);
    gtk_box_append(GTK_BOX(both), name);
    gtk_box_append(GTK_BOX(both), note);
    gtk_widget_add_css_class(done, "done");
    gtk_accessible_update_property(GTK_ACCESSIBLE(done), GTK_ACCESSIBLE_PROPERTY_LABEL, T("done"), -1);
    gtk_box_append(GTK_BOX(box), left);
    gtk_box_append(GTK_BOX(box), both);
    gtk_box_append(GTK_BOX(box), done);
    gtk_list_box_row_set_child(GTK_LIST_BOX_ROW(row), box);
    g_object_set_data(G_OBJECT(row), "done", done);
    g_object_set_data(G_OBJECT(row), "title", name);
    g_object_set_data_full(G_OBJECT(row), "group", g_strdup(field_text(lesson, "group")), g_free);
    return row;
}

/* The name of a group of pages, above its first one. */
static void head_group(GtkListBoxRow *row, GtkListBoxRow *before, gpointer data)
{
    const char *group = g_object_get_data(G_OBJECT(row), "group");

    (void)data;
    if (group == NULL || (before != NULL && g_strcmp0(group, g_object_get_data(G_OBJECT(before), "group")) == 0)) {
        gtk_list_box_row_set_header(row, NULL);
    } else {
        GtkWidget *name = gtk_label_new(group);

        gtk_label_set_xalign(GTK_LABEL(name), 0);
        gtk_label_set_wrap(GTK_LABEL(name), TRUE);
        gtk_widget_add_css_class(name, "group");
        gtk_list_box_row_set_header(row, name);
    }
}

/* Whether a lesson has what is typed in the search in its title; a page of a
 * manual, anywhere. */
static gboolean is_found(GtkListBoxRow *row, gpointer data)
{
    App *app = data;
    char *wanted = g_utf8_casefold(gtk_editable_get_text(GTK_EDITABLE(app->side_find)), -1);
    char *title = g_utf8_casefold(gtk_label_get_text(g_object_get_data(G_OBJECT(row), "title")), -1);
    gboolean found = strstr(title, wanted) != NULL;
    GVariant *numbers = app->hits != NULL ? field_list(app->hits, "numbers") : NULL;

    for (gsize i = 0; numbers != NULL && !found && i < g_variant_n_children(numbers); i++) {
        GVariant *number = list_item(numbers, i);

        found = g_variant_get_int32(number) == gtk_list_box_row_get_index(row) + 1;
        g_variant_unref(number);
    }
    g_clear_pointer(&numbers, g_variant_unref);
    g_free(title);
    g_free(wanted);
    return found;
}

static void got_find(GVariant *answer, gpointer data)
{
    App *app = data;

    /* Something else may be typed, or another manual open, by now. */
    if (g_strcmp0(field_text(answer, "id"), app->course) == 0 && strcmp(field_text(answer, "text"), gtk_editable_get_text(GTK_EDITABLE(app->side_find))) == 0) {
        g_clear_pointer(&app->hits, g_variant_unref);
        app->hits = g_variant_ref(answer);
        gtk_list_box_invalidate_filter(GTK_LIST_BOX(app->side_list));
    }
}

static void find_changed(GtkSearchEntry *entry, gpointer data)
{
    App *app = data;
    const char *text = gtk_editable_get_text(GTK_EDITABLE(entry));

    g_clear_pointer(&app->hits, g_variant_unref);
    if (app->part != LESSONS && app->course != NULL && text[0] != '\0') {
        engine_ask(app->engine, got_find, app, NULL, "find", app->course, text, NULL);
    }
    gtk_list_box_invalidate_filter(GTK_LIST_BOX(app->side_list));
}

/* Enter opens the first lesson found. */
static void find_done(GtkSearchEntry *entry, gpointer data)
{
    App *app = data;
    GtkListBoxRow *row;

    for (int i = 0; (row = gtk_list_box_get_row_at_index(GTK_LIST_BOX(app->side_list), i)) != NULL; i++) {
        if (is_found(row, app)) {
            gtk_editable_set_text(GTK_EDITABLE(entry), "");
            app->number = 0;
            lesson_open(app, i + 1);
            return;
        }
    }
}

static void find_left(GtkSearchEntry *entry, gpointer data)
{
    (void)data;
    gtk_editable_set_text(GTK_EDITABLE(entry), "");
}

/* The same course again only changes its marks, so the list stays where the
 * student scrolled it. */
static void fill_lessons(App *app)
{
    GVariant *lessons = field_list(app->course_data, "lessons");
    GtkListBox *list = GTK_LIST_BOX(app->side_list);
    gboolean same = g_strcmp0(g_object_get_data(G_OBJECT(list), "course"), app->course) == 0;
    int count = (int)g_variant_n_children(lessons), finished = 0;
    GtkWidget *child;

    if (!same) {
        gtk_editable_set_text(GTK_EDITABLE(app->side_find), "");
        g_object_set(app->side_find, "placeholder-text", app->part != LESSONS ? T("Search every page") : T("Find a lesson"), NULL);
    }
    while (!same && (child = gtk_widget_get_first_child(app->side_list)) != NULL) {
        gtk_list_box_remove(list, child);
    }
    g_object_set_data_full(G_OBJECT(list), "course", g_strdup(app->course), g_free);
    for (int i = 0; i < count; i++) {
        GVariant *lesson = list_item(lessons, (gsize)i);
        gboolean done = field_true(lesson, "done");

        if (!same) {
            gtk_list_box_append(list, lesson_row(app->part == LIBRARIES ? 0 : i + 1, lesson));
        }
        GObject *row = G_OBJECT(gtk_list_box_get_row_at_index(list, i));
        gtk_widget_set_visible(g_object_get_data(row, "done"), done);
        finished += done;
        g_variant_unref(lesson);
    }
    gtk_button_set_label(GTK_BUTTON(app->side_title), field_text(app->course_data, "title"));
    gtk_widget_set_visible(app->side_remember, app->part == LESSONS);
    char *text = app->part != LESSONS ? g_strdup_printf(T("%d pages"), count) : g_strdup_printf(T("%d of %d lessons done."), finished, count);
    gtk_label_set_text(GTK_LABEL(app->side_count), text);
    g_free(text);
    while ((child = gtk_widget_get_first_child(app->side_progress)) != NULL) {
        gtk_box_remove(GTK_BOX(app->side_progress), child);
    }
    gtk_widget_set_visible(app->side_progress, app->part == LESSONS);
    child = progress_bar(finished, count);
    gtk_box_append(GTK_BOX(app->side_progress), child);
    g_variant_unref(lessons);
}

/* Brings the selected row into view, on the second frame: the first gives
 * new rows their place. */
static gboolean show_row(GtkWidget *row, GdkFrameClock *clock, gpointer data)
{
    App *app = data;
    graphene_rect_t place;

    (void)clock;
    if (g_object_get_data(G_OBJECT(row), "placed") == NULL) {
        g_object_set_data(G_OBJECT(row), "placed", row);
        return G_SOURCE_CONTINUE;
    }
    if (gtk_widget_compute_bounds(row, app->side_list, &place)) {
        GtkWidget *scroller = gtk_widget_get_ancestor(app->side_list, GTK_TYPE_SCROLLED_WINDOW);
        double y = place.origin.y, height = place.size.height;

        /* With a part of the rows around it. */
        gtk_adjustment_clamp_page(gtk_scrolled_window_get_vadjustment(GTK_SCROLLED_WINDOW(scroller)), y - height, y + 2 * height);
    }
    return G_SOURCE_REMOVE;
}

void app_mark_lesson(App *app)
{
    GtkListBoxRow *row = app->course != NULL && app->lesson != NULL ? gtk_list_box_get_row_at_index(GTK_LIST_BOX(app->side_list), app->number - 1) : NULL;

    if (row == NULL) {
        gtk_list_box_unselect_all(GTK_LIST_BOX(app->side_list));
    } else if (!gtk_list_box_row_is_selected(row)) {
        gtk_list_box_select_row(GTK_LIST_BOX(app->side_list), row);
        gtk_widget_add_tick_callback(GTK_WIDGET(row), show_row, app, NULL);
    }
    app_arrange(app);
}

static void got_courses(GVariant *answer, gpointer data)
{
    App *app = data;

    g_clear_pointer(&app->courses, g_variant_unref);
    app->courses = g_variant_ref(answer);
    fill_rail(app);
    if (app->course == NULL) {
        lesson_show_home(app, answer);
    }
}

static void got_refresh(GVariant *answer, gpointer data)
{
    App *app = data;

    if (g_strcmp0(field_text(answer, "id"), app->course) != 0) {
        return;     /* another course was opened meanwhile */
    }
    g_clear_pointer(&app->course_data, g_variant_unref);
    app->course_data = g_variant_ref(answer);
    fill_lessons(app);
    app_mark_lesson(app);
}

static void got_course(GVariant *answer, gpointer data)
{
    App *app = data;

    if (g_strcmp0(field_text(answer, "id"), app->course) == 0) {
        got_refresh(answer, data);
        lesson_show_course(app);
    }
}

void app_refresh_sidebar(App *app)
{
    if (app->course != NULL) {
        engine_ask(app->engine, got_refresh, app, NULL, "course", app->course, NULL);
    } else {
        engine_ask(app->engine, got_courses, app, NULL, "courses", NULL);
    }
}

static gboolean arrange_split(gpointer data);

/* Opens a course's page; with NULL, the list of courses of a part. */
static void open_place(App *app, enum Part part, const char *id)
{
    char *course = g_strdup(id);    /* id may be app->course itself */

    lesson_close(app);
    g_clear_pointer(&app->lesson, g_variant_unref);
    if (g_strcmp0(course, app->course) != 0) {
        g_clear_pointer(&app->course_data, g_variant_unref);
    }
    g_free(app->course);
    app->course = course;
    app->number = 0;
    app->screen = 0;
    app->part = part;
    app->split_size = 0;    /* each part has its own share */
    g_idle_add(arrange_split, app);
    fill_rail(app);
    mark_rail(app);
    apply_style(app);       /* each course has its colour */
    if (course != NULL) {
        engine_ask(app->engine, got_course, app, NULL, "course", course, NULL);
    } else {
        app_arrange(app);
        app_refresh_sidebar(app);
    }
    /* GTK drops the keys sent to a widget that is gone, until the next frame. */
    GtkWidget *focus = gtk_window_get_focus(app->window);
    if (focus != NULL && !gtk_widget_get_mapped(focus)) {
        gtk_window_set_focus(app->window, NULL);
    }
}

void app_open_course(App *app, const char *id)
{
    open_place(app, part_of(id), id);
}

void app_open_part(App *app, enum Part part)
{
    open_place(app, part, NULL);
}

static void row_chosen(GtkListBox *list, GtkListBoxRow *row, gpointer data)
{
    App *app = data;

    (void)list;
    app->number = 0;        /* also starts the open lesson again */
    lesson_open(app, gtk_list_box_row_get_index(row) + 1);
}

/* One level up: the lesson, the course, all courses, the main menu. */
static void go_up(App *app)
{
    if (app->lesson != NULL) {
        app_open_course(app, app->course);
    } else {
        app_open_part(app, app->course != NULL ? app->part : HOME);
    }
}

static void this_course(GtkButton *widget, gpointer data)
{
    App *app = data;

    (void)widget;
    app_open_course(app, app->course);
}

static void part_clicked(GtkButton *widget, gpointer data)
{
    app_open_part(data, GPOINTER_TO_INT(g_object_get_data(G_OBJECT(widget), "part")));
}

static void remember_clicked(GtkButton *widget, gpointer data)
{
    App *app = data;

    (void)widget;
    int number = app->lesson != NULL ? app->number : 0;
    char *id = g_strconcat("mem-", app->course, NULL);
    app_open_course(app, id);
    g_free(id);
    if (number > 0) {
        lesson_open(app, number);
    }
}

/* ------------------------------------------------------------- the window */

/* Something the program cannot go on without, said in the page. */
void app_failed(App *app, const char *what)
{
    GtkWidget *text = gtk_label_new(what);

    if (app->closing) {     /* the last save failed: the text is only here */
        app->closing = FALSE;
        gtk_widget_set_visible(GTK_WIDGET(app->window), TRUE);
    }
    g_printerr("codelearner-gui: %s\n", what);
    gtk_label_set_wrap(GTK_LABEL(text), TRUE);
    gtk_label_set_xalign(GTK_LABEL(text), 0);
    gtk_label_set_selectable(GTK_LABEL(text), TRUE);
    gtk_widget_add_css_class(text, "error");
    gtk_box_append(GTK_BOX(app->content), text);
    lesson_scroll_to(app, text);
}

static void build_window(App *app);

static void set_choice(GObject *dropdown, GParamSpec *what, gpointer data)
{
    App *app = data;
    const char *const *values = g_object_get_data(dropdown, "values");
    const char *value = values[gtk_drop_down_get_selected(GTK_DROP_DOWN(dropdown))];
    const char *name = g_object_get_data(dropdown, "name");

    (void)what;
    store_setting(app, name, value);
    if (strcmp(name, "theme") == 0) {
        g_free(app->settings.theme);
        app->settings.theme = g_strdup(value);
        restyle(app);
        return;
    }
    /* Another language: another engine, and the window's own texts. */
    lesson_close(app);
    g_free(app->settings.language);
    app->settings.language = g_strdup(value);
    strings_use_portuguese(strcmp(value, "pt-pt") == 0);
    engine_free(app->engine);
    app->running = FALSE;
    app->engine = engine_new(app);
    int number = app->lesson != NULL ? app->number : 0;
    build_window(app);
    if (app->course == NULL) {
        app_open_part(app, app->part);
        return;
    }
    app_refresh_sidebar(app);
    if (number > 0) {
        lesson_open(app, number);
    } else {
        app_open_course(app, app->course);
    }
}

static void size_changed(GtkSpinButton *spin, gpointer data)
{
    App *app = data;
    char value[16];

    app->settings.text_size = gtk_spin_button_get_value_as_int(spin);
    g_snprintf(value, sizeof value, "%d", app->settings.text_size);
    store_setting(app, "text-size", value);
    apply_style(app);
}

/* Another size from the keyboard; the field in the settings does the rest. */
static void change_size(App *app, int size)
{
    gtk_spin_button_set_value(GTK_SPIN_BUTTON(app->text_size), size);
}

static void accent_chosen(GtkToggleButton *swatch, gpointer data)
{
    App *app = data;
    const char *value = g_object_get_data(G_OBJECT(swatch), "value");

    if (gtk_toggle_button_get_active(swatch)) {
        g_free(app->settings.accent);
        app->settings.accent = g_strdup(value);
        store_setting(app, "accent", value);
        restyle(app);
    }
}

/* Each course's own colour, the system's, or one of these. All have 3:1 or more with both pages;
 * gui.conf takes any other. */
static GtkWidget *accent_choice(App *app)
{
    static const struct { const char *value, *name; } COLOURS[] = {
        { "course", "Of the course" }, { "system", "Of the system" }, { "#3574c4", "Blue" }, { "#1f8080", "Teal" }, { "#3a7d44", "Green" },
        { "#b0620f", "Orange" }, { "#c2476b", "Pink" }, { "#8b5fc7", "Purple" },
    };
    GtkWidget *row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 6), *first = NULL;

    for (gsize i = 0; i < G_N_ELEMENTS(COLOURS); i++) {
        GtkWidget *swatch = gtk_toggle_button_new();

        if (i == 0) {
            first = swatch;
        } else {
            gtk_toggle_button_set_group(GTK_TOGGLE_BUTTON(swatch), GTK_TOGGLE_BUTTON(first));
        }
        if (COLOURS[i].value[0] != '#') {
            gtk_button_set_label(GTK_BUTTON(swatch), T(COLOURS[i].name));
            gtk_widget_add_css_class(swatch, "auto");
        } else {
            GtkCssProvider *own = gtk_css_provider_new();
            char *css = g_strdup_printf("button.swatch { background: %s; }", COLOURS[i].value);

            gtk_css_provider_load_from_data(own, css, -1);
            g_free(css);
            gtk_style_context_add_provider(gtk_widget_get_style_context(swatch), GTK_STYLE_PROVIDER(own), GTK_STYLE_PROVIDER_PRIORITY_APPLICATION + 1);
            g_object_unref(own);
            gtk_button_set_child(GTK_BUTTON(swatch), gtk_image_new_from_icon_name("object-select-symbolic"));
            gtk_widget_set_tooltip_text(swatch, T(COLOURS[i].name));
        }
        gtk_widget_set_valign(swatch, GTK_ALIGN_CENTER);
        gtk_widget_add_css_class(swatch, "swatch");
        g_object_set_data(G_OBJECT(swatch), "value", (gpointer)COLOURS[i].value);
        gtk_toggle_button_set_active(GTK_TOGGLE_BUTTON(swatch), strcmp(COLOURS[i].value, app->settings.accent) == 0);
        g_signal_connect(swatch, "toggled", G_CALLBACK(accent_chosen), app);
        gtk_box_append(GTK_BOX(row), swatch);
    }
    return row;
}

static GtkWidget *shortcuts(void)
{
    const char *const keys[][2] = {
        { "Alt+\u2190  Alt+\u2192", T("Change the screen") }, { "F10  Shift+F10", T("Follow the program by line") }, { "1 2 3", T("Answer a question") }, { "Alt+\u2191", T("One level up") }, { "Ctrl+Enter", T("Check the exercise") },
        { "Ctrl+Tab", T("Leave the editor") }, { "Ctrl++  Ctrl+-", T("Text size") }, { "Ctrl+F", T("Find a lesson") }, { "Alt+1  2  3", T("Lessons, Libraries, Remember") }, { "F9", T("Show or hide the list") },
    };
    GtkWidget *grid = gtk_grid_new();

    gtk_grid_set_row_spacing(GTK_GRID(grid), 4);
    gtk_grid_set_column_spacing(GTK_GRID(grid), 16);
    for (gsize i = 0; i < G_N_ELEMENTS(keys); i++) {
        for (int column = 0; column < 2; column++) {
            GtkWidget *label = gtk_label_new(keys[i][column]);

            gtk_label_set_xalign(GTK_LABEL(label), 0);
            gtk_widget_add_css_class(label, "small");
            gtk_grid_attach(GTK_GRID(grid), label, 1 - column, (int)i, 1, 1);
        }
    }
    return grid;
}

static void open_settings_file(GtkButton *widget, gpointer data)
{
    App *app = data;
    char *path = settings_path("gui.conf");
    GError *error = NULL;

    (void)widget;
    store_setting(app, NULL, NULL);
    char *uri = g_filename_to_uri(path, NULL, NULL);
    if (!g_app_info_launch_default_for_uri(uri, NULL, &error)) {
        app_failed(app, error->message);
        g_error_free(error);
    }
    g_free(uri);
    g_free(path);
}

static void add_setting(GtkWidget *grid, int row, const char *name, GtkWidget *widget)
{
    GtkWidget *label = gtk_label_new(name);

    gtk_label_set_xalign(GTK_LABEL(label), 0);
    gtk_grid_attach(GTK_GRID(grid), label, 0, row, 1, 1);
    gtk_grid_attach(GTK_GRID(grid), widget, 1, row, 1, 1);
    gtk_accessible_update_relation(GTK_ACCESSIBLE(widget), GTK_ACCESSIBLE_RELATION_LABELLED_BY, label, NULL, -1);
}

static GtkWidget *choice(App *app, const char *name, const char *const *values, const char *const *shown, const char *now)
{
    GtkWidget *dropdown = gtk_drop_down_new_from_strings(shown);

    for (guint i = 0; values[i] != NULL; i++) {
        if (strcmp(values[i], now) == 0) {
            gtk_drop_down_set_selected(GTK_DROP_DOWN(dropdown), i);
        }
    }
    g_object_set_data(G_OBJECT(dropdown), "name", (gpointer)name);
    g_object_set_data(G_OBJECT(dropdown), "values", (gpointer)values);
    g_signal_connect(dropdown, "notify::selected", G_CALLBACK(set_choice), app);
    return dropdown;
}

static GtkWidget *settings_button(App *app)
{
    static const char *const LANGUAGES[] = { "en", "pt-pt", NULL }, *const LANGUAGE_NAMES[] = { "English", "Português", NULL };
    static const char *const THEMES[] = { "system", "light", "dark", NULL };
    const char *const theme_names[] = { T("Like the system"), T("Light"), T("Dark"), NULL };
    GtkWidget *button = gtk_menu_button_new(), *popover = gtk_popover_new(), *grid = gtk_grid_new();
    GtkWidget *size = gtk_spin_button_new_with_range(MIN_TEXT, MAX_TEXT, 1);
    GtkWidget *file = gtk_button_new_with_label(T("Open the settings file"));

    gtk_grid_set_row_spacing(GTK_GRID(grid), 12);
    gtk_grid_set_column_spacing(GTK_GRID(grid), 16);
    add_setting(grid, 0, T("Language"), choice(app, "language", LANGUAGES, LANGUAGE_NAMES, app->settings.language));
    add_setting(grid, 1, T("Colours"), choice(app, "theme", THEMES, theme_names, app->settings.theme));
    gtk_spin_button_set_value(GTK_SPIN_BUTTON(size), app->settings.text_size);
    g_signal_connect(size, "value-changed", G_CALLBACK(size_changed), app);
    add_setting(grid, 2, T("Accent"), accent_choice(app));
    app->text_size = size;
    add_setting(grid, 3, T("Text size"), size);
    g_signal_connect(file, "clicked", G_CALLBACK(open_settings_file), app);
    gtk_widget_set_tooltip_text(file, T("Also has the fonts, and takes any accent colour"));
    gtk_grid_attach(GTK_GRID(grid), file, 0, 4, 2, 1);
    gtk_grid_attach(GTK_GRID(grid), gtk_separator_new(GTK_ORIENTATION_HORIZONTAL), 0, 5, 2, 1);
    gtk_grid_attach(GTK_GRID(grid), shortcuts(), 0, 6, 2, 1);
    gtk_widget_add_css_class(popover, "settings");
    gtk_popover_set_child(GTK_POPOVER(popover), grid);
    gtk_menu_button_set_popover(GTK_MENU_BUTTON(button), popover);
    gtk_menu_button_set_icon_name(GTK_MENU_BUTTON(button), "open-menu-symbolic");
    gtk_widget_set_tooltip_text(button, T("Settings"));
    return button;
}

static void toggle_sidebar(GtkWidget *widget, gpointer data)
{
    App *app = data;

    (void)widget;
    app->sidebar_on[app->part] = !app->sidebar_on[app->part];
    app_arrange(app);
}

static void find_lesson(App *app)
{
    app->sidebar_on[app->part] = TRUE;
    app_arrange(app);
    gtk_widget_grab_focus(app->side_find);
}

static void go_back(GtkButton *widget, gpointer data)
{
    (void)widget;
    lesson_go(data, -1);
}

static void go_next(GtkButton *widget, gpointer data)
{
    (void)widget;
    lesson_go(data, 1);
}

static gboolean key_pressed(GtkEventControllerKey *controller, guint key, guint code, GdkModifierType state, gpointer data)
{
    App *app = data;
    gboolean alt = (state & GDK_ALT_MASK) != 0, control = (state & GDK_CONTROL_MASK) != 0;
    GtkWidget *focus = gtk_window_get_focus(app->window);
    gboolean typing = focus != NULL && (GTK_IS_TEXT(focus) || (GTK_IS_TEXT_VIEW(focus) && gtk_text_view_get_editable(GTK_TEXT_VIEW(focus))));

    (void)controller;
    (void)code;
    if (alt && (key == GDK_KEY_Left || key == GDK_KEY_Right)) {
        lesson_go(app, key == GDK_KEY_Left ? -1 : 1);
    } else if (alt && key >= GDK_KEY_1 && key <= GDK_KEY_3) {
        app_open_part(app, LESSONS + (key - GDK_KEY_1));
    } else if (key == GDK_KEY_F10) {
        return memory_step(app, state & GDK_SHIFT_MASK ? -1 : 1);
    } else if (!alt && !control && !typing && key >= GDK_KEY_1 && key <= GDK_KEY_9) {
        return lesson_answer(app, (int)(key - GDK_KEY_0));
    } else if (alt && key == GDK_KEY_Up) {
        go_up(app);
    } else if (control && (key == GDK_KEY_Return || key == GDK_KEY_KP_Enter)) {
        lesson_check(app);
    } else if (control && (key == GDK_KEY_plus || key == GDK_KEY_equal || key == GDK_KEY_KP_Add)) {
        change_size(app, app->settings.text_size + 1);
    } else if (control && (key == GDK_KEY_minus || key == GDK_KEY_KP_Subtract)) {
        change_size(app, app->settings.text_size - 1);
    } else if (control && key == GDK_KEY_f && app->course != NULL) {
        find_lesson(app);
    } else if (key == GDK_KEY_F9 && app->course != NULL) {
        toggle_sidebar(NULL, app);
    } else {
        return FALSE;
    }
    return TRUE;
}

static GtkWidget *build_sidebar(App *app)
{
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0), *scroller = gtk_scrolled_window_new();
    GtkWidget *top = gtk_box_new(GTK_ORIENTATION_VERTICAL, 4), *bottom = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);

    app->side_title = gtk_button_new_with_label("");
    gtk_widget_add_css_class(app->side_title, "flat");
    gtk_widget_add_css_class(app->side_title, "heading");
    gtk_widget_set_halign(app->side_title, GTK_ALIGN_START);
    gtk_widget_set_tooltip_text(app->side_title, T("This course's page"));
    g_signal_connect(app->side_title, "clicked", G_CALLBACK(this_course), app);
    app->side_progress = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);
    app->side_count = gtk_label_new(NULL);
    gtk_label_set_xalign(GTK_LABEL(app->side_count), 0);
    gtk_widget_add_css_class(app->side_count, "small");
    gtk_widget_add_css_class(top, "summary");
    gtk_box_append(GTK_BOX(top), app->side_title);
    gtk_box_append(GTK_BOX(top), app->side_progress);
    gtk_box_append(GTK_BOX(top), app->side_count);
    app->side_find = gtk_search_entry_new();
    g_signal_connect(app->side_find, "search-changed", G_CALLBACK(find_changed), app);
    g_signal_connect(app->side_find, "activate", G_CALLBACK(find_done), app);
    g_signal_connect(app->side_find, "stop-search", G_CALLBACK(find_left), app);
    gtk_box_append(GTK_BOX(top), app->side_find);

    app->side_list = gtk_list_box_new();
    GtkWidget *none = gtk_label_new(T("Nothing here has that."));
    gtk_label_set_wrap(GTK_LABEL(none), TRUE);
    gtk_widget_add_css_class(none, "small");
    gtk_widget_set_margin_top(none, 12);
    gtk_list_box_set_placeholder(GTK_LIST_BOX(app->side_list), none);
    gtk_list_box_set_filter_func(GTK_LIST_BOX(app->side_list), is_found, app, NULL);
    gtk_list_box_set_header_func(GTK_LIST_BOX(app->side_list), head_group, NULL, NULL);
    gtk_list_box_set_activate_on_single_click(GTK_LIST_BOX(app->side_list), TRUE);
    g_signal_connect(app->side_list, "row-activated", G_CALLBACK(row_chosen), app);
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(scroller), GTK_POLICY_NEVER, GTK_POLICY_AUTOMATIC);
    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(scroller), app->side_list);
    gtk_widget_set_vexpand(scroller, TRUE);

    app->side_remember = bottom;
    GtkWidget *remember = gtk_button_new_with_label(T("Remember"));
    gtk_widget_set_tooltip_text(remember, T("Every lesson on one page: quick explanation, commented example."));
    g_signal_connect(remember, "clicked", G_CALLBACK(remember_clicked), app);
    gtk_widget_add_css_class(bottom, "actions");
    gtk_box_append(GTK_BOX(bottom), remember);

    gtk_box_append(GTK_BOX(box), top);
    gtk_box_append(GTK_BOX(box), scroller);
    gtk_box_append(GTK_BOX(box), bottom);
    gtk_widget_add_css_class(box, "side");
    gtk_widget_set_size_request(box, 280, -1);
    gtk_widget_set_hexpand(box, FALSE);     /* whatever is in it */
    return box;
}

/* The page is one centred column, as wide as 80 characters of code need and
 * narrower only when the window is. GTK has no maximum width of its own. */
static int column_width(GtkWidget *column)
{
    PangoContext *context = gtk_widget_get_pango_context(column);
    int size = pango_font_description_get_size(pango_context_get_font_description(context)) / PANGO_SCALE;

    return 90 + 62 * size;      /* a fixed-width character is about 0.6 of its size */
}

static GtkSizeRequestMode column_mode(GtkWidget *column)
{
    (void)column;
    return GTK_SIZE_REQUEST_HEIGHT_FOR_WIDTH;
}

static void column_measure(GtkWidget *column, GtkOrientation orientation, int for_size, int *minimum, int *natural,
                           int *minimum_baseline, int *natural_baseline)
{
    int most = column_width(column);

    (void)minimum_baseline;
    (void)natural_baseline;
    if (orientation == GTK_ORIENTATION_VERTICAL && for_size > most) {
        for_size = most;
    }
    gtk_widget_measure(gtk_widget_get_first_child(column), orientation, for_size, minimum, natural, NULL, NULL);
    if (orientation == GTK_ORIENTATION_HORIZONTAL) {
        *natural = MAX(*minimum, most);
    }
}

static void column_allocate(GtkWidget *column, int width, int height, int baseline)
{
    int used = MIN(width, column_width(column));
    GtkAllocation place = { (width - used) / 2, 0, used, height };

    gtk_widget_size_allocate(gtk_widget_get_first_child(column), &place, baseline);
}

static GtkWidget *build_rail(App *app)
{
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0), *scroller = gtk_scrolled_window_new(), *overlay = gtk_overlay_new();
    GtkWidget *home = gtk_button_new_with_label(">_");

    gtk_widget_add_css_class(home, "home");
    gtk_widget_add_css_class(home, "mono");
    gtk_widget_set_tooltip_text(home, T("Main menu"));
    gtk_accessible_update_property(GTK_ACCESSIBLE(home), GTK_ACCESSIBLE_PROPERTY_LABEL, T("Main menu"), -1);
    g_object_set_data(G_OBJECT(home), "part", GINT_TO_POINTER(HOME));
    g_signal_connect(home, "clicked", G_CALLBACK(part_clicked), app);
    app->rail = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);
    app->rail_part = HOME;
    app->rail_place = -1;
    app->marker = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);
    gtk_widget_add_css_class(app->marker, "marker");
    gtk_widget_set_halign(app->marker, GTK_ALIGN_START);
    gtk_widget_set_valign(app->marker, GTK_ALIGN_START);
    gtk_widget_set_can_target(app->marker, FALSE);
    gtk_overlay_set_child(GTK_OVERLAY(overlay), app->rail);
    gtk_overlay_add_overlay(GTK_OVERLAY(overlay), app->marker);
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(scroller), GTK_POLICY_NEVER, GTK_POLICY_EXTERNAL);
    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(scroller), overlay);
    gtk_widget_set_vexpand(scroller, TRUE);
    gtk_box_append(GTK_BOX(box), home);
    gtk_box_append(GTK_BOX(box), scroller);
    gtk_widget_add_css_class(box, "rail");
    fill_rail(app);
    mark_rail(app);
    return box;
}

/* Lessons, Libraries and Remember, always one click away. */
static GtkWidget *build_switches(App *app)
{
    const char *const names[] = { "", T("Lessons"), T("Libraries"), T("Remember") };
    GtkWidget *row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 4);

    for (int part = LESSONS; part < PARTS; part++) {
        app->switches[part] = gtk_button_new_with_label(names[part]);
        gtk_widget_add_css_class(app->switches[part], "part");
        g_object_set_data(G_OBJECT(app->switches[part]), "part", GINT_TO_POINTER(part));
        g_signal_connect(app->switches[part], "clicked", G_CALLBACK(part_clicked), app);
        gtk_box_append(GTK_BOX(row), app->switches[part]);
    }
    return row;
}

/* The program is next to its text, or below it where the window is narrow.
 * The text keeps its share when the window changes size. */
static gboolean arrange_split(gpointer data)
{
    App *app = data;

    if (app->split == NULL) {
        return G_SOURCE_REMOVE;
    }
    int width = gtk_widget_get_width(app->split);
    gboolean beside = width >= 760;
    int size = beside ? width : gtk_widget_get_height(app->split), most;

    g_object_get(app->split, "max-position", &most, NULL);
    if (size > 0 && (size != app->split_size || most != app->split_most)) {
        app->split_size = size;
        app->split_most = most;
        gtk_orientable_set_orientation(GTK_ORIENTABLE(app->split), beside ? GTK_ORIENTATION_HORIZONTAL : GTK_ORIENTATION_VERTICAL);
        gtk_paned_set_position(GTK_PANED(app->split), (int)(size * app->share[app->part]));
    }
    return G_SOURCE_REMOVE;
}

static void split_dragged(GObject *split, GParamSpec *what, gpointer data)
{
    App *app = data;
    GtkWidget *widget = GTK_WIDGET(split);
    gboolean beside = gtk_orientable_get_orientation(GTK_ORIENTABLE(split)) == GTK_ORIENTATION_HORIZONTAL;

    int place, least, most;

    (void)what;
    g_object_get(split, "position", &place, "min-position", &least, "max-position", &most, NULL);
    /* GTK moves it too: to an end for lack of room, and in proportion when what
     * is beside it appears. The second changes how far it can go; a hand does
     * not. */
    if (most == app->split_most && place > least && place < most && gtk_widget_get_visible(app->work) && (beside ? gtk_widget_get_width(widget) : gtk_widget_get_height(widget)) == app->split_size) {
        app->share[app->part] = CLAMP((double)place / app->split_size, 0.2, 0.8);
    }
}

static void split_resized(GObject *split, GParamSpec *what, gpointer data)
{
    (void)split, (void)what;
    g_idle_add(arrange_split, data);        /* not in the middle of a layout */
}

/* Builds everything inside the window; again when the language changes. */
static void build_window(App *app)
{
    GtkWidget *header = gtk_header_bar_new();
    GtkWidget *whole = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 0), *page = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);

    app->toggle = gtk_button_new_from_icon_name("view-list-symbolic");
    gtk_widget_set_tooltip_text(app->toggle, T("Show or hide the list (F9)"));
    g_signal_connect(app->toggle, "clicked", G_CALLBACK(toggle_sidebar), app);
    gtk_header_bar_pack_start(GTK_HEADER_BAR(header), app->toggle);
    gtk_header_bar_pack_end(GTK_HEADER_BAR(header), settings_button(app));
    gtk_header_bar_set_title_widget(GTK_HEADER_BAR(header), build_switches(app));
    gtk_window_set_titlebar(app->window, header);

    app->sidebar = build_sidebar(app);
    app->content = gtk_box_new(GTK_ORIENTATION_VERTICAL, 16);
    gtk_widget_add_css_class(app->content, "content");
    app->scroller = gtk_scrolled_window_new();
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(app->scroller), GTK_POLICY_NEVER, GTK_POLICY_AUTOMATIC);
    GtkWidget *column = gtk_grid_new();
    gtk_widget_set_layout_manager(column, gtk_custom_layout_new(column_mode, column_measure, column_allocate));
    gtk_widget_insert_before(app->content, column, NULL);
    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(app->scroller), column);
    gtk_widget_set_vexpand(app->scroller, TRUE);

    app->footer = gtk_center_box_new();
    gtk_widget_add_css_class(app->footer, "footer");
    app->back = gtk_button_new_with_label(T("Back"));
    app->next = gtk_button_new_with_label(T("Next"));
    app->steps = gtk_level_bar_new();
    gtk_level_bar_set_mode(GTK_LEVEL_BAR(app->steps), GTK_LEVEL_BAR_MODE_DISCRETE);
    gtk_widget_set_valign(app->steps, GTK_ALIGN_CENTER);
    app->where = gtk_label_new(NULL);
    gtk_widget_add_css_class(app->where, "small");
    GtkWidget *middle = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 12);
    gtk_box_append(GTK_BOX(middle), app->steps);
    gtk_box_append(GTK_BOX(middle), app->where);
    gtk_widget_set_tooltip_text(app->back, "Alt+Left");
    gtk_widget_set_tooltip_text(app->next, "Alt+Right");
    gtk_widget_add_css_class(app->next, "main");
    g_signal_connect(app->back, "clicked", G_CALLBACK(go_back), app);
    g_signal_connect(app->next, "clicked", G_CALLBACK(go_next), app);
    gtk_center_box_set_start_widget(GTK_CENTER_BOX(app->footer), app->back);
    gtk_center_box_set_center_widget(GTK_CENTER_BOX(app->footer), middle);
    gtk_center_box_set_end_widget(GTK_CENTER_BOX(app->footer), app->next);
    gtk_widget_set_visible(app->footer, FALSE);

    app->work = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);
    gtk_widget_add_css_class(app->work, "work");
    gtk_widget_set_visible(app->work, FALSE);
    app->split = gtk_paned_new(GTK_ORIENTATION_HORIZONTAL);
    gtk_paned_set_start_child(GTK_PANED(app->split), app->scroller);
    gtk_paned_set_end_child(GTK_PANED(app->split), app->work);
    gtk_paned_set_shrink_start_child(GTK_PANED(app->split), FALSE);
    gtk_paned_set_shrink_end_child(GTK_PANED(app->split), FALSE);
    gtk_widget_set_vexpand(app->split, TRUE);
    app->split_size = 0;
    g_signal_connect(app->split, "notify::position", G_CALLBACK(split_dragged), app);
    g_signal_connect(app->split, "notify::max-position", G_CALLBACK(split_resized), app);
    gtk_box_append(GTK_BOX(page), app->split);
    gtk_box_append(GTK_BOX(page), app->footer);
    gtk_widget_add_css_class(page, "panel");
    gtk_widget_set_hexpand(page, TRUE);
    gtk_box_append(GTK_BOX(whole), build_rail(app));
    gtk_box_append(GTK_BOX(whole), app->sidebar);
    gtk_box_append(GTK_BOX(whole), page);
    gtk_window_set_child(app->window, whole);
    app_arrange(app);
    g_idle_add(arrange_split, app);
}

static void focus_changed(GObject *window, GParamSpec *what, gpointer data)
{
    (void)what;
    if (gtk_window_is_active(GTK_WINDOW(window))) {
        lesson_reload_file(data);
    } else {
        lesson_save(data);
    }
}

static gboolean closing(GtkWindow *window, gpointer data)
{
    App *app = data;

    if (!lesson_unsaved(app) || app->engine == NULL || app->engine_stopped || app->asking) {
        return FALSE;
    }
    /* got_save closes the window, or shows it again to ask which text to
     * keep. It is hidden before that: the engine may be running a program. */
    lesson_save(app);
    app->closing = TRUE;
    gtk_widget_set_visible(GTK_WIDGET(window), FALSE);
    return TRUE;
}

/* No answer may arrive for a window that is gone. */
static void window_destroyed(GtkWidget *window, gpointer data)
{
    App *app = data;

    (void)window;
    app->exercise = NULL;
    engine_free(app->engine);
    app->engine = NULL;
    app->split = NULL;
}

static void activate(GtkApplication *application, gpointer data)
{
    App *app = data;
    GtkEventController *keys = gtk_event_controller_key_new();
    GDBusConnection *bus = g_application_get_dbus_connection(G_APPLICATION(application));

    if (app->window != NULL) {
        gtk_window_present(app->window);
        return;
    }
    app->window = GTK_WINDOW(gtk_application_window_new(application));
    gtk_window_set_title(app->window, "CodeLearner");
    gtk_window_set_icon_name(app->window, "com.otzpt.codelearner");
    gtk_window_set_default_size(app->window, 1280, 800);
    gtk_widget_add_css_class(GTK_WIDGET(app->window), "codelearner");
    gtk_event_controller_set_propagation_phase(keys, GTK_PHASE_CAPTURE);
    g_signal_connect(keys, "key-pressed", G_CALLBACK(key_pressed), app);
    gtk_widget_add_controller(GTK_WIDGET(app->window), keys);
    g_signal_connect(app->window, "notify::is-active", G_CALLBACK(focus_changed), app);
    g_signal_connect(app->window, "close-request", G_CALLBACK(closing), app);
    g_signal_connect(app->window, "destroy", G_CALLBACK(window_destroyed), app);

    load_styles(app);
    build_window(app);
    apply_style(app);
    if (bus != NULL) {
        g_dbus_connection_signal_subscribe(bus, NULL, "org.freedesktop.portal.Settings", "SettingChanged",
                                           "/org/freedesktop/portal/desktop", NULL, G_DBUS_SIGNAL_FLAGS_NONE, desktop_changed, app, NULL);
    }
    app->engine = engine_new(app);
    if (app->engine != NULL) {
        app_open_part(app, HOME);
    }
    gtk_window_present(app->window);
}

/* The folder two above this program (gui/codelearner-gui). */
static char *find_root(void)
{
    char *program = g_file_read_link("/proc/self/exe", NULL);
    char *folder = g_path_get_dirname(program != NULL ? program : "gui/codelearner-gui");
    char *root = g_path_get_dirname(folder);

    g_free(program);
    g_free(folder);
    return root;
}

int main(int argc, char *argv[])
{
    App app = { 0 };

    if (argc > 2 || (argc == 2 && strcmp(argv[1], "--debug") != 0)) {
        g_printerr("usage: codelearner-gui [--debug]\n");
        return 2;
    }
    setlocale(LC_ALL, "");
    app.debug = argc == 2;
    app.root = find_root();
    app.runs = g_queue_new();
    for (int part = HOME; part < PARTS; part++) {
        /* In Remember the program needs the room, for its comments. */
        app.share[part] = part == LIBRARIES ? 0.5 : part == REMEMBER ? 0.36 : 0.42;
    }
    app.sidebar_on[LIBRARIES] = TRUE;       /* a manual is read a page here and a page there */
    /* Its own fonts, for this program only. */
    char *fonts = g_build_filename(app.root, "gui", "fonts", NULL);
    FcConfigAppFontAddDir(NULL, (const FcChar8 *)fonts);
    g_free(fonts);
    load_settings(&app.settings);
    strings_use_portuguese(strcmp(app.settings.language, "pt-pt") == 0);
    app.application = gtk_application_new("com.otzpt.codelearner", (GApplicationFlags)0);
    g_signal_connect(app.application, "activate", G_CALLBACK(activate), &app);
    int status = g_application_run(G_APPLICATION(app.application), 1, argv);
    g_object_unref(app.application);
    return status;
}
