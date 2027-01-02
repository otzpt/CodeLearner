/*
 * The GUI: a second front end on the lesson engine. The engine (learn/gui.js)
 * runs beside it and does everything about lessons, running code, checking
 * and progress; this program shows the answers.
 *
 *   main.c       window, sidebar, settings
 *   engine.c     talks to learn/gui.js
 *   lesson.c     a lesson's screens, quizzes, exercises, and Remember
 *   editor.c     the small code editor
 *   highlight.c  colours for code
 *   memory.c     the memory diagram
 *   strings.c    the interface in Portuguese
 */
#ifndef APP_H
#define APP_H

#include <gtk/gtk.h>

typedef struct Engine Engine;

typedef struct {
    char *language;     /* "system", "en" or "pt-pt" */
    char *theme;        /* "system", "light" or "dark" */
    char *accent;       /* "system" or a colour such as #2a7f62 */
    char *font;         /* "" for the system's */
    char *code_font;    /* "" for the system's monospace font */
    int text_size;      /* points */
} Settings;

enum { MIN_TEXT = 8, MAX_TEXT = 28 };

typedef struct {
    GtkApplication *application;
    GtkWindow *window;
    char *root;             /* the folder that holds learn/ and the courses */
    gboolean debug;
    Settings settings;
    Engine *engine;

    GtkCssProvider *colours, *user_style;
    gboolean dark;
    GdkRGBA text, dim, page, block, line, accent, good, bad;

    GtkWidget *home, *toggle, *text_size;       /* in the header bar */
    GtkWidget *sidebar, *side_title, *side_list, *side_progress, *side_count, *side_remember;
    gboolean sidebar_off;   /* by the student, with the button or F9 */
    GtkWidget *views;       /* a GtkStack: "page" or "memory" */
    GtkWidget *scroller, *content, *footer, *back, *next, *steps, *where;

    char *course;           /* id of the open course, or NULL */
    GVariant *course_data, *lesson;
    int number, screen;     /* the open lesson, from 1, and its screen, from 0 */
    struct Exercise *exercise;      /* the one on screen, or NULL */
    GQueue *runs;           /* examples waiting to run */
    gboolean running;
    gboolean asking;        /* which text to keep: nothing is saved meanwhile */
    gboolean closing;       /* the window is hidden and waits for its last save */
    gboolean engine_stopped;
} App;

/* main.c */
void app_open_course(App *app, const char *id);
void app_refresh_sidebar(App *app);
void app_mark_lesson(App *app);         /* selects the open lesson in the sidebar */
void app_arrange(App *app);             /* what the header bar and the sidebar show now */
GtkWidget *progress_bar(int done, int total);
void app_failed(App *app, const char *what);

/* engine.c. `reply` gets a dictionary, or is never called if the engine stops
 * first; `data` is given to `release` either way (NULL: nothing to release). */
typedef void (*EngineReply)(GVariant *answer, gpointer data);
Engine *engine_new(App *app);
void engine_ask(Engine *engine, EngineReply reply, gpointer data, GDestroyNotify release,
                const char *name, ...) G_GNUC_NULL_TERMINATED;
void engine_free(Engine *engine);

/* Reading answers: missing fields are NULL, 0 or an empty list. */
const char *field_text(GVariant *dictionary, const char *name);
int field_number(GVariant *dictionary, const char *name);
gboolean field_true(GVariant *dictionary, const char *name);
GVariant *field_list(GVariant *dictionary, const char *name);   /* unref it */
GVariant *list_item(GVariant *list, gsize i);                   /* unref it */
const char *list_text(GVariant *list, gsize i);

/* lesson.c */
void lesson_show_home(App *app, GVariant *answer);      /* to "courses" */
void lesson_show_course(App *app);
void lesson_open(App *app, int number);
void lesson_go(App *app, int step);
void lesson_redraw(App *app);
void lesson_save(App *app);
gboolean lesson_unsaved(App *app);
void lesson_scroll_to(App *app, GtkWidget *widget);     /* something new on the page */
void lesson_reload_file(App *app);
void lesson_check(App *app);
void lesson_remember(App *app);
void lesson_close(App *app);

/* editor.c */
GtkWidget *editor_new(App *app, const char *course, gboolean editable, GtkTextBuffer **buffer);
void editor_mark_line(GtkWidget *view, int line);

/* highlight.c */
enum Kind { KIND_COMMENT, KIND_STRING, KIND_NUMBER, KIND_KEYWORD, KIND_COUNT };
typedef void (*Span)(int start, int end, enum Kind kind, gpointer data);    /* in bytes */
void highlight(const char *text, const char *course, Span span, gpointer data);
const char *highlight_colour(enum Kind kind, gboolean dark);

/* memory.c */
void memory_open(App *app, int screen, int index);
void memory_close(App *app);            /* back to the page, if it is open */
gboolean memory_is_open(App *app);
void memory_step(App *app, int step);

/* strings.c */
const char *T(const char *text);
void strings_use_portuguese(gboolean yes);

#endif
