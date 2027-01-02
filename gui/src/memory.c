/* The memory diagram, under its program: a C program followed line by line.
 * The engine sends what gdb saw before each line (c/memory.py); this draws
 * one step of it. Until the student steps, that is the last one.
 * Variables are on the left, one group for each function that is running,
 * and blocks from malloc are on the right. Arrows are pointers. */

#include "app.h"

#include <math.h>
#include <string.h>

enum { GAP = 6, PAD = 12, ROW = 32, BOX = 26, COLUMN_GAP = 90 };
enum { MOVE_MS = 260 };         /* how long a change takes to arrive */

typedef struct {
    double x, y, width;             /* of the value's box */
    double label_x, block_x;
    char *label, *type, *value;     /* type: only beside a variable of one value */
    guint64 at, size, to;
    gboolean on_heap, freed;
    gboolean changed;               /* by the line that just ran */
} Cell;

typedef struct {
    double x, y;
    char *text;
    gboolean strong;
} Caption;

typedef struct Memory {
    App *app;
    GVariant *steps;
    char **lines;                   /* the program's text, by line */
    int step;                       /* -1 before the first one */
    GArray *cells, *captions;
    GtkWidget *editor, *area, *scale, *say, *back, *next;
    gint64 began;                   /* when this step came on screen */
    double arrived;                 /* from 0 to 1 */
    guint moving;
} Memory;

static void cell_clear(gpointer pointer)
{
    Cell *cell = pointer;

    g_free(cell->label);
    g_free(cell->type);
    g_free(cell->value);
}

static void caption_clear(gpointer pointer)
{
    g_free(((Caption *)pointer)->text);
}

static void memory_free(gpointer pointer)
{
    Memory *memory = pointer;

    if (memory->app->memory == memory) {
        memory->app->memory = NULL;
    }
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
        y += BOX;
    }
    for (gsize i = 0; i < count; i++) {
        GVariant *item = list_item(cells, i);
        const char *label = field_text(item, "label");
        Cell cell = {
            .block_x = x, .label_x = x + (one ? 0 : PAD), .y = y,
            .label = g_strdup(one && label[0] == '\0' ? name : label), .type = g_strdup(one ? type : ""), .value = g_strdup(field_text(item, "value")),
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

static double label_width(Memory *memory, const Cell *cell)
{
    return text_width(memory, cell->label) + (cell->type[0] != '\0' ? 8 + text_width(memory, cell->type) : 0);
}

/* Gives every value of one column the same box, wide enough for the widest.
 * Returns the column's right edge. */
static double align_column(Memory *memory, guint first)
{
    double value_x = 0, width = 44, right = 0;

    for (guint i = first; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);

        value_x = MAX(value_x, cell->label_x + label_width(memory, cell) + 14);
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
    double x = 20, y = 8, right, bottom;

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
        y = 8;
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
    cairo_move_to(cairo, x, y + (BOX - height) / 2.0);
    pango_cairo_show_layout(cairo, layout);
}

/* Strokes the first part of the current path, and gives back where it ends. */
static void stroke_part(cairo_t *cairo, double part, double *x, double *y)
{
    cairo_path_t *path = cairo_copy_path_flat(cairo);
    double whole = 0, last_x = 0, last_y = 0;

    for (int pass = 0; pass < 2; pass++) {
        double left = whole * part;

        cairo_new_path(cairo);
        for (int i = 0; i < path->num_data; i += path->data[i].header.length) {
            double to_x = path->data[i + 1].point.x, to_y = path->data[i + 1].point.y;

            if (path->data[i].header.type == CAIRO_PATH_MOVE_TO) {
                cairo_move_to(cairo, to_x, to_y);
            } else {
                double length = hypot(to_x - last_x, to_y - last_y);

                if (pass == 0) {
                    whole += length;
                } else {
                    double share = length > 0 ? CLAMP(left / length, 0, 1) : 0;

                    to_x = last_x + (to_x - last_x) * share;
                    to_y = last_y + (to_y - last_y) * share;
                    left -= length;
                    cairo_line_to(cairo, to_x, to_y);
                }
            }
            last_x = to_x;
            last_y = to_y;
        }
    }
    cairo_path_destroy(path);
    cairo_stroke(cairo);
    *x = last_x;
    *y = last_y;
}

/* `part` of the arrow: a pointer that just changed grows towards its target. */
static void draw_arrow(cairo_t *cairo, const Cell *from, const Cell *to, double part)
{
    double x1 = from->x + from->width - 10, y1 = from->y + BOX / 2.0;
    double y2 = to->y + BOX / 2.0;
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
    stroke_part(cairo, part, &x2, &y2);
    if (part < 1) {
        return;
    }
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

    cairo_rectangle(cairo, 0, 0, width, height);
    cairo_clip(cairo);
    cairo_set_line_width(cairo, 1);
    for (guint i = 0; i < memory->captions->len; i++) {
        Caption *caption = &g_array_index(memory->captions, Caption, i);

        gdk_cairo_set_source_rgba(cairo, caption->strong ? &app->text : &app->dim);
        draw_text(cairo, layout, caption->x, caption->y, caption->text, caption->strong);
    }
    for (guint i = 0; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);

        gdk_cairo_set_source_rgba(cairo, &app->text);
        draw_text(cairo, layout, cell->label_x, cell->y, cell->label, TRUE);
        if (cell->type[0] != '\0') {
            gdk_cairo_set_source_rgba(cairo, &app->dim);
            draw_text(cairo, layout, cell->label_x + label_width(memory, cell) - text_width(memory, cell->type), cell->y, cell->type, FALSE);
        }
        cairo_rectangle(cairo, floor(cell->x) + 0.5, floor(cell->y) + 0.5, floor(cell->width), BOX);
        gdk_cairo_set_source_rgba(cairo, &app->block);
        cairo_fill_preserve(cairo);
        if (cell->changed && !cell->freed) {
            GdkRGBA light = app->accent;

            light.alpha = (float)(0.4 - 0.25 * memory->arrived);
            gdk_cairo_set_source_rgba(cairo, &light);
            cairo_fill_preserve(cairo);
        }
        gdk_cairo_set_source_rgba(cairo, cell->freed ? &app->bad : cell->changed ? &app->accent : &app->line);
        cairo_set_dash(cairo, DASHES, cell->freed ? 2 : 0, 0);
        cairo_stroke(cairo);
        cairo_set_dash(cairo, NULL, 0, 0);

        Cell *target = cell->to != 0 ? cell_at(memory, cell->to) : NULL;
        gboolean lost = cell->to != 0 && target == NULL && cell->value[0] == '\0';
        /* A new value drops into its box. */
        double above = cell->changed ? 1 - memory->arrived : 0;
        GdkRGBA ink = lost ? app->dim : app->text;
        ink.alpha = (float)(1 - above);
        gdk_cairo_set_source_rgba(cairo, &ink);
        if (target == NULL) {
            draw_text(cairo, layout, cell->x + 10, cell->y - 10 * above, lost ? "?" : cell->value, FALSE);
        }
    }
    cairo_set_line_width(cairo, 1.6);
    for (guint i = 0; i < memory->cells->len; i++) {
        Cell *cell = &g_array_index(memory->cells, Cell, i);
        Cell *target = cell->to != 0 ? cell_at(memory, cell->to) : NULL;

        if (target != NULL) {
            gdk_cairo_set_source_rgba(cairo, target->freed ? &app->bad : &app->accent);
            draw_arrow(cairo, cell, target, cell->changed ? memory->arrived : 1);
        }
    }
    g_object_unref(layout);
}

static gboolean move(GtkWidget *area, GdkFrameClock *clock, gpointer data)
{
    Memory *memory = data;
    double part = (double)(gdk_frame_clock_get_frame_time(clock) - memory->began) / (MOVE_MS * 1000);

    part = CLAMP(part, 0, 1);
    memory->arrived = 1 - pow(1 - part, 3);
    gtk_widget_queue_draw(area);
    if (part < 1) {
        return G_SOURCE_CONTINUE;
    }
    memory->moving = 0;
    return G_SOURCE_REMOVE;
}

/* While stepping, the output is what the program has written so far. Before,
 * and at the end, it is the whole result with what the course says of it. */
static void show_output(Memory *memory, const char *so_far)
{
    App *app = memory->app;

    gtk_widget_set_visible(app->result, so_far == NULL);
    gtk_widget_set_visible(app->so_far, so_far != NULL);
    if (so_far != NULL) {
        gtk_label_set_text(GTK_LABEL(gtk_widget_get_last_child(app->so_far)), so_far);
    }
}

/* -1 is the program as it ends, before any stepping. */
static void show_step(Memory *memory, int number)
{
    int count = (int)g_variant_n_children(memory->steps);
    gboolean moves;
    char *text;

    memory->step = CLAMP(number, -1, count - 1);
    GVariant *step = list_item(memory->steps, (gsize)(memory->step < 0 ? count - 1 : memory->step));
    int line = field_number(step, "line");
    const char *signal = field_text(step, "signal");
    const char *output = field_text(step, "output");

    if (memory->step >= 0) {
        editor_mark_line(memory->editor, line);
    }
    lay_out_marked(memory, step);
    g_object_get(gtk_widget_get_settings(memory->area), "gtk-enable-animations", &moves, NULL);
    memory->began = g_get_monotonic_time();
    memory->arrived = moves ? 0 : 1;
    if (moves && memory->moving == 0) {
        memory->moving = gtk_widget_add_tick_callback(memory->area, move, memory, NULL);
    }
    if (signal != NULL) {
        text = g_strdup_printf(T("Line %d stopped the program: %s"), line, signal);
    } else if (memory->step < 0) {
        text = g_strdup(T("As the program ends"));
    } else if (memory->step == count - 1) {
        text = g_strdup(T("This is as far as the diagram goes."));
    } else {
        char *code = g_strstrip(g_strdup(memory->lines[line - 1]));
        text = g_strdup_printf(T("Next is line %d: %s"), line, code);
        g_free(code);
    }
    gtk_label_set_text(GTK_LABEL(memory->say), text);
    g_free(text);
    show_output(memory, memory->step < 0 || memory->step == count - 1 ? NULL : output);
    gtk_widget_set_sensitive(memory->back, memory->step > 0);
    gtk_widget_set_sensitive(memory->next, memory->step < count - 1);
    if (memory->step >= 0 && (int)gtk_range_get_value(GTK_RANGE(memory->scale)) != memory->step + 1) {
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

gboolean memory_step(App *app, int step)
{
    Memory *memory = app->memory;

    if (memory == NULL) {
        return FALSE;
    }
    if (memory->step + step >= 0) {
        show_step(memory, memory->step + step);
    }
    return TRUE;
}

/* Takes the diagram away: another page comes, or the program was edited. */
void memory_close(App *app)
{
    Memory *memory = app->memory;

    if (memory != NULL) {
        editor_mark_line(memory->editor, 0);
        show_output(memory, NULL);
        gtk_widget_set_visible(app->memory_place, FALSE);
        gtk_box_remove(GTK_BOX(app->memory_place), gtk_widget_get_first_child(app->memory_place));   /* frees it */
    }
}

static void show_memory(App *app, GVariant *answer, GVariant *steps, gboolean asked)
{
    Memory *memory = g_new0(Memory, 1);
    GtkWidget *whole = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0), *head = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    GtkWidget *name = gtk_label_new(T("Memory")), *diagram = gtk_scrolled_window_new();
    int count = (int)g_variant_n_children(steps);

    memory_close(app);
    memory->app = app;
    memory->steps = g_variant_ref(steps);
    memory->lines = g_strsplit(field_text(answer, "code"), "\n", -1);
    memory->cells = new_cells();
    memory->captions = g_array_new(FALSE, FALSE, sizeof(Caption));
    memory->editor = app->code;
    g_array_set_clear_func(memory->captions, caption_clear);
    g_object_set_data_full(G_OBJECT(whole), "memory", memory, memory_free);
    gtk_widget_add_css_class(whole, "memory");

    gtk_widget_add_css_class(name, "name");
    memory->say = gtk_label_new(NULL);
    gtk_label_set_xalign(GTK_LABEL(memory->say), 0);
    gtk_label_set_ellipsize(GTK_LABEL(memory->say), PANGO_ELLIPSIZE_END);
    gtk_widget_add_css_class(memory->say, "small");
    gtk_widget_set_hexpand(memory->say, TRUE);
    memory->back = gtk_button_new_with_label(T("Back"));
    memory->next = gtk_button_new_with_label(T("Next line"));
    gtk_widget_add_css_class(memory->back, "flat");
    gtk_widget_add_css_class(memory->next, "step");
    gtk_widget_set_tooltip_text(memory->back, "Shift+F10");
    gtk_widget_set_tooltip_text(memory->next, "F10");
    g_signal_connect(memory->back, "clicked", G_CALLBACK(step_back), memory);
    g_signal_connect(memory->next, "clicked", G_CALLBACK(step_next), memory);
    memory->scale = gtk_scale_new_with_range(GTK_ORIENTATION_HORIZONTAL, 1, MAX(count, 2), 1);
    gtk_widget_set_size_request(memory->scale, 72, -1);
    gtk_widget_set_valign(memory->scale, GTK_ALIGN_CENTER);
    gtk_accessible_update_property(GTK_ACCESSIBLE(memory->scale), GTK_ACCESSIBLE_PROPERTY_LABEL, T("Step"), -1);
    g_signal_connect(memory->scale, "value-changed", G_CALLBACK(scale_moved), memory);
    gtk_widget_add_css_class(head, "bar");
    gtk_widget_add_css_class(head, "head");
    gtk_box_append(GTK_BOX(head), name);
    gtk_box_append(GTK_BOX(head), memory->say);
    gtk_box_append(GTK_BOX(head), memory->scale);
    gtk_box_append(GTK_BOX(head), memory->back);
    gtk_box_append(GTK_BOX(head), memory->next);
    gtk_box_append(GTK_BOX(whole), head);

    memory->area = gtk_drawing_area_new();
    gtk_widget_add_css_class(memory->area, "code");
    gtk_drawing_area_set_draw_func(GTK_DRAWING_AREA(memory->area), draw, memory, NULL);
    gtk_scrolled_window_set_child(GTK_SCROLLED_WINDOW(diagram), memory->area);
    gtk_widget_add_css_class(diagram, "diagram");
    gtk_widget_set_vexpand(diagram, TRUE);
    gtk_box_append(GTK_BOX(whole), diagram);

    /* In the window first: text is only measured with its font in there. */
    gtk_box_append(GTK_BOX(app->memory_place), whole);
    gtk_widget_set_visible(app->memory_place, TRUE);
    app->memory = memory;
    /* Room for the tallest step, so that stepping moves nothing. */
    int tallest = 0;
    for (int i = 0; i < count; i++) {
        GVariant *step = list_item(steps, (gsize)i);

        lay_out(memory, step);
        tallest = MAX(tallest, gtk_drawing_area_get_content_height(GTK_DRAWING_AREA(memory->area)));
        g_variant_unref(step);
    }
    gtk_scrolled_window_set_min_content_height(GTK_SCROLLED_WINDOW(diagram), 64);
    gtk_widget_set_size_request(memory->area, -1, tallest);
    gtk_scrolled_window_set_propagate_natural_height(GTK_SCROLLED_WINDOW(diagram), TRUE);
    show_step(memory, asked ? 0 : -1);
    if (asked) {
        gtk_widget_grab_focus(memory->next);
    }
}

/* Only the page that asked gets the answer: `place` is out of the window when
 * the student went on to another. */
typedef struct {
    App *app;
    GtkWidget *place;
    gboolean asked;
} Trace;

static void trace_free(gpointer pointer)
{
    Trace *trace = pointer;

    g_object_unref(trace->place);
    g_free(trace);
}

static void got_trace(GVariant *answer, gpointer data)
{
    Trace *trace = data;
    App *app = trace->app;

    if (trace->place != app->memory_place) {
        return;
    }
    GVariant *steps = field_list(answer, "steps");

    if (g_variant_n_children(steps) > 0) {
        show_memory(app, answer, steps, trace->asked);
    } else if (trace->asked) {
        const char *error = field_text(answer, "error"), *meaning = field_text(answer, "meaning");
        GtkWidget *dialog = gtk_message_dialog_new(app->window, GTK_DIALOG_MODAL | GTK_DIALOG_DESTROY_WITH_PARENT, GTK_MESSAGE_INFO, GTK_BUTTONS_CLOSE,
                                                   "%s", T("This program could not be followed"));

        gtk_message_dialog_format_secondary_text(GTK_MESSAGE_DIALOG(dialog), "%s\n\n%s", error != NULL ? error : "", meaning != NULL ? meaning : "");
        g_signal_connect(dialog, "response", G_CALLBACK(gtk_window_destroy), NULL);
        gtk_window_present(GTK_WINDOW(dialog));
    }
    g_variant_unref(steps);
}

void memory_open(App *app, int screen, int index, gboolean asked)
{
    char number[16], screen_text[16], index_text[16];

    lesson_save(app);
    g_snprintf(number, sizeof number, "%d", app->number);
    g_snprintf(screen_text, sizeof screen_text, "%d", screen);
    g_snprintf(index_text, sizeof index_text, "%d", index);
    Trace *trace = g_new(Trace, 1);
    *trace = (Trace){ app, g_object_ref(app->memory_place), asked };
    engine_ask(app->engine, got_trace, trace, trace_free, "trace", app->course, number, screen_text, index_text, NULL);
}
