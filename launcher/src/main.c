/*
 * Universal launcher.
 *
 * Picks a language, runs its course as a separate program, and waits.
 * Nothing more. Each course already has its own [0] Quit that ends the
 * process; when that process ends, control returns here on its own -- "go
 * back" is just what a subprocess returning looks like. The launcher does
 * not need to know anything about what happens inside a course.
 *
 * The one other thing it does is [u] Check for updates: when asked, one
 * request to GitHub for the latest release, compared with the version this
 * binary was built as. It never downloads or installs anything and never
 * runs on its own.
 *
 * At a terminal that can show it, the menu is learn/screen.js, which has the
 * courses, Libraries and Remember on one full-screen page. The numbered menu
 * here is for everything else: Windows, no Node, a pipe, a screen reader.
 *
 * With an option (--c, --py, --lib, --gui; --help lists them) it opens
 * that entry directly and ends with it.
 *
 * Build:  make
 * Run:    ./launcher     (from inside this directory, so the relative
 *                          paths to ../c, ../cpp, ... resolve)
 */

/* popen() is POSIX, and -std=c11 hides it unless asked. */
#define _POSIX_C_SOURCE 200809L

#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifndef _WIN32
#include <sys/wait.h>
#include <unistd.h>
#endif

#include "strings_pt.h"
#include "update.h"

/* The version this binary was built as. The release workflow passes the tag
 * (make VERSION=1.5.1); a plain `make` is a development build. */
#ifndef CODELEARNER_VERSION
#define CODELEARNER_VERSION "dev"
#endif

#define RELEASES_API  "https://api.github.com/repos/otzpt/CodeLearner/releases/latest"
#define RELEASES_PAGE "https://github.com/otzpt/CodeLearner/releases/latest"

#ifdef _WIN32
#define POPEN  _popen
#define PCLOSE _pclose
#else
#define POPEN  popen
#define PCLOSE pclose
#endif

/* One entry per course. `run_command` is NULL for a course that cannot run
 * on this system -- shown as "coming soon" instead of being launchable.
 * `path` is what file_exists() checks before offering the option;
 * `run_command` is what system() runs.
 *
 * Every course is a folder with a learn.js, run by Node on the shared lesson
 * engine in learn/. `node` is written out rather than relying on a shebang:
 * on Windows a bare .js path opens Windows Script Host, a different engine.
 *
 * All paths are relative to this program's own working directory, which is
 * why the course itself has to be run the same way: `cd launcher &&
 * ./launcher`, not from an arbitrary directory.
 */
struct Language {
    const char *name;
    const char *path;
    const char *run_command;
    /* The group of the menu this entry is listed under. Left out (NULL), an
     * entry is in LANGUAGES. A heading is printed whenever the group changes,
     * so the rows of one group have to be next to each other. */
    const char *section;
    /* The names that open this entry from the command line, after "--",
     * separated by spaces: the language, then its file extension. Never
     * gui, gui-debug, lib, update, help or version. */
    const char *flags;
};

#ifdef _WIN32
#define SEP "\\"
#else
#define SEP "/"
#endif

#define LEARN(dir) ".." SEP dir SEP "learn.js"
#define COURSE(name, dir, group, flags) { name, LEARN(dir), "node " LEARN(dir), group, flags }
#define LINUX_ONLY(name, group, flags) { name, NULL, NULL, group, flags }

#define LIBRARIES_BIN "../libraries/libraries"
#define GUI_BIN "../gui/codelearner-gui"
#define REMEMBER_JS ".." SEP "learn" SEP "remember.js"

#define GROUP_SYSTEMS "LOW-LEVEL AND SYSTEMS"

static const struct Language LANGUAGES[] = {
    COURSE("C", "c", GROUP_SYSTEMS, "c"),
    COURSE("C++", "cpp", GROUP_SYSTEMS, "cpp"),
#ifdef _WIN32
    /* Linux system calls (write, exit) have no Windows equivalent. */
    LINUX_ONLY("Assembly", GROUP_SYSTEMS, "assembly asm"),
#else
    COURSE("Assembly", "assembly", GROUP_SYSTEMS, "assembly asm"),
#endif
    COURSE("Rust", "rust", GROUP_SYSTEMS, "rust rs"),
#ifdef _WIN32
    /* arduino/shim/Arduino.h reads Serial input with poll() and read(),
     * which Windows does not have. */
    LINUX_ONLY("Arduino", GROUP_SYSTEMS, "arduino ino"),
#else
    COURSE("Arduino", "arduino", GROUP_SYSTEMS, "arduino ino"),
#endif
    COURSE("MicroPython", "micropython", GROUP_SYSTEMS, "micropython mpy"),
    COURSE("Python", "python", NULL, "python py"),
    COURSE("JavaScript", "javascript", NULL, "javascript js"),
    COURSE("Java", "java", NULL, "java"),
    COURSE("C#", "csharp", NULL, "csharp cs"),
    COURSE("HTML", "html", "WEB", "html"),
    COURSE("CSS", "css", "WEB", "css"),
    COURSE("Web JavaScript", "webjs", "WEB", "webjs"),
    COURSE("Security", "security", "SECURITY", "security"),
    COURSE("GTK", "gtk", "GUI", "gtk"),
    COURSE("raylib", "raylib", "GUI", "raylib"),
#ifdef _WIN32
    /* The examples are bash scripts; a stock Windows machine has no bash. */
    LINUX_ONLY("Git", "TOOLING", "git"),
#else
    COURSE("Git", "git", "TOOLING", "git"),
#endif
#ifdef _WIN32
    /* Not a course: a man-page style reference manual for the C and Python
     * libraries. Some pages read /proc and /sys, which Windows does not have. */
    { "Libraries",  NULL, NULL, "REFERENCE", "lib" },
#else
    { "Libraries",  LIBRARIES_BIN, LIBRARIES_BIN, "REFERENCE", "lib" },
#endif
    /* Not a course either: short questions about lessons already done. */
    { "Remember", REMEMBER_JS, "node " REMEMBER_JS, "REFERENCE", "remember" },
};

#define LANGUAGE_COUNT (int)(sizeof LANGUAGES / sizeof LANGUAGES[0])

static void clear_screen(void)
{
#ifdef _WIN32
    system("cls");
#else
    /* Same fix as every course: ANSI codes, not system("clear"), so this
     * does not depend on TERM being set. See c/src/ui.c for the full
     * explanation -- this is the same three lines, kept here rather than
     * shared, because the courses and the launcher are meant to stay
     * independent programs. */
    fputs("\033[H\033[2J\033[3J", stdout);
    fflush(stdout);
#endif
}

static void wait_enter(void)
{
    printf("\n  %s", tr("Press ENTER to continue..."));
    fflush(stdout);
    int c;
    while ((c = getchar()) != '\n' && c != EOF) {
        /* discard */
    }
}

static int read_line(char *dest, int size)
{
    if (fgets(dest, size, stdin) == NULL) {
        dest[0] = '\0';
        return 0;
    }
    dest[strcspn(dest, "\n")] = '\0';
    return 1;
}

/* True if the file at `path` can be opened for reading. Used instead of a
 * POSIX-only check (access(), stat()) so the same source compiles on
 * Windows too -- fopen is standard C either way. */
static int file_exists(const char *path)
{
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        return 0;
    }
    fclose(f);
    return 1;
}

/* Runs `command` through the shell and keeps the first size - 1 bytes of what
 * it prints. The rest is read and dropped so the child never writes into a
 * closed pipe. Returns pclose()'s status, or -1 if the shell did not start. */
static int run_capture(const char *command, char *out, size_t size)
{
    FILE *pipe = POPEN(command, "r");
    char chunk[512];
    size_t used = 0;
    size_t got;

    out[0] = '\0';
    if (pipe == NULL) {
        return -1;
    }
    while ((got = fread(chunk, 1, sizeof chunk, pipe)) > 0) {
        size_t room = size - 1 - used;
        size_t take = got < room ? got : room;

        memcpy(out + used, chunk, take);
        used += take;
    }
    out[used] = '\0';
    return PCLOSE(pipe);
}

static int exit_code(int status)
{
#ifdef _WIN32
    return status;
#else
    return WIFEXITED(status) ? WEXITSTATUS(status) : 128 + WTERMSIG(status);     /* as the shell says it */
#endif
}

/* The first line of `text`, indented, cut to 100 characters. */
static void print_first_line(const char *text)
{
    int length = (int)strcspn(text, "\r\n");

    if (length > 100) {
        length = 100;
    }
    if (length > 0) {
        printf("  %.*s\n", length, text);
    }
}

static void check_for_updates(void)
{
    static const char *const COMMANDS[] = {
        "curl -fsS --max-time 10 -A \"CodeLearner/" CODELEARNER_VERSION "\" " RELEASES_API " 2>&1",
#ifndef _WIN32
        /* Some machines ship wget and not curl, which is why install.sh
         * tries both. Only tried when the shell says curl is not there. */
        "wget -qO- -T 10 -U \"CodeLearner/" CODELEARNER_VERSION "\" " RELEASES_API " 2>&1",
#endif
    };
    /* SIMPLIFICATION: only the first 4 KB of GitHub's answer is kept. "tag_name"
     * is about 1.5 KB in today; if GitHub ever moved it past 4 KB the check
     * would report "no release tag" and this buffer is what to enlarge. */
    char response[4096];
    char tag[64];
    int latest[3];
    int current[3];
    int status = -1;

    printf("\n  Asking GitHub for the latest release...\n\n");
    fflush(stdout);
    for (size_t i = 0; i < sizeof COMMANDS / sizeof COMMANDS[0]; i++) {
        status = exit_code(run_capture(COMMANDS[i], response, sizeof response));
        if (status != 127) {   /* 127: the shell did not find the tool */
            break;
        }
    }

    if (status == 127) {
        printf("  Could not check for updates: neither curl nor wget was found.\n");
    } else if (status != 0) {
        printf("  Could not check for updates (the request failed, status %d):\n", status);
        print_first_line(response);
    } else if (!release_tag_from_json(response, tag, sizeof tag)) {
        printf("  Could not check for updates: GitHub's answer had no release tag.\n");
    } else if (!version_parse(tag, latest)) {
        printf("  Could not check for updates: the latest release is tagged \"%s\".\n", tag);
    } else if (!version_parse(CODELEARNER_VERSION, current)) {
        printf("  The latest release is %s.\n", tag);
        printf("  This is a development build (version \"%s\"), so there is nothing to compare.\n",
               CODELEARNER_VERSION);
        return;
    } else if (version_newer(latest, current)) {
        printf("  A newer release is available: %s (you have v%s).\n\n", tag, CODELEARNER_VERSION);
        printf("  Download it: %s\n", RELEASES_PAGE);
        printf("  CodeLearner does not update itself. Reinstall the way you installed it\n");
        printf("  (install.sh, the package, or the AppImage).\n");
        return;
    } else if (version_newer(current, latest)) {
        printf("  You are running v%s, which is newer than the latest release (%s).\n",
               CODELEARNER_VERSION, tag);
        return;
    } else {
        printf("  You are up to date: v%s is the latest release.\n", CODELEARNER_VERSION);
        return;
    }
    printf("\n  You can check by hand: %s\n", RELEASES_PAGE);
}

static void show_menu(void)
{
    clear_screen();
    printf("\n");
    printf("  +======================================================+\n");
    printf("  |                  CODELEARNER                         |\n");
    printf("  +======================================================+\n");
    printf("  version %s\n", CODELEARNER_VERSION);
    printf("\n");

    const char *shown_section = "";
    for (int i = 0; i < LANGUAGE_COUNT; i++) {
        const char *section = LANGUAGES[i].section != NULL ? LANGUAGES[i].section : "LANGUAGES";

        if (strcmp(section, shown_section) != 0) {
            printf("%s   -- %s --\n", shown_section[0] != '\0' ? "\n" : "", tr(section));
            shown_section = section;
        }
        if (LANGUAGES[i].run_command != NULL) {
            printf("   [%d]  %s\n", i + 1, tr(LANGUAGES[i].name));
        } else {
            printf("   [%d]  %s %s\n", i + 1, LANGUAGES[i].name, tr("(coming soon)"));
        }
    }
    printf("\n   [u]  %s\n", tr("Check for updates"));
    printf("   [l]  %s\n", lang_pt() ? "English" : "Portugues (PT-PT)");
    printf("   [0]  %s\n", tr("Exit"));
    printf("  ------------------------------------------------------\n");
}

/* Runs an entry's program and waits for it to end. Its own menu has a way to
 * quit; when it does, system() returns, which is the launcher's "go back".
 * Gives back the program's exit code, or 1 if it could not be started. */
static int run_entry(const struct Language *lang)
{
    if (lang->run_command == NULL) {
        printf("\n  %s does not have a course yet.\n", lang->name);
        return 1;
    }
    if (!file_exists(lang->path)) {
        printf("\n  %s's course has not been built yet.\n", lang->name);
        printf("  Run `make` inside its folder first.\n");
        return 1;
    }
    fflush(stdout);
    int status = system(lang->run_command);
    return status == -1 ? 1 : exit_code(status);
}

/* True if `word` is one of the space-separated `names`, in any case. */
static int has_name(const char *names, const char *word)
{
    size_t length = strlen(word);

    while (*names != '\0') {
        size_t name_length = strcspn(names, " ");
        size_t i = 0;

        while (i < name_length && i < length &&
               tolower((unsigned char)names[i]) == tolower((unsigned char)word[i])) {
            i++;
        }
        if (i == name_length && i == length) {
            return 1;
        }
        names += name_length;
        names += strspn(names, " ");
    }
    return 0;
}

static void show_help(void)
{
    printf("Usage: codelearner [option]\n\n");
    printf("Without an option, it opens the menu.\n\n");
    for (int i = 0; i < LANGUAGE_COUNT; i++) {
        char names[64];

        snprintf(names, sizeof names, "--%s", LANGUAGES[i].flags);
        char *space = strchr(names, ' ');
        if (space != NULL) {
            char second[32];

            snprintf(second, sizeof second, "%s", space + 1);
            snprintf(space, sizeof names - (size_t)(space - names), ", --%s", second);
        }
        printf("  %-24s %s\n", names, LANGUAGES[i].name);
    }
    printf("  %-24s %s\n", "--lib-c, --lib-python", "Libraries, open at that manual (also --lib-py,");
    printf("  %-24s %s\n", "", "--lib-raylib and --lib-raygui)");
    printf("  %-24s %s\n", "--gui", "the courses in a window (Linux)");
    printf("  %-24s %s\n", "--gui-debug", "the same, printing what it does, for development");
    printf("  %-24s %s\n", "--update", "asks GitHub for the latest release; installs nothing");
    printf("  %-24s %s\n", "--help", "this text");
    printf("  %-24s %s\n", "--version", "the version");
}

/* The full-screen menu (learn/screen.js), open at `place`: "" is the main
 * menu. It gives back PAGE_CANNOT where it cannot be shown: no Node, no
 * terminal, a screen reader's CODELEARNER_PLAIN. `place` is never what the
 * user typed, because it reaches the shell. */
enum { PAGE_CANNOT = 3 };

static int run_page(const char *place)
{
#ifdef _WIN32
    (void)place;
    return PAGE_CANNOT;
#else
    char command[128];

    if (!isatty(STDIN_FILENO) || !isatty(STDOUT_FILENO)) {
        return PAGE_CANNOT;
    }
    snprintf(command, sizeof command, "command -v node > /dev/null 2>&1 || exit %d; exec node ../learn/screen.js %s", PAGE_CANNOT, place);
    return exit_code(system(command));
#endif
}

/* Opens one Libraries manual: "c", "py"... The manuals are checked against
 * this list, so nothing typed by the user reaches the shell. */
static int run_manual(const char *manual)
{
    static const char *const MANUALS[][2] = {
        { "c", "c" }, { "python py", "python" }, { "raylib", "raylib" }, { "raygui", "raygui" },
    };

    for (size_t i = 0; i < sizeof MANUALS / sizeof MANUALS[0]; i++) {
        if (has_name(MANUALS[i][0], manual)) {
            char place[16];

            snprintf(place, sizeof place, "lib-%s", MANUALS[i][1]);
            int code = run_page(place);
            if (code != PAGE_CANNOT) {
                return code;
            }
            struct Language lib = { "Libraries", NULL, NULL, "REFERENCE", "lib" };
#ifndef _WIN32
            char command[64];

            snprintf(command, sizeof command, LIBRARIES_BIN " %s", MANUALS[i][1]);
            lib.path = LIBRARIES_BIN;
            lib.run_command = command;
#endif
            return run_entry(&lib);
        }
    }
    return -1;
}

/* Opens the window and waits until it is closed. */
static int run_gui(int debug)
{
#ifdef _WIN32
    (void)debug;
    fprintf(stderr, "codelearner: the window is only made for Linux so far; run codelearner without --gui\n");
    return 1;
#else
    if (!file_exists(GUI_BIN)) {
        fprintf(stderr, "codelearner: the window is not built (make -C gui, which needs GTK 4)\n");
        return 1;
    }
    int status = system(debug ? GUI_BIN " --debug" : GUI_BIN);
    int code = status == -1 ? 1 : exit_code(status);
    if (code == 127) {
        /* What the system gives back when a library is missing. */
        fprintf(stderr, "codelearner: the window needs GTK 4 (libgtk-4-1, or gtk4 on Arch)\n");
    }
    return code;
#endif
}

/* Does what a command-line option asks and gives back the exit code. */
static int run_option(const char *option)
{
    if (strncmp(option, "--", 2) == 0) {
        const char *word = option + 2;
        char start[5];

        snprintf(start, sizeof start, "%s", word);

        if (has_name("help", word)) {
            show_help();
            return 0;
        }
        if (has_name("version", word)) {
            printf("codelearner %s\n", CODELEARNER_VERSION);
            return 0;
        }
        if (has_name("update", word)) {
            check_for_updates();
            return 0;
        }
        if (has_name("gui", word) || has_name("gui-debug", word)) {
            return run_gui(has_name("gui-debug", word));
        }
        for (int i = 0; i < LANGUAGE_COUNT; i++) {
            if (has_name(LANGUAGES[i].flags, word)) {
                int code = has_name("lib", word) ? run_page("libraries") : PAGE_CANNOT;

                if (code != PAGE_CANNOT) {
                    return code;
                }
                return run_entry(&LANGUAGES[i]);
            }
        }
        if (has_name("lib-", start)) {
            int code = run_manual(word + 4);
            if (code >= 0) {
                return code;
            }
        }
    }
    fprintf(stderr, "codelearner: unknown option %s (try --help)\n", option);
    return 2;
}

int main(int argc, char *argv[])
{
    char choice[16];

    use_chosen_language();
    if (argc > 2) {
        fprintf(stderr, "codelearner: one option at a time (try --help)\n");
        return 2;
    }
    if (argc == 2) {
        return run_option(argv[1]);
    }
    int code = run_page("");
    if (code != PAGE_CANNOT) {
        return code;
    }

    for (;;) {
        show_menu();
        printf("\n  %s ", tr("Pick an entry:"));
        fflush(stdout);

        if (!read_line(choice, sizeof choice)) {
            break;
        }
        if (strcmp(choice, "0") == 0) {
            break;
        }
        if (strcmp(choice, "l") == 0 || strcmp(choice, "L") == 0) {
            toggle_language();
            continue;
        }
        if (strcmp(choice, "u") == 0 || strcmp(choice, "U") == 0) {
            check_for_updates();
            wait_enter();
            continue;
        }

        char *end;
        long n = strtol(choice, &end, 10);
        if (*end != '\0' || n < 1 || n > LANGUAGE_COUNT) {
            printf("\n  %s\n", tr("Not a valid option."));
            wait_enter();
            continue;
        }

        const struct Language *lang = &LANGUAGES[n - 1];

        /* An entry that cannot run says why, and needs time to be read. */
        if (lang->run_command == NULL || !file_exists(lang->path)) {
            run_entry(lang);
            wait_enter();
            continue;
        }
        run_entry(lang);
    }

    printf("\n  %s\n\n", tr("See you next time."));
    return 0;
}
