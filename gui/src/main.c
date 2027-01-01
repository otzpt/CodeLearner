/* The window, the sidebar and the settings.
 *
 *   codelearner-gui [--debug]     --debug prints what the engine is asked */

#include "app.h"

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
    "# system, or a colour such as #2a7f62\n"
    "accent=system\n"
    "# a font name such as Noto Serif, or nothing for the system's\n"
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
    settings->accent = setting(file, "accent", "system");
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

static void apply_style(App *app)
{
    static const char *const LIGHT[] = { "#fbfbfa", "#f2f2f0", "#eeeeeb", "#d8d8d3", "#232321", "#666661", "#1a6e38", "#b3261e" };
    static const char *const DARK[] = { "#1c1c1e", "#161618", "#262629", "#3a3a3f", "#e7e7e4", "#a3a39e", "#74cf90", "#ff8f86" };
    static const GdkRGBA WHITE = { 1, 1, 1, 1 }, BLACK = { 0, 0, 0, 1 };
    const Settings *settings = &app->settings;
    GdkRGBA side;

    app->dark = strcmp(settings->theme, "system") == 0 ? desktop_is_dark() : strcmp(settings->theme, "dark") == 0;
    /* GTK's own widgets (menus, scrollbars). The property changed in 4.20. */
    GtkSettings *gtk = gtk_settings_get_default();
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
    if (strcmp(settings->accent, "system") == 0 || !gdk_rgba_parse(&app->accent, settings->accent)) {
        app->accent = desktop_accent(app);
    }
    char *accent = gdk_rgba_to_string(&app->accent);
    g_string_append_printf(css, "@define-color cl_accent %s;\n@define-color cl_on_accent %s;\n", accent,
                           contrast(&app->accent, &WHITE) >= contrast(&app->accent, &BLACK) ? "#ffffff" : "#000000");
    g_free(accent);
    /* Lines need 3:1 to be seen; an accent too close to the page gives way. */
    if (contrast(&app->accent, &app->page) < 3) {
        app->accent = app->text;
    }
    char *focus = gdk_rgba_to_string(&app->accent);
    g_string_append_printf(css, "@define-color cl_focus %s;\n", focus);
    g_free(focus);

    g_string_append_printf(css, "window.codelearner { font-size: %dpt; %s%s%s }\n", settings->text_size,
                           settings->font[0] != '\0' ? "font-family: \"" : "", settings->font, settings->font[0] != '\0' ? "\";" : "");
    g_string_append_printf(css, "window.codelearner .code { font-family: %s%s%smonospace; }\n",
                           settings->code_font[0] != '\0' ? "\"" : "", settings->code_font, settings->code_font[0] != '\0' ? "\", " : "");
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

static void set_sidebar(App *app, const char *title, gboolean in_course, gboolean remember)
{
    GtkWidget *child;

    while ((child = gtk_widget_get_first_child(app->side_list)) != NULL) {
        gtk_list_box_remove(GTK_LIST_BOX(app->side_list), child);
    }
    gtk_label_set_text(GTK_LABEL(app->side_title), title);
    gtk_widget_set_visible(app->side_back, in_course);
    gtk_widget_set_visible(app->side_remember, remember);
}

static void add_row(App *app, const char *number, const char *title, const char *note, gboolean done, char *id)
{
    GtkWidget *row = gtk_list_box_row_new();
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    GtkWidget *name = gtk_label_new(title), *left = gtk_label_new(number), *right = gtk_label_new(note);

    if (number != NULL) {
        gtk_label_set_width_chars(GTK_LABEL(left), 2);
        gtk_label_set_xalign(GTK_LABEL(left), 1);
        gtk_widget_set_valign(left, GTK_ALIGN_START);
        gtk_widget_add_css_class(left, "small");
        gtk_box_append(GTK_BOX(box), left);
    } else {
        g_object_ref_sink(left);
        g_object_unref(left);
    }
    gtk_label_set_xalign(GTK_LABEL(name), 0);
    gtk_label_set_wrap(GTK_LABEL(name), TRUE);
    gtk_label_set_wrap_mode(GTK_LABEL(name), PANGO_WRAP_WORD_CHAR);
    gtk_widget_set_hexpand(name, TRUE);
    gtk_box_append(GTK_BOX(box), name);
    gtk_widget_add_css_class(right, "small");
    gtk_widget_set_valign(right, GTK_ALIGN_START);
    if (done) {
        gtk_widget_add_css_class(right, "done");
    }
    gtk_box_append(GTK_BOX(box), right);
    gtk_list_box_row_set_child(GTK_LIST_BOX_ROW(row), box);
    g_object_set_data_full(G_OBJECT(row), "id", id, g_free);
    gtk_list_box_append(GTK_LIST_BOX(app->side_list), row);
}

static void got_courses(GVariant *answer, gpointer data)
{
    App *app = data;
    GVariant *courses = field_list(answer, "courses");

    if (app->course == NULL) {
        set_sidebar(app, T("Courses"), FALSE, FALSE);
        for (gsize i = 0; i < g_variant_n_children(courses); i++) {
            GVariant *course = list_item(courses, i);
            int done = field_number(course, "done"), total = field_number(course, "total");
            char *note = g_strdup_printf("%d/%d", done, total);

            add_row(app, NULL, field_text(course, "title"), note, done == total, g_strdup(field_text(course, "id")));
            g_free(note);
            g_variant_unref(course);
        }
    }
    g_variant_unref(courses);
}

static void fill_lessons(App *app)
{
    GVariant *lessons = field_list(app->course_data, "lessons");

    set_sidebar(app, field_text(app->course_data, "title"), TRUE, field_true(app->course_data, "remember"));
    for (gsize i = 0; i < g_variant_n_children(lessons); i++) {
        GVariant *lesson = list_item(lessons, i);
        gboolean done = field_true(lesson, "done");
        char *number = g_strdup_printf("%d", (int)i + 1);

        add_row(app, number, field_text(lesson, "title"), done ? T("done") : "", done, g_strdup(number));
        g_free(number);
        g_variant_unref(lesson);
    }
    g_variant_unref(lessons);
}

void app_mark_lesson(App *app)
{
    GtkListBoxRow *row = app->course != NULL && app->lesson != NULL ? gtk_list_box_get_row_at_index(GTK_LIST_BOX(app->side_list), app->number - 1) : NULL;

    if (row != NULL) {
        gtk_list_box_select_row(GTK_LIST_BOX(app->side_list), row);
    } else {
        gtk_list_box_unselect_all(GTK_LIST_BOX(app->side_list));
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

/* Opens a course's page; NULL goes back to the list of courses. */
void app_open_course(App *app, const char *id)
{
    char *course = g_strdup(id);    /* id may be app->course itself */

    lesson_close(app);
    g_clear_pointer(&app->lesson, g_variant_unref);
    g_clear_pointer(&app->course_data, g_variant_unref);
    g_free(app->course);
    app->course = course;
    app->number = 0;
    app->screen = 0;
    if (course != NULL) {
        engine_ask(app->engine, got_course, app, NULL, "course", course, NULL);
    } else {
        lesson_show_home(app);
        app_refresh_sidebar(app);
    }
}

static void row_chosen(GtkListBox *list, GtkListBoxRow *row, gpointer data)
{
    App *app = data;
    const char *id = g_object_get_data(G_OBJECT(row), "id");

    (void)list;
    if (app->course == NULL) {
        app_open_course(app, id);
    } else {
        app->number = 0;        /* also starts the open lesson again */
        lesson_open(app, atoi(id));
    }
}

static void all_courses(GtkButton *widget, gpointer data)
{
    (void)widget;
    app_open_course(data, NULL);
}

static void remember_clicked(GtkButton *widget, gpointer data)
{
    App *app = data;

    (void)widget;
    gtk_list_box_unselect_all(GTK_LIST_BOX(app->side_list));
    lesson_remember(app);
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
    app->sidebar_hidden = FALSE;
    build_window(app);
    if (app->course == NULL) {
        app_open_course(app, NULL);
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

    gtk_grid_set_row_spacing(GTK_GRID(grid), 8);
    gtk_grid_set_column_spacing(GTK_GRID(grid), 16);
    add_setting(grid, 0, T("Language"), choice(app, "language", LANGUAGES, LANGUAGE_NAMES, app->settings.language));
    add_setting(grid, 1, T("Colours"), choice(app, "theme", THEMES, theme_names, app->settings.theme));
    gtk_spin_button_set_value(GTK_SPIN_BUTTON(size), app->settings.text_size);
    g_signal_connect(size, "value-changed", G_CALLBACK(size_changed), app);
    add_setting(grid, 2, T("Text size"), size);
    g_signal_connect(file, "clicked", G_CALLBACK(open_settings_file), app);
    gtk_widget_set_tooltip_text(file, T("Also has the accent colour and the fonts"));
    gtk_grid_attach(GTK_GRID(grid), file, 0, 3, 2, 1);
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
    gtk_widget_set_visible(app->sidebar, !gtk_widget_get_visible(app->sidebar));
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
    gboolean page = g_strcmp0(gtk_stack_get_visible_child_name(GTK_STACK(app->views)), "page") == 0;

    (void)controller;
    (void)code;
    if ((state & GDK_ALT_MASK) != 0 && (key == GDK_KEY_Left || key == GDK_KEY_Right) && page) {
        lesson_go(app, key == GDK_KEY_Left ? -1 : 1);
    } else if ((state & GDK_CONTROL_MASK) != 0 && (key == GDK_KEY_Return || key == GDK_KEY_KP_Enter) && page) {
        lesson_check(app);
    } else if (key == GDK_KEY_F9) {
        toggle_sidebar(NULL, app);
    } else {
        return FALSE;
    }
    return TRUE;
}

static GtkWidget *build_sidebar(App *app)
{
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8), *scroller = gtk_scrolled_window_new();

    app->side_back = gtk_button_new_with_label(T("All courses"));
    gtk_button_set_has_frame(GTK_BUTTON(app->side_back), FALSE);
    gtk_widget_set_halign(app->side_back, GTK_ALIGN_START);
    gtk_widget_set_visible(app->side_back, FALSE);
    g_signal_connect(app->side_back, "clicked", G_CALLBACK(all_courses), app);
    app->side_title = gtk_label_new(NULL);
    gtk_label_set_xalign(GTK_LABEL(app->side_title), 0);
    gtk_widget_add_css_class(app->side_title, "heading");
    app->side_list = gtk_list_box_new();
    gtk_list_box_set_activate_on_single_click(GTK_LIST_BOX(app->side_list), TRUE);
    g_signal_connect(app->side_list, "row-activated", G_CALLBACK(row_chosen), app);
    gtk_scrolled_window_set_policy(GTK_SCROLLED_WINDOW(scroller), GTK_POLICY_NEVER, GTK_POLICY_AUTOMATIC);
    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(scroller), app->side_list);
    gtk_widget_set_vexpand(scroller, TRUE);
    app->side_remember = gtk_button_new_with_label(T("Remember"));
    gtk_widget_set_tooltip_text(app->side_remember, T("Short questions about lessons you have finished"));
    gtk_widget_set_visible(app->side_remember, FALSE);
    g_signal_connect(app->side_remember, "clicked", G_CALLBACK(remember_clicked), app);

    gtk_box_append(GTK_BOX(box), app->side_back);
    gtk_box_append(GTK_BOX(box), app->side_title);
    gtk_box_append(GTK_BOX(box), scroller);
    gtk_box_append(GTK_BOX(box), app->side_remember);
    gtk_widget_add_css_class(box, "side");
    gtk_widget_set_size_request(box, 270, -1);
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

/* Builds everything inside the window; again when the language changes. */
static void build_window(App *app)
{
    GtkWidget *header = gtk_header_bar_new(), *toggle = gtk_button_new_from_icon_name("sidebar-show-symbolic");
    GtkWidget *whole = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 0), *page = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);

    gtk_widget_set_tooltip_text(toggle, T("Show or hide the list (F9)"));
    g_signal_connect(toggle, "clicked", G_CALLBACK(toggle_sidebar), app);
    gtk_header_bar_pack_start(GTK_HEADER_BAR(header), toggle);
    gtk_header_bar_pack_end(GTK_HEADER_BAR(header), settings_button(app));
    gtk_window_set_titlebar(app->window, header);

    app->sidebar = build_sidebar(app);
    app->content = gtk_box_new(GTK_ORIENTATION_VERTICAL, 14);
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
    app->where = gtk_label_new(NULL);
    gtk_widget_set_tooltip_text(app->back, "Alt+Left");
    gtk_widget_set_tooltip_text(app->next, "Alt+Right");
    gtk_widget_add_css_class(app->next, "main");
    g_signal_connect(app->back, "clicked", G_CALLBACK(go_back), app);
    g_signal_connect(app->next, "clicked", G_CALLBACK(go_next), app);
    gtk_center_box_set_start_widget(GTK_CENTER_BOX(app->footer), app->back);
    gtk_center_box_set_center_widget(GTK_CENTER_BOX(app->footer), app->where);
    gtk_center_box_set_end_widget(GTK_CENTER_BOX(app->footer), app->next);
    gtk_widget_set_visible(app->footer, FALSE);

    gtk_box_append(GTK_BOX(page), app->scroller);
    gtk_box_append(GTK_BOX(page), app->footer);
    app->views = gtk_stack_new();
    gtk_widget_set_hexpand(app->views, TRUE);
    gtk_stack_add_named(GTK_STACK(app->views), page, "page");
    gtk_box_append(GTK_BOX(whole), app->sidebar);
    gtk_box_append(GTK_BOX(whole), app->views);
    gtk_window_set_child(app->window, whole);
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
    gtk_window_set_default_size(app->window, 1120, 780);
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
        app_open_course(app, NULL);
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
    load_settings(&app.settings);
    strings_use_portuguese(strcmp(app.settings.language, "pt-pt") == 0);
    app.application = gtk_application_new("com.otzpt.codelearner", (GApplicationFlags)0);
    g_signal_connect(app.application, "activate", G_CALLBACK(activate), &app);
    int status = g_application_run(G_APPLICATION(app.application), 1, argv);
    g_object_unref(app.application);
    return status;
}
