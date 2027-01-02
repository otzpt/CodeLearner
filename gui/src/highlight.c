/* Colours for code: comments, strings, numbers, keywords, types and calls. One small
 * scanner for every course's language, told apart by how comments start.
 *
 * SIMPLIFICATION: it knows no grammar, so a // inside a regular expression
 * or an unusual string form is coloured wrongly. The code itself is never
 * changed. GtkSourceView would do better, and is one more library to have. */

#include "app.h"

#include <string.h>

static const char *const C_WORDS = " break case const continue default do else enum extern false for goto if inline register return sizeof static struct switch true typedef union volatile while NULL "
    "class public private protected new delete this namespace using template virtual override try catch throw nullptr final abstract interface extends implements import package static_cast var in foreach out ref get set record null throws instanceof "
    "fn let mut match impl trait pub use mod loop move async await self Self where as dyn crate unsafe ";
static const char *const C_TYPES = " auto bool boolean byte char double float int long short signed string String unsigned void size_t ssize_t pid_t FILE int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t i8 i16 i32 i64 u8 u16 u32 u64 usize isize f32 f64 str Vec Option Result ";
static const char *const SCRIPT_WORDS = " function let const var return if else for while do break continue new class extends this null undefined true false of in typeof try catch finally throw async await import export from default switch case ";
static const char *const PYTHON_WORDS = " and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield ";
static const char *const SHELL_WORDS = " if then else fi for in do done while case esac echo cd git mkdir export set ";
static const char *const ASM_WORDS = " mov lea add sub mul imul div idiv inc dec neg and or xor not shl shr cmp test jmp je jne jz jnz jg jge jl jle ja jae jb jbe call ret push pop syscall int section global extern db dw dd dq resb resw resd resq equ rep movsb stosb cqo cdq movzx movsx loop nop default rel ";

typedef struct {
    const char *line_comment, *open_comment, *close_comment;
    const char *quotes;
    const char *words, *types;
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
        return (Language){ "#", NULL, NULL, "\"'", PYTHON_WORDS, "" };
    }
    if (strcmp(course, "git") == 0) {
        return (Language){ "#", NULL, NULL, "\"'", SHELL_WORDS, "" };
    }
    if (strcmp(course, "assembly") == 0) {
        return (Language){ ";", NULL, NULL, "\"'`", ASM_WORDS, "" };
    }
    if (strcmp(course, "html") == 0) {
        return (Language){ NULL, "<!--", "-->", "\"", "", "" };
    }
    if (strcmp(course, "css") == 0) {
        return (Language){ NULL, "/*", "*/", "\"", "", "" };
    }
    if (strcmp(course, "javascript") == 0 || strcmp(course, "webjs") == 0) {
        return (Language){ "//", "/*", "*/", "\"'`", SCRIPT_WORDS, "" };
    }
    /* In Rust ' also starts a lifetime, so it does not open a string there. */
    return (Language){ "//", "/*", "*/", strcmp(course, "rust") == 0 ? "\"" : "\"'", C_WORDS, C_TYPES };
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
        } else if (*p == '#' && language.words == C_WORDS && (p == text || p[-1] == '\n')) {
            /* #include and its like */
            do {
                p++;
            } while (is_word(*p));
            span((int)(start - text), (int)(p - text), KIND_KEYWORD, data);
        } else if (is_word(*p)) {
            while (is_word(*p) || (*p == '.' && g_ascii_isdigit(*start) && g_ascii_isdigit(p[1]))) {
                p++;
            }
            if (g_ascii_isdigit(*start)) {
                span((int)(start - text), (int)(p - text), KIND_NUMBER, data);
            } else if (is_keyword(language.words, start, (size_t)(p - start))) {
                span((int)(start - text), (int)(p - text), KIND_KEYWORD, data);
            } else if (is_keyword(language.types, start, (size_t)(p - start))) {
                span((int)(start - text), (int)(p - text), KIND_TYPE, data);
            } else if (*p == '(') {
                span((int)(start - text), (int)(p - text), KIND_CALL, data);
            }
        } else {
            p++;
        }
    }
}

/* All at least 4.5:1 against the code background of that theme. */
const char *highlight_colour(enum Kind kind, gboolean dark)
{
    static const char *const LIGHT[KIND_COUNT] = { "#6a6a65", "#20693a", "#8a4b00", "#a3245a", "#1f5a96", "#755000" };
    static const char *const DARK[KIND_COUNT] = { "#85858c", "#8ee07f", "#ffa763", "#ff7d9c", "#6cc2ff", "#ffd97a" };

    return dark ? DARK[kind] : LIGHT[kind];
}
