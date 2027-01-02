/* The memory diagram: a C program followed line by line. The engine sends
 * what gdb saw before each line (c/memory.py); this draws one step of it.
 * Variables are on the left, one group for each function that is running,
 * and blocks from malloc are on the right. Arrows are pointers. */

#include "app.h"

#include <math.h>
#include <string.h>

enum { GAP = 8, PAD = 8, ROW = 28, COLUMN_GAP = 90 };

typedef struct {
    double x, y, width;             /* of the value's box */
    double label_x, block_x;
    char *label, *value;
    guint64 at, size, to;
    gboolean on_heap, freed;
    gboolean changed;               /* by the line that just ran */
} Cell;

typedef struct {
    double x, y;
    char *text;
    gboolean strong;
} Caption;

typedef struct {
    App *app;
    GVariant *steps;
    char **lines;                   /* the program's text, by line */
    int step;
    GArray *cells, *captions;
    GtkWidget *editor, *area, *scale, *say, *output, *back, *next;
} Memory;

static void cell_clear(gpointer pointer)
{
    Cell *cell = pointer;

    g_free(cell->label);
    g_free(cell->value);
}

static void caption_clear(gpointer pointer)
{
    g_free(((Caption *)pointer)->text);
}

static void memory_free(gpointer pointer)
{
    Memory *memory = pointer;

    g_variant_unref(memory->steps);
    g_strfreev(memory->lines);
    g_array_unref(memory->cells);
    g_array_unref(memory->captions);
    g_free(memory);
}

static guint64 field_address(GVariant *dictionary, const char *name)
{
    const char *text = field_text(dictionary, name);

    return text != NULL ? g_ascii_strtoull(text, NULL, 10) : 0;
}

static double text_width(Memory *memory, const char *text)
{
    PangoLayout *layout = gtk_widget_create_pango_layout(memory->area, text);
    int width;

    pango_layout_get_pixel_size(layout, &width, NULL);
    g_object_unref(layout);
    return width;
}

/* The cell a pointer leads to: the one that starts there, or the one that
 * has that byte inside. NULL when it is not in the diagram. */
static Cell *cell_at(Memory *memory, guint64 address)
{
    Cell *inside = NULL;

    for (guint i = 0; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);

        if (cell->at == address) {
            return cell;
        }
        if (address > cell->at && address < cell->at + cell->size) {
            inside = cell;
        }
    }
    return inside;
}

static void add_caption(Memory *memory, double x, double y, char *text, gboolean strong)
{
    Caption caption = { x, y, text, strong };

    g_array_append_val(memory->captions, caption);
}

/* Adds one variable or block at (x, y); gives back the y below it. */
static double add_box(Memory *memory, GVariant *box, double x, double y, gboolean on_heap)
{
    const char *name = field_text(box, "name"), *type = field_text(box, "type");
    GVariant *cells = field_list(box, "cells");
    gsize count = g_variant_n_children(cells);
    gboolean freed = field_true(box, "freed"), one = count == 1 && !on_heap;

    if (!one) {
        /* A block nothing with a type points to is only known by its size. */
        gboolean only_size = g_ascii_isdigit(type[0]);
        char *text = freed ? g_strdup_printf(T("%s bytes, given back with free"), type)
                   : only_size ? g_strdup_printf(T("%s bytes"), type)
                   : on_heap ? g_strdup(type) : g_strdup_printf("%s  %s", name, type);

        add_caption(memory, x, y, text, FALSE);
        y += ROW - 4;
    }
    for (gsize i = 0; i < count; i++) {
        GVariant *item = list_item(cells, i);
        const char *label = field_text(item, "label");
        Cell cell = {
            .block_x = x, .label_x = x + (one ? 0 : PAD), .y = y,
            .label = g_strdup(one && label[0] == '\0' ? name : label), .value = g_strdup(field_text(item, "value")),
            .at = field_address(item, "at"), .size = (guint64)field_number(item, "size"), .to = field_address(item, "to"),
            .on_heap = on_heap, .freed = freed,
        };

        g_array_append_val(memory->cells, cell);
        g_variant_unref(item);
        y += ROW;
    }
    if (field_true(box, "more")) {
        add_caption(memory, x + PAD, y, g_strdup("..."), FALSE);
        y += ROW;
    }
    g_variant_unref(cells);
    return y + GAP;
}

/* Gives every value of one column the same box, wide enough for the widest.
 * Returns the column's right edge. */
static double align_column(Memory *memory, guint first)
{
    double value_x = 0, width = 44, right = 0;

    for (guint i = first; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);

        value_x = MAX(value_x, cell->label_x + text_width(memory, cell->label) + 10);
        width = MAX(width, text_width(memory, cell->value) + 20);
    }
    for (guint i = first; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);

        cell->x = value_x;
        cell->width = width;
        right = value_x + width;
    }
    return right;
}

/* The diagram in words, for a screen reader. */
static void describe(Memory *memory)
{
    GString *text = g_string_new(NULL);

    for (guint i = 0; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);
        Cell *target = cell->to != 0 ? cell_at(memory, cell->to) : NULL;

        g_string_append_printf(text, "%s%s ", cell->on_heap ? "malloc " : "", cell->label);
        if (target != NULL) {
            g_string_append_printf(text, "-> %s%s %s", target->on_heap ? "malloc " : "", target->label, target->value);
        } else {
            g_string_append(text, cell->freed ? T("given back") : cell->value[0] != '\0' ? cell->value : "?");
        }
        g_string_append(text, "; ");
    }
    gtk_accessible_update_property(GTK_ACCESSIBLE(memory->area), GTK_ACCESSIBLE_PROPERTY_LABEL, text->str, -1);
    g_string_free(text, TRUE);
}

static void lay_out(Memory *memory, GVariant *step)
{
    GVariant *frames = field_list(step, "frames"), *heap = field_list(step, "heap");
    double x = 16, y = 12, right, bottom;

    g_array_set_size(memory->cells, 0);
    g_array_set_size(memory->captions, 0);
    for (gsize i = 0; i < g_variant_n_children(frames); i++) {
        GVariant *frame = list_item(frames, i);
        GVariant *boxes = field_list(frame, "boxes");
        const char *name = field_text(frame, "name");

        add_caption(memory, x, y, g_strdup(name[0] != '\0' ? name : T("outside functions")), TRUE);
        right = text_width(memory, name);
        y += ROW;
        for (gsize j = 0; j < g_variant_n_children(boxes); j++) {
            GVariant *box = list_item(boxes, j);

            y = add_box(memory, box, x, y, FALSE);
            g_variant_unref(box);
        }
        y += GAP;
        g_variant_unref(boxes);
        g_variant_unref(frame);
    }
    right = MAX(align_column(memory, 0), 160);
    for (guint i = 0; i < memory->captions->len; i++) {
        Caption *caption = &g_array_index(memory->captions, Caption, i);

        right = MAX(right, caption->x + text_width(memory, caption->text));
    }
    bottom = y;

    if (g_variant_n_children(heap) > 0) {
        guint first = memory->cells->len;

        x = right + COLUMN_GAP;
        y = 12;
        add_caption(memory, x, y, g_strdup(T("from malloc")), TRUE);
        y += ROW;
        for (gsize i = 0; i < g_variant_n_children(heap); i++) {
            GVariant *box = list_item(heap, i);

            y = add_box(memory, box, x, y, TRUE);
            g_variant_unref(box);
        }
        right = MAX(align_column(memory, first), x + 220);
        bottom = MAX(bottom, y);
    }
    g_variant_unref(frames);
    g_variant_unref(heap);
    /* Arrows between two cells of one column go around its right side. */
    gtk_drawing_area_set_content_width(GTK_DRAWING_AREA(memory->area), (int)right + 70);
    gtk_drawing_area_set_content_height(GTK_DRAWING_AREA(memory->area), (int)bottom + 12);
}

static GArray *new_cells(void)
{
    GArray *cells = g_array_new(FALSE, FALSE, sizeof(Cell));

    g_array_set_clear_func(cells, cell_clear);
    return cells;
}

/* Marks what is not as it was in the step before: that is what the last line
 * did. Wherever the student came from, so that step is laid out first. */
static void lay_out_marked(Memory *memory, GVariant *step)
{
    if (memory->step > 0) {
        GVariant *last = list_item(memory->steps, (gsize)memory->step - 1);

        lay_out(memory, last);
        g_variant_unref(last);
        GArray *before = memory->cells;
        memory->cells = new_cells();
        lay_out(memory, step);
        for (guint i = 0; i < memory->cells->len; i++) {
            Cell *cell = &g_array_index(memory->cells, Cell, i);

            for (guint j = 0; j < before->len; j++) {
                Cell *old = &g_array_index(before, Cell, j);

                if (old->at == cell->at && strcmp(old->label, cell->label) == 0) {
                    cell->changed = old->to != cell->to || strcmp(old->value, cell->value) != 0;
                }
            }
        }
        g_array_unref(before);
    } else {
        lay_out(memory, step);
    }
    describe(memory);
    gtk_widget_queue_draw(memory->area);
}

static void draw_text(cairo_t *cairo, PangoLayout *layout, double x, double y, const char *text, gboolean strong)
{
    PangoAttrList *attributes = pango_attr_list_new();
    int height;

    if (strong) {
        pango_attr_list_insert(attributes, pango_attr_weight_new(PANGO_WEIGHT_BOLD));
    }
    pango_layout_set_attributes(layout, attributes);
    pango_attr_list_unref(attributes);
    pango_layout_set_text(layout, text, -1);
    pango_layout_get_pixel_size(layout, NULL, &height);
    cairo_move_to(cairo, x, y + (ROW - 4 - height) / 2.0);
    pango_cairo_show_layout(cairo, layout);
}

static void rounded(cairo_t *cairo, double x, double y, double width, double height, double radius)
{
    cairo_new_sub_path(cairo);
    cairo_arc(cairo, x + width - radius, y + radius, radius, -G_PI / 2, 0);
    cairo_arc(cairo, x + width - radius, y + height - radius, radius, 0, G_PI / 2);
    cairo_arc(cairo, x + radius, y + height - radius, radius, G_PI / 2, G_PI);
    cairo_arc(cairo, x + radius, y + radius, radius, G_PI, 1.5 * G_PI);
    cairo_close_path(cairo);
}

static void draw_arrow(cairo_t *cairo, const Cell *from, const Cell *to)
{
    double x1 = from->x + from->width - 10, y1 = from->y + (ROW - 4) / 2.0;
    double y2 = to->y + (ROW - 4) / 2.0;
    gboolean same = from->on_heap == to->on_heap, to_right = to->on_heap && !same;
    double x2 = to_right ? to->block_x - 4 : to->x + to->width + 2;
    /* Which way the arrow's head points. */
    double direction = to_right ? 1 : -1;

    cairo_arc(cairo, x1, y1, 3, 0, 2 * G_PI);
    cairo_fill(cairo);
    cairo_move_to(cairo, x1, y1);
    if (same) {
        double out = MAX(x1, x2) + 24 + MIN(fabs(y2 - y1) / 6, 30);
        cairo_curve_to(cairo, out, y1, out, y2, x2, y2);
    } else {
        double half = (x2 - x1) / 2;
        cairo_curve_to(cairo, x1 + half, y1, x2 - half, y2, x2, y2);
    }
    cairo_stroke(cairo);
    cairo_move_to(cairo, x2, y2);
    cairo_line_to(cairo, x2 - direction * 7, y2 - 4);
    cairo_line_to(cairo, x2 - direction * 7, y2 + 4);
    cairo_close_path(cairo);
    cairo_fill(cairo);
}

static void draw(GtkDrawingArea *area, cairo_t *cairo, int width, int height, gpointer data)
{
    Memory *memory = data;
    App *app = memory->app;
    PangoLayout *layout = gtk_widget_create_pango_layout(GTK_WIDGET(area), NULL);
    static const double DASHES[] = { 4, 3 };

    (void)width;
    (void)height;
    cairo_set_line_width(cairo, 1);
    for (guint i = 0; i < memory->captions->len; i++) {
        Caption *caption = &g_array_index(memory->captions, Caption, i);

        gdk_cairo_set_source_rgba(cairo, caption->strong ? &app->text : &app->dim);
        draw_text(cairo, layout, caption->x, caption->y, caption->text, caption->strong);
    }
    for (guint i = 0; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);

        gdk_cairo_set_source_rgba(cairo, &app->text);
        draw_text(cairo, layout, cell->label_x, cell->y, cell->label, FALSE);
        rounded(cairo, cell->x + 0.5, cell->y + 0.5, cell->width, ROW - 4, 4);
        gdk_cairo_set_source_rgba(cairo, &app->block);
        cairo_fill_preserve(cairo);
        if (cell->changed && !cell->freed) {
            GdkRGBA light = app->accent;

            light.alpha = 0.2f;
            gdk_cairo_set_source_rgba(cairo, &light);
            cairo_fill_preserve(cairo);
            cairo_set_line_width(cairo, 2);
        }
        gdk_cairo_set_source_rgba(cairo, cell->freed ? &app->bad : cell->changed ? &app->accent : &app->dim);
        cairo_set_dash(cairo, DASHES, cell->freed ? 2 : 0, 0);
        cairo_stroke(cairo);
        cairo_set_dash(cairo, NULL, 0, 0);
        cairo_set_line_width(cairo, 1);

        Cell *target = cell->to != 0 ? cell_at(memory, cell->to) : NULL;
        gboolean lost = cell->to != 0 && target == NULL && cell->value[0] == '\0';
        gdk_cairo_set_source_rgba(cairo, &app->text);
        if (target == NULL) {
            draw_text(cairo, layout, cell->x + 10, cell->y, lost ? "?" : cell->value, FALSE);
        }
    }
    cairo_set_line_width(cairo, 1.6);
    for (guint i = 0; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);
        Cell *target = cell->to != 0 ? cell_at(memory, cell->to) : NULL;

        if (target != NULL) {
            gdk_cairo_set_source_rgba(cairo, target->freed ? &app->bad : &app->accent);
            draw_arrow(cairo, cell, target);
        }
    }
    g_object_unref(layout);
}

static void show_step(Memory *memory, int number)
{
    int count = (int)g_variant_n_children(memory->steps);
    char *text;

    memory->step = CLAMP(number, 0, count - 1);
    GVariant *step = list_item(memory->steps, (gsize)memory->step);
    int line = field_number(step, "line");
    const char *signal = field_text(step, "signal");
    const char *output = field_text(step, "output");

    editor_mark_line(memory->editor, line);
    lay_out_marked(memory, step);
    if (signal != NULL) {
        text = g_strdup_printf(T("Line %d stopped the program: %s"), line, signal);
    } else if (memory->step == count - 1) {
        text = g_strdup(T("This is as far as the diagram goes."));
    } else {
        char *code = g_strstrip(g_strdup(memory->lines[line - 1]));
        text = g_strdup_printf(T("Next is line %d: %s"), line, code);
        g_free(code);
    }
    gtk_label_set_text(GTK_LABEL(memory->say), text);
    g_free(text);
    gtk_label_set_text(GTK_LABEL(memory->output), output[0] != '\0' ? output : " ");
    gtk_widget_set_sensitive(memory->back, memory->step > 0);
    gtk_widget_set_sensitive(memory->next, memory->step < count - 1);
    if ((int)gtk_range_get_value(GTK_RANGE(memory->scale)) != memory->step + 1) {
        gtk_range_set_value(GTK_RANGE(memory->scale), memory->step + 1);
    }
    g_variant_unref(step);
}

static void step_back(GtkButton *widget, gpointer data)
{
    Memory *memory = data;

    (void)widget;
    show_step(memory, memory->step - 1);
}

static void step_next(GtkButton *widget, gpointer data)
{
    Memory *memory = data;

    (void)widget;
    show_step(memory, memory->step + 1);
}

static void scale_moved(GtkRange *range, gpointer data)
{
    Memory *memory = data;
    int wanted = (int)gtk_range_get_value(range) - 1;

    if (wanted != memory->step) {
        show_step(memory, wanted);
    }
}

void memory_close(App *app)
{
    gtk_stack_set_visible_child_name(GTK_STACK(app->views), "page");
    app_arrange(app);
}

gboolean memory_is_open(App *app)
{
    return g_strcmp0(gtk_stack_get_visible_child_name(GTK_STACK(app->views)), "memory") == 0;
}

void memory_step(App *app, int step)
{
    Memory *memory = g_object_get_data(G_OBJECT(gtk_stack_get_visible_child(GTK_STACK(app->views))), "memory");

    show_step(memory, memory->step + step);
}

static void leave_clicked(GtkButton *widget, gpointer data)
{
    (void)widget;
    memory_close(data);
}

static GtkWidget *in_scroller(GtkWidget *child)
{
    GtkWidget *scroller = gtk_scrolled_window_new();

    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(scroller), child);
    return scroller;
}

static void show_memory(App *app, GVariant *answer, GVariant *steps)
{
    Memory *memory = g_new0(Memory, 1);
    GtkWidget *page = gtk_box_new(GTK_ORIENTATION_VERTICAL, 10);
    GtkWidget *split = gtk_paned_new(GTK_ORIENTATION_HORIZONTAL);
    GtkWidget *left = gtk_box_new(GTK_ORIENTATION_VERTICAL, 6);
    GtkWidget *controls = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    int count = (int)g_variant_n_children(steps);
    GtkTextBuffer *buffer;

    memory->app = app;
    memory->steps = g_variant_ref(steps);
    memory->lines = g_strsplit(field_text(answer, "code"), "\n", -1);
    memory->cells = new_cells();
    memory->captions = g_array_new(FALSE, FALSE, sizeof(Caption));
    g_array_set_clear_func(memory->captions, caption_clear);
    g_object_set_data_full(G_OBJECT(page), "memory", memory, memory_free);
    gtk_widget_add_css_class(page, "memory");

    GtkWidget *top = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 12);
    GtkWidget *leave = gtk_button_new(), *inside = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 4);
    gtk_box_append(GTK_BOX(inside), gtk_image_new_from_icon_name("pan-start-symbolic"));
    gtk_box_append(GTK_BOX(inside), gtk_label_new(T("Back to the lesson")));
    gtk_button_set_child(GTK_BUTTON(leave), inside);
    gtk_widget_add_css_class(leave, "flat");
    gtk_widget_set_tooltip_text(leave, "Alt+Up");
    g_signal_connect(leave, "clicked", G_CALLBACK(leave_clicked), app);
    memory->say = gtk_label_new(NULL);
    gtk_label_set_xalign(GTK_LABEL(memory->say), 0);
    gtk_label_set_ellipsize(GTK_LABEL(memory->say), PANGO_ELLIPSIZE_END);
    gtk_widget_add_css_class(memory->say, "question");
    gtk_widget_set_hexpand(memory->say, TRUE);
    gtk_box_append(GTK_BOX(top), leave);
    gtk_box_append(GTK_BOX(top), memory->say);
    gtk_box_append(GTK_BOX(page), top);

    memory->editor = editor_new(app, app->course, FALSE, &buffer);
    gtk_widget_add_css_class(memory->editor, "card");
    gtk_text_buffer_set_text(buffer, field_text(answer, "code"), -1);
    gtk_widget_set_vexpand(memory->editor, TRUE);
    gtk_box_append(GTK_BOX(left), memory->editor);
    GtkWidget *title = gtk_label_new(T("Output so far"));
    gtk_label_set_xalign(GTK_LABEL(title), 0);
    gtk_widget_add_css_class(title, "small");
    gtk_box_append(GTK_BOX(left), title);
    memory->output = gtk_label_new(" ");
    gtk_label_set_xalign(GTK_LABEL(memory->output), 0);
    gtk_label_set_yalign(GTK_LABEL(memory->output), 0);
    gtk_label_set_selectable(GTK_LABEL(memory->output), TRUE);
    gtk_widget_add_css_class(memory->output, "code");
    GtkWidget *output = in_scroller(memory->output);
    gtk_widget_add_css_class(output, "output");
    gtk_widget_set_size_request(output, -1, 88);
    gtk_box_append(GTK_BOX(left), output);
    gtk_widget_set_size_request(left, 300, -1);

    memory->area = gtk_drawing_area_new();
    gtk_widget_add_css_class(memory->area, "code");
    gtk_drawing_area_set_draw_func(GTK_DRAWING_AREA(memory->area), draw, memory, NULL);
    GtkWidget *diagram = in_scroller(memory->area);
    gtk_widget_add_css_class(diagram, "diagram");
    gtk_widget_set_size_request(diagram, 300, -1);

    gtk_paned_set_start_child(GTK_PANED(split), left);
    gtk_paned_set_end_child(GTK_PANED(split), diagram);
    gtk_paned_set_shrink_start_child(GTK_PANED(split), FALSE);
    gtk_paned_set_shrink_end_child(GTK_PANED(split), FALSE);
    gtk_widget_set_vexpand(split, TRUE);
    gtk_box_append(GTK_BOX(page), split);

    memory->back = gtk_button_new_with_label(T("Back"));
    memory->next = gtk_button_new_with_label(T("Next line"));
    gtk_widget_add_css_class(memory->next, "main");
    gtk_widget_set_tooltip_text(memory->back, "Alt+Left");
    gtk_widget_set_tooltip_text(memory->next, "Alt+Right");
    g_signal_connect(memory->back, "clicked", G_CALLBACK(step_back), memory);
    g_signal_connect(memory->next, "clicked", G_CALLBACK(step_next), memory);
    memory->scale = gtk_scale_new_with_range(GTK_ORIENTATION_HORIZONTAL, 1, MAX(count, 2), 1);
    gtk_scale_set_draw_value(GTK_SCALE(memory->scale), TRUE);
    gtk_scale_set_value_pos(GTK_SCALE(memory->scale), GTK_POS_RIGHT);
    gtk_widget_set_hexpand(memory->scale, TRUE);
    gtk_accessible_update_property(GTK_ACCESSIBLE(memory->scale), GTK_ACCESSIBLE_PROPERTY_LABEL, T("Step"), -1);
    g_signal_connect(memory->scale, "value-changed", G_CALLBACK(scale_moved), memory);
    gtk_widget_set_valign(memory->back, GTK_ALIGN_CENTER);
    gtk_widget_set_valign(memory->next, GTK_ALIGN_CENTER);
    gtk_box_append(GTK_BOX(controls), memory->back);
    gtk_box_append(GTK_BOX(controls), memory->next);
    gtk_box_append(GTK_BOX(controls), memory->scale);
    gtk_box_append(GTK_BOX(page), controls);

    GtkWidget *old = gtk_stack_get_child_by_name(GTK_STACK(app->views), "memory");
    if (old != NULL) {
        gtk_stack_remove(GTK_STACK(app->views), old);
    }
    gtk_stack_add_named(GTK_STACK(app->views), page, "memory");
    gtk_stack_set_visible_child_name(GTK_STACK(app->views), "memory");
    app_arrange(app);
    gtk_paned_set_position(GTK_PANED(split), 500);
    show_step(memory, 0);
    gtk_widget_grab_focus(memory->next);
}

/* The page that asked. `content` is emptied for every page, so its first
 * child tells them apart. */
typedef struct {
    App *app;
    GtkWidget *page;
} Trace;

static void trace_free(gpointer pointer)
{
    Trace *trace = pointer;

    g_object_unref(trace->page);
    g_free(trace);
}

static void got_trace(GVariant *answer, gpointer data)
{
    Trace *trace = data;
    App *app = trace->app;

    if (gtk_widget_get_first_child(app->content) != trace->page) {
        return;     /* the student went on to another page */
    }
    GVariant *steps = field_list(answer, "steps");

    if (g_variant_n_children(steps) > 0) {
        show_memory(app, answer, steps);
    } else {
        const char *error = field_text(answer, "error"), *meaning = field_text(answer, "meaning");
        GtkWidget *dialog = gtk_message_dialog_new(app->window, GTK_DIALOG_MODAL | GTK_DIALOG_DESTROY_WITH_PARENT, GTK_MESSAGE_INFO, GTK_BUTTONS_CLOSE,
                                                   "%s", T("This program could not be followed"));

        gtk_message_dialog_format_secondary_text(GTK_MESSAGE_DIALOG(dialog), "%s\n\n%s", error != NULL ? error : "", meaning != NULL ? meaning : "");
        g_signal_connect(dialog, "response", G_CALLBACK(gtk_window_destroy), NULL);
        gtk_window_present(GTK_WINDOW(dialog));
    }
    g_variant_unref(steps);
}

void memory_open(App *app, int screen, int index)
{
    char number[16], screen_text[16], index_text[16];

    lesson_save(app);
    g_snprintf(number, sizeof number, "%d", app->number);
    g_snprintf(screen_text, sizeof screen_text, "%d", screen);
    g_snprintf(index_text, sizeof index_text, "%d", index);
    Trace *trace = g_new(Trace, 1);
    *trace = (Trace){ app, g_object_ref(gtk_widget_get_first_child(app->content)) };
    engine_ask(app->engine, got_trace, trace, trace_free, "trace", app->course, number, screen_text, index_text, NULL);
}
