/* Tests for src/highlight.c: the spans found in short pieces of code. */

#include "src/app.h"

#include <stdio.h>
#include <string.h>

static const char *source;
static char found[200];

static void add(int start, int end, enum Kind kind, gpointer data)
{
    (void)data;
    size_t used = strlen(found);
    snprintf(found + used, sizeof found - used, "%c<%.*s>", "csnktf"[kind], end - start, source + start);
}

static int failed;

static void expect(const char *course, const char *text, const char *spans)
{
    found[0] = '\0';
    source = text;
    highlight(text, course, add, NULL);
    if (strcmp(found, spans) != 0) {
        printf("FAIL  %s: %s\n      found %s\n      not   %s\n", course, text, found, spans);
        failed = 1;
    }
}

int main(void)
{
    expect("c", "int a = 12; // int", "t<int>n<12>c<// int>");
    expect("c", "/* a\nb */ x", "c</* a\nb */>");
    expect("c", "/* never closed", "c</* never closed>");
    expect("c", "\"a\\\"b\" 'c'", "s<\"a\\\"b\">s<'c'>");
    expect("c", "\"open\nint", "s<\"open>t<int>");
    expect("c", "\"ends in \\", "s<\"ends in \\>");
    expect("c", "printer int_x 3.5", "n<3.5>");
    expect("c", "#include <a.h>\nx # y", "k<#include>");
    expect("python", "def f(): # x", "k<def>f<f>c<# x>");
    expect("python", "x = 'caf\xc3\xa9'", "s<'caf\xc3\xa9'>");
    expect("rust", "&'a str", "t<str>");
    expect("c", "return f(x) (y)", "k<return>f<f>");
    expect("assembly", "mov rax, 60 ; exit", "k<mov>n<60>c<; exit>");
    expect("html", "<!-- a --><p>", "c<<!-- a -->>");
    expect("javascript", "`a\nb` let", "s<`a\nb`>k<let>");
    if (!failed) {
        puts("highlight: ok");
    }
    return failed;
}
