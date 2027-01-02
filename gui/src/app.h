/*
 * The GUI: a second front end on the lesson engine. The engine (learn/gui.js)
 * runs beside it and does everything about lessons, running code, checking
 * and progress; this program shows the answers.
 *
 *   main.c       window, sidebar, settings
 *   engine.c     talks to learn/gui.js
 *   lesson.c     the main menu, a lesson's screens, quizzes and exercises,
 *                the pages of Libraries and Remember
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
    char *accent;       /* "course", "system" or a colour such as #2a7f62 */
    char *font;         /* "" for the program's own, "system" for the system's */
    char *code_font;    /* the same */
    int text_size;      /* points */
} Settings;

enum { MIN_TEXT = 8, MAX_TEXT = 28 };

/* The parts of the program. HOME is the main menu. */
enum Part { HOME, LESSONS, LIBRARIES, REMEMBER, PARTS };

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

    GtkWidget *rail, *marker;                   /* the courses, and the light at the open one */
    GVariant *courses;      /* the engine's answer to "courses": everything there is */
    enum Part part;
    enum Part rail_part;    /* whose courses are on the rail */
    GtkWidget *switches[PARTS];                 /* in the header bar; HOME has none */
    int rail_place;         /* of the open course, or -1 */
    GtkWidget *toggle, *text_size;              /* in the header bar */
    GtkWidget *sidebar, *side_title, *side_find, *side_list, *side_progress, *side_count, *side_remember;
    gboolean sidebar_on[PARTS];     /* in a lesson, by the student; a course's page always has it */
    GVariant *hits;         /* the pages of a manual that the search found, or NULL */
    GtkWidget *split;       /* a GtkPaned: the text, and the program next to it */
    double share[PARTS];    /* of it that the text has; the student can drag it */
    int split_size, split_most;     /* its size, and how far it could go, when that was last applied */
    GtkWidget *scroller, *content, *footer, *back, *next, *steps, *where;
    GtkWidget *work;        /* next to the text: what is here belongs to one screen */
    GtkWidget *code, *memory_place, *result, *so_far;   /* in `work`, or NULL */
    struct Memory *memory;  /* the one in memory_place, or NULL */
    GtkWidget *quiz;        /* the choices on screen, or NULL */

    /* What is open, or NULL: a course ("c"), a manual ("lib-c") or
     * a course in Remember ("mem-c"). All three have lessons. */
    char *course;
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
void app_open_part(App *app, enum Part part);           /* its list of courses, or the main menu */
const char *course_inside(const char *id);              /* "c" in "c", "lib-c" and "mem-c" */
void app_refresh_sidebar(App *app);
void app_mark_lesson(App *app);         /* selects the open lesson in the sidebar */
void app_arrange(App *app);             /* what the header bar and the sidebar show now */
const char *course_short(const char *id);       /* such as "py"; also its CSS class, k-python */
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
gboolean lesson_answer(App *app, int choice);   /* to the question on screen, from 1 */
void lesson_close(App *app);

/* editor.c */
GtkWidget *editor_new(App *app, const char *course, gboolean editable, GtkTextBuffer **buffer);
void editor_mark_line(GtkWidget *view, int line);       /* from 1; 0 for none */

/* highlight.c */
enum Kind { KIND_COMMENT, KIND_STRING, KIND_NUMBER, KIND_KEYWORD, KIND_TYPE, KIND_CALL, KIND_COUNT };
typedef void (*Span)(int start, int end, enum Kind kind, gpointer data);    /* in bytes */
void highlight(const char *text, const char *course, Span span, gpointer data);
const char *highlight_colour(enum Kind kind, gboolean dark);

/* memory.c */
void memory_open(App *app, int screen, int index, gboolean asked);      /* asked: by the student, who is told if it fails */
void memory_close(App *app);
gboolean memory_step(App *app, int step);       /* FALSE if there is none to step */

/* strings.c */
const char *T(const char *text);
void strings_use_portuguese(gboolean yes);

#endif
