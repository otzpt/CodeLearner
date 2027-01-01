/* Colours for code: comments, strings, numbers and keywords. One small
 * scanner for every course's language, told apart by how comments start.
 *
 * SIMPLIFICATION: it knows no grammar, so a // inside a regular expression
 * or an unusual string form is coloured wrongly. The code itself is never
 * changed. GtkSourceView would do better, and is one more library to have. */

#include "app.h"

#include <string.h>

static const char *const C_WORDS = " auto bool break case char const continue default do double else enum extern false float for goto if inline int long register return short signed sizeof static struct switch true typedef union unsigned void volatile while NULL "
    "class public private protected new delete this namespace using template virtual override try catch throw nullptr string final abstract interface extends implements import package static_cast boolean byte var in foreach out ref get set record null throws instanceof "
    "fn let mut match impl trait pub use mod loop move async await self Self where as dyn crate unsafe ";
static const char *const SCRIPT_WORDS = " function let const var return if else for while do break continue new class extends this null undefined true false of in typeof try catch finally throw async await import export from default switch case ";
static const char *const PYTHON_WORDS = " and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield ";
static const char *const SHELL_WORDS = " if then else fi for in do done while case esac echo cd git mkdir export set ";
static const char *const ASM_WORDS = " mov lea add sub mul imul div idiv inc dec neg and or xor not shl shr cmp test jmp je jne jz jnz jg jge jl jle ja jae jb jbe call ret push pop syscall int section global extern db dw dd dq resb resw resd resq equ rep movsb stosb cqo cdq movzx movsx loop nop default rel ";

typedef struct {
    const char *line_comment, *open_comment, *close_comment;
    const char *quotes;
    const char *words;
} Language;

static gboolean is_word(char c)
{
    return g_ascii_isalnum(c) || c == '_' || (unsigned char)c >= 0x80;
}

/* True if the word is in `words`, which has a space around each one. */
static gboolean is_keyword(const char *words, const char *start, size_t length)
{
    char wanted[32];

    if (length + 3 > sizeof wanted) {
        return FALSE;
    }
    g_snprintf(wanted, sizeof wanted, " %.*s ", (int)length, start);
    return strstr(words, wanted) != NULL;
}

static Language language_of(const char *course)
{
    if (is_keyword(" python micropython security ", course, strlen(course))) {
        return (Language){ "#", NULL, NULL, "\"'", PYTHON_WORDS };
    }
    if (strcmp(course, "git") == 0) {
        return (Language){ "#", NULL, NULL, "\"'", SHELL_WORDS };
    }
    if (strcmp(course, "assembly") == 0) {
        return (Language){ ";", NULL, NULL, "\"'`", ASM_WORDS };
    }
    if (strcmp(course, "html") == 0) {
        return (Language){ NULL, "<!--", "-->", "\"", "" };
    }
    if (strcmp(course, "css") == 0) {
        return (Language){ NULL, "/*", "*/", "\"", "" };
    }
    if (strcmp(course, "javascript") == 0 || strcmp(course, "webjs") == 0) {
        return (Language){ "//", "/*", "*/", "\"'`", SCRIPT_WORDS };
    }
    /* In Rust ' also starts a lifetime, so it does not open a string there. */
    return (Language){ "//", "/*", "*/", strcmp(course, "rust") == 0 ? "\"" : "\"'", C_WORDS };
}

void highlight(const char *text, const char *course, Span span, gpointer data)
{
    Language language = language_of(course);
    const char *p = text;

    while (*p != '\0') {
        const char *start = p;

        if (language.line_comment != NULL && g_str_has_prefix(p, language.line_comment)) {
            p += strcspn(p, "\n");
            span((int)(start - text), (int)(p - text), KIND_COMMENT, data);
        } else if (language.open_comment != NULL && g_str_has_prefix(p, language.open_comment)) {
            const char *end = strstr(p + strlen(language.open_comment), language.close_comment);

            p = end != NULL ? end + strlen(language.close_comment) : p + strlen(p);
            span((int)(start - text), (int)(p - text), KIND_COMMENT, data);
        } else if (strchr(language.quotes, *p) != NULL) {
            char quote = *p++;

            /* Only ` strings go on over several lines. */
            while (*p != '\0' && *p != quote && (*p != '\n' || quote == '`')) {
                p += *p == '\\' && p[1] != '\0' ? 2 : 1;
            }
            p += *p == quote;
            span((int)(start - text), (int)(p - text), KIND_STRING, data);
        } else if (is_word(*p)) {
            while (is_word(*p) || (*p == '.' && g_ascii_isdigit(*start) && g_ascii_isdigit(p[1]))) {
                p++;
            }
            if (g_ascii_isdigit(*start)) {
                span((int)(start - text), (int)(p - text), KIND_NUMBER, data);
            } else if (is_keyword(language.words, start, (size_t)(p - start))) {
                span((int)(start - text), (int)(p - text), KIND_KEYWORD, data);
            }
        } else {
            p++;
        }
    }
}

/* All at least 4.5:1 against the code background of that theme. */
const char *highlight_colour(enum Kind kind, gboolean dark)
{
    static const char *const LIGHT[KIND_COUNT] = { "#6a6a65", "#20693a", "#8a4b00", "#1f5a96" };
    static const char *const DARK[KIND_COUNT] = { "#9c9c97", "#8fcf9f", "#e0ac69", "#8ab8ea" };

    return dark ? DARK[kind] : LIGHT[kind];
}
