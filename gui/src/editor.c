/* The code editor: GTK's text view with colours, line numbers, and an Enter
 * that keeps the indentation. Undo and redo are GTK's own. */

#include "app.h"

#include <math.h>
#include <string.h>

/* GTK's text view, with a light behind one line. It slides to the next line
 * that is marked, so the eye can follow a program being stepped through. */
typedef struct {
    GtkTextView parent;
    App *app;
    GtkWidget *numbers;
    int line;               /* from 1; 0 for none */
    double y, height;       /* where the light is now; no height: nowhere yet */
    gint64 last;
    guint sliding;
} CodeView;

typedef struct {
    GtkTextViewClass parent;
} CodeViewClass;

G_DEFINE_TYPE(CodeView, code_view, GTK_TYPE_TEXT_VIEW)

static void line_place(CodeView *view, int *y, int *height)
{
    GtkTextIter line;

    gtk_text_buffer_get_iter_at_line(gtk_text_view_get_buffer(GTK_TEXT_VIEW(view)), &line, view->line - 1);
    gtk_text_view_get_line_yrange(GTK_TEXT_VIEW(view), &line, y, height);
}

static void code_view_layer(GtkTextView *text, GtkTextViewLayer layer, GtkSnapshot *snapshot)
{
    CodeView *view = (CodeView *)text;
    GdkRectangle seen;

    if (layer != GTK_TEXT_VIEW_LAYER_BELOW_TEXT || view->line == 0 || view->height == 0) {
        return;
    }
    GdkRGBA light = view->app->accent;
    gtk_text_view_get_visible_rect(text, &seen);
    gtk_snapshot_append_color(snapshot, &light, &GRAPHENE_RECT_INIT((float)seen.x, (float)view->y, 2, (float)view->height));
    light.alpha = view->app->dark ? 0.15f : 0.12f;
    gtk_snapshot_append_color(snapshot, &light, &GRAPHENE_RECT_INIT((float)seen.x, (float)view->y, (float)seen.width, (float)view->height));
}

static void code_view_class_init(CodeViewClass *class)
{
    GTK_TEXT_VIEW_CLASS(class)->snapshot_layer = code_view_layer;
    /* A class of its own keeps the name GTK's style uses. */
    gtk_widget_class_set_css_name(GTK_WIDGET_CLASS(class), "textview");
}

static void code_view_init(CodeView *view)
{
    (void)view;
}

static gboolean slide(GtkWidget *widget, GdkFrameClock *clock, gpointer data)
{
    CodeView *view = (CodeView *)widget;
    gint64 now = gdk_frame_clock_get_frame_time(clock);
    gboolean moves;
    int y, height;

    (void)data;
    if (view->line == 0) {
        view->sliding = 0;
        return G_SOURCE_REMOVE;
    }
    g_object_get(gtk_widget_get_settings(widget), "gtk-enable-animations", &moves, NULL);
    line_place(view, &y, &height);
    if (view->height == 0 || !moves) {
        view->y = y;
    }
    view->height = height;
    view->y = y + (view->y - y) * exp(-18 * (double)(now - view->last) / G_USEC_PER_SEC);
    view->last = now;
    gtk_widget_queue_draw(widget);
    gtk_widget_queue_draw(view->numbers);
    if (fabs(view->y - y) > 0.3) {
        return G_SOURCE_CONTINUE;
    }
    view->y = y;
    view->sliding = 0;
    return G_SOURCE_REMOVE;
}

typedef struct {
    App *app;
    char *course;
    GtkTextView *view;
    GtkTextBuffer *buffer;
    GtkWidget *numbers;
    int digits;
} Editor;

static void editor_free(gpointer pointer)
{
    Editor *editor = pointer;

    g_free(editor->course);
    g_free(editor);
}

typedef struct {
    GtkTextBuffer *buffer;
    const char *text, *at;      /* `at` is byte... */
    int offset;                 /* ...and this character, where the last span ended */
} Colouring;

static int characters_to(Colouring *colouring, int byte)
{
    const char *target = colouring->text + byte;

    colouring->offset += (int)g_utf8_pointer_to_offset(colouring->at, target);
    colouring->at = target;
    return colouring->offset;
}

static const char *const TAGS[KIND_COUNT] = { "comment", "string", "number", "keyword", "type", "call" };

static void colour_span(int start, int end, enum Kind kind, gpointer data)
{
    Colouring *colouring = data;
    GtkTextIter from, to;

    gtk_text_buffer_get_iter_at_offset(colouring->buffer, &from, characters_to(colouring, start));
    gtk_text_buffer_get_iter_at_offset(colouring->buffer, &to, characters_to(colouring, end));
    gtk_text_buffer_apply_tag_by_name(colouring->buffer, TAGS[kind], &from, &to);
}

static void text_changed(GtkTextBuffer *buffer, gpointer data)
{
    Editor *editor = data;
    GtkTextIter start, end;

    gtk_text_buffer_get_bounds(buffer, &start, &end);
    for (int kind = 0; kind < KIND_COUNT; kind++) {
        gtk_text_buffer_remove_tag_by_name(buffer, TAGS[kind], &start, &end);
    }
    ((CodeView *)editor->view)->line = 0;       /* that line may be right now */
    char *text = gtk_text_buffer_get_text(buffer, &start, &end, TRUE);
    Colouring colouring = { buffer, text, text, 0 };
    highlight(text, editor->course, colour_span, &colouring);
    g_free(text);

    int digits = 2;
    for (int lines = gtk_text_buffer_get_line_count(buffer); lines >= 100; lines /= 10) {
        digits++;
    }
    if (digits != editor->digits) {
        PangoLayout *layout = gtk_widget_create_pango_layout(editor->numbers, "0");
        int width;

        pango_layout_get_pixel_size(layout, &width, NULL);
        g_object_unref(layout);
        editor->digits = digits;
        gtk_drawing_area_set_content_width(GTK_DRAWING_AREA(editor->numbers), width * digits + 32);
    }
    gtk_widget_queue_draw(editor->numbers);
}

/* A bracket of the program, and not one in a string or a comment. */
static gboolean is_bracket(const GtkTextIter *at)
{
    gunichar c = gtk_text_iter_get_char(at);
    GtkTextTagTable *tags = gtk_text_buffer_get_tag_table(gtk_text_iter_get_buffer(at));

    return c != 0 && c < 128 && strchr("()[]{}", (int)c) != NULL
        && !gtk_text_iter_has_tag(at, gtk_text_tag_table_lookup(tags, TAGS[KIND_STRING]))
        && !gtk_text_iter_has_tag(at, gtk_text_tag_table_lookup(tags, TAGS[KIND_COMMENT]));
}

static void mark_bracket(GtkTextBuffer *buffer, const GtkTextIter *at)
{
    GtkTextIter end = *at;

    gtk_text_iter_forward_char(&end);
    gtk_text_buffer_apply_tag_by_name(buffer, "bracket", at, &end);
}

/* Marks the bracket next to the cursor and the one it goes with. */
static void cursor_moved(GtkTextBuffer *buffer, GParamSpec *what, gpointer data)
{
    Editor *editor = data;
    GtkTextIter start, end, at;
    int depth = 0;

    (void)what;
    gtk_widget_queue_draw(editor->numbers);
    gtk_text_buffer_get_bounds(buffer, &start, &end);
    gtk_text_buffer_remove_tag_by_name(buffer, "bracket", &start, &end);
    gtk_text_buffer_get_iter_at_mark(buffer, &at, gtk_text_buffer_get_insert(buffer));
    if (!is_bracket(&at) && (!gtk_text_iter_backward_char(&at) || !is_bracket(&at))) {
        return;
    }
    gunichar here = gtk_text_iter_get_char(&at);
    gboolean opens = strchr("([{", (int)here) != NULL;
    gunichar other = here == '(' ? ')' : here == ')' ? '(' : opens ? here + 2 : here - 2;   /* [ ] and { } in ASCII */
    start = at;
    do {
        if (is_bracket(&at)) {
            gunichar c = gtk_text_iter_get_char(&at);

            depth += c == here ? 1 : c == other ? -1 : 0;
            if (depth == 0) {
                mark_bracket(buffer, &start);
                mark_bracket(buffer, &at);
                return;
            }
        }
    } while (opens ? gtk_text_iter_forward_char(&at) : gtk_text_iter_backward_char(&at));
}

static void draw_numbers(GtkDrawingArea *area, cairo_t *cairo, int width, int height, gpointer data)
{
    Editor *editor = data;
    PangoLayout *layout = gtk_widget_create_pango_layout(GTK_WIDGET(area), NULL);
    GtkTextIter line, cursor;
    GdkRectangle seen;

    (void)height;
    gtk_text_buffer_get_iter_at_mark(editor->buffer, &cursor, gtk_text_buffer_get_insert(editor->buffer));
    gtk_text_view_get_visible_rect(editor->view, &seen);
    gtk_text_view_get_line_at_y(editor->view, &line, seen.y, NULL);
    for (;;) {
        int top, tall, text_width, y;
        char number[16];

        gtk_text_view_get_line_yrange(editor->view, &line, &top, &tall);
        if (top > seen.y + seen.height) {
            break;
        }
        g_snprintf(number, sizeof number, "%d", gtk_text_iter_get_line(&line) + 1);
        gboolean marked = gtk_text_iter_get_line(&line) + 1 == ((CodeView *)editor->view)->line;
        gboolean here = gtk_text_view_get_editable(editor->view) && gtk_text_iter_get_line(&line) == gtk_text_iter_get_line(&cursor);
        gdk_cairo_set_source_rgba(cairo, marked ? &editor->app->accent : here ? &editor->app->text : &editor->app->dim);
        pango_layout_set_text(layout, number, -1);
        pango_layout_get_pixel_size(layout, &text_width, NULL);
        gtk_text_view_buffer_to_window_coords(editor->view, GTK_TEXT_WINDOW_LEFT, 0, top, NULL, &y);
        cairo_move_to(cairo, width - text_width - 12, y);
        pango_cairo_show_layout(cairo, layout);
        if (!gtk_text_iter_forward_line(&line)) {
            break;
        }
    }
    g_object_unref(layout);
}

/* Enter keeps the indentation, one step deeper after { or :. Tab types four
 * spaces; Ctrl+Tab and Shift+Tab still move to the next and previous button. */
static gboolean key_pressed(GtkEventControllerKey *controller, guint key, guint code, GdkModifierType state, gpointer data)
{
    Editor *editor = data;
    GtkTextIter cursor, start;

    (void)controller;
    (void)code;
    if ((state & (GDK_CONTROL_MASK | GDK_ALT_MASK | GDK_SHIFT_MASK)) != 0) {
        return FALSE;
    }
    if (key == GDK_KEY_Tab) {
        gtk_text_buffer_delete_selection(editor->buffer, TRUE, TRUE);
        gtk_text_buffer_insert_at_cursor(editor->buffer, "    ", -1);
    } else if (key == GDK_KEY_Return || key == GDK_KEY_KP_Enter) {
        gtk_text_buffer_begin_user_action(editor->buffer);
        gtk_text_buffer_delete_selection(editor->buffer, TRUE, TRUE);
        gtk_text_buffer_get_iter_at_mark(editor->buffer, &cursor, gtk_text_buffer_get_insert(editor->buffer));
        start = cursor;
        gtk_text_iter_set_line_offset(&start, 0);
        char *line = gtk_text_buffer_get_text(editor->buffer, &start, &cursor, TRUE);
        size_t indent = strspn(line, " \t");
        char *all = g_strchomp(g_strdup(line));
        gboolean deeper = g_str_has_suffix(all, "{") || g_str_has_suffix(all, ":");
        char *insert = g_strdup_printf("\n%.*s%s", (int)indent, line, deeper ? "    " : "");

        gtk_text_buffer_insert_at_cursor(editor->buffer, insert, -1);
        gtk_text_buffer_end_user_action(editor->buffer);
        g_free(insert);
        g_free(all);
        g_free(line);
    } else {
        return FALSE;
    }
    gtk_text_view_scroll_mark_onscreen(editor->view, gtk_text_buffer_get_insert(editor->buffer));
    return TRUE;
}

/* The text view itself is stored on the widget as "view". */
GtkWidget *editor_new(App *app, const char *course, gboolean editable, GtkTextBuffer **buffer)
{
    Editor *editor = g_new0(Editor, 1);
    GtkWidget *view = g_object_new(code_view_get_type(), NULL);
    GtkWidget *scroller = gtk_scrolled_window_new();

    editor->app = app;
    editor->numbers = gtk_drawing_area_new();
    ((CodeView *)view)->app = app;
    ((CodeView *)view)->numbers = editor->numbers;
    editor->course = g_strdup(course);
    editor->view = GTK_TEXT_VIEW(view);
    editor->buffer = gtk_text_view_get_buffer(editor->view);
    g_object_set_data_full(G_OBJECT(view), "editor", editor, editor_free);

    for (int kind = 0; kind < KIND_COUNT; kind++) {
        gtk_text_buffer_create_tag(editor->buffer, TAGS[kind], "foreground", highlight_colour(kind, app->dark), NULL);
    }
    GdkRGBA current = app->accent;
    current.alpha = 0.25f;
    gtk_text_buffer_create_tag(editor->buffer, "bracket", "background-rgba", &current, "weight", PANGO_WEIGHT_BOLD, NULL);

    gtk_widget_add_css_class(view, "code");
    gtk_widget_add_css_class(editor->numbers, "code");
    gtk_text_view_set_editable(editor->view, editable);
    gtk_text_view_set_cursor_visible(editor->view, editable);
    gtk_text_view_set_top_margin(editor->view, 16);
    gtk_text_view_set_bottom_margin(editor->view, 16);
    gtk_text_view_set_left_margin(editor->view, 8);
    gtk_text_view_set_right_margin(editor->view, 8);
    gtk_text_view_set_pixels_above_lines(editor->view, 2);
    gtk_text_view_set_pixels_below_lines(editor->view, 3);
    gtk_drawing_area_set_draw_func(GTK_DRAWING_AREA(editor->numbers), draw_numbers, editor, NULL);
    gtk_text_view_set_gutter(editor->view, GTK_TEXT_WINDOW_LEFT, editor->numbers);

    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(scroller), view);
    gtk_widget_add_css_class(scroller, "editor");
    GtkAdjustment *scrolled = gtk_scrolled_window_get_vadjustment(GTK_SCROLLED_WINDOW(scroller));
    g_signal_connect_object(scrolled, "value-changed", G_CALLBACK(gtk_widget_queue_draw), editor->numbers, G_CONNECT_SWAPPED);

    if (editable) {
        GtkEventController *keys = gtk_event_controller_key_new();

        gtk_event_controller_set_propagation_phase(keys, GTK_PHASE_CAPTURE);
        g_signal_connect(keys, "key-pressed", G_CALLBACK(key_pressed), editor);
        gtk_widget_add_controller(view, keys);
    }
    g_signal_connect(editor->buffer, "changed", G_CALLBACK(text_changed), editor);
    if (editable) {
        g_signal_connect(editor->buffer, "notify::cursor-position", G_CALLBACK(cursor_moved), editor);
    }
    text_changed(editor->buffer, editor);
    g_object_set_data(G_OBJECT(scroller), "view", view);
    gtk_widget_set_focusable(scroller, FALSE);      /* only the text takes focus */
    *buffer = editor->buffer;
    return scroller;
}

/* Marks one line, from 1, and scrolls to it. 0 takes the mark away. */
void editor_mark_line(GtkWidget *scroller, int number)
{
    GtkTextView *view = g_object_get_data(G_OBJECT(scroller), "view");
    GtkTextBuffer *buffer = gtk_text_view_get_buffer(view);
    CodeView *code = (CodeView *)view;
    GtkTextIter start;

    if (code->line == 0) {
        code->height = 0;       /* it appears there, and slides from then on */
    }
    code->line = number;
    gtk_widget_queue_draw(GTK_WIDGET(view));
    gtk_widget_queue_draw(code->numbers);
    if (number == 0) {
        return;
    }
    if (code->sliding == 0) {
        code->last = g_get_monotonic_time();
        code->sliding = gtk_widget_add_tick_callback(GTK_WIDGET(view), slide, NULL, NULL);
    }
    gtk_text_buffer_get_iter_at_line(buffer, &start, number - 1);
    gtk_text_buffer_place_cursor(buffer, &start);
    gtk_text_view_scroll_to_mark(view, gtk_text_buffer_get_insert(buffer), 0.2, FALSE, 0, 0);
}
