module.exports = {
  id: "text-tools",
  title: "Copying and searching text",
  titlePt: "Copiar e procurar em texto",
  screens: [
    [
      "A string is an array, and = cannot copy an array. strcpy, from string.h, copies the characters one by one, and the '\\0' that ends them:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char first[20] = "hello";
    char second[20];
    strcpy(second, first);
    second[0] = 'j';
    printf("%s %s\n", first, second);
    return 0;
}`,
      },
      "Two separate copies: changing one leaves the other alone. strcpy does not know how big second is. If the text is longer than the array, it writes past the end.",
    ],
    [
      "strncpy takes a limit, so it looks like the safe choice. The trap: when the text does not fit, it copies up to the limit and stops, without a '\\0'. This program looks for one:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[20] = "elephant";
    char small[4];
    strncpy(small, word, sizeof small);
    int ended = 0;
    for (size_t i = 0; i < sizeof small; i++) {
        if (small[i] == '\0') {
            ended = 1;
        }
    }
    printf("has an end: %d\n", ended);
    return 0;
}`,
      },
      "small now holds e l e p and no end. Printing it with %s would keep reading whatever comes after the array. size_t is the type of sizes: a whole number that is never negative.",
    ],
    [
      "snprintf writes like printf, but into an array. It never writes past the size you give it, and always puts the '\\0'. It gives back how long the full text would have been, so you can tell when it was cut:",
      {
        code: String.raw`#include <stdio.h>

int main(void)
{
    char word[20] = "elephant";
    char small[4];
    int full = snprintf(small, sizeof small, "%s", word);
    printf("%s\n", small);
    if (full >= (int)sizeof small) {
        printf("cut: it needed %d characters\n", full);
    }
    return 0;
}`,
      },
      { quiz: "small has room for 4 chars. Why does snprintf store only 3 letters?", choices: ["it counts from 0", "one place is for the '\\0'", "it is a bug"], answer: 2, why: "A string always needs one extra place for its end." },
    ],
    [
      "strchr finds one character in a string, and strstr finds a piece of text. Both give back a pointer to the place, or NULL when it is not there:",
      {
        code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char file[] = "photo.final.png";
    char *dot = strchr(file, '.');
    char *png = strstr(file, "png");
    if (dot != NULL && png != NULL) {
        printf("%s\n", dot);
        printf("position %d\n", (int)(png - file));
    }
    printf("%d\n", strchr(file, 'z') == NULL);
    return 0;
}`,
      },
      "The pointer leads into the same text, so printing it prints the rest of the string. Subtracting the start gives the position. strrchr is strchr from the end: here it would find the last dot.",
      { tip: "strcpy: be sure it fits. strncpy: may leave no end. strchr and strstr: check for NULL." },
    ],
    [
      {
        exercise: "email",
        task: 'Ask "Email? " and read one word (up to 99 characters). If it has an @, print the part before it and the part after it. If not, print "not an email".',
        expected: ["Email? {ana@example.com}", "name: ana", "place: example.com"],
        also: [
          { expected: ["Email? {ana.example.com}", "not an email"], why: "There is no @, so strchr gives NULL.", whyPt: "Não há @, por isso o strchr dá NULL." },
          { expected: ["Email? {a@b}", "name: a", "place: b"] },
        ],
        sanitize: true,
        hints: ["char *at = strchr(email, '@'); and check it against NULL first.", "Store '\\0' at *at: the text now ends where the @ was. The second part starts at at + 1."],
        solution: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char email[100];
    printf("Email? ");
    scanf("%99s", email);
    char *at = strchr(email, '@');
    if (at == NULL) {
        printf("not an email\n");
        return 0;
    }
    *at = '\0';
    printf("name: %s\n", email);
    printf("place: %s\n", at + 1);
    return 0;
}`,
      },
    ],
  ],
  recap: [
    "strcpy(to, from) copies text and its '\\0'; the array must be big enough.",
    "strncpy may leave the copy without a '\\0'. snprintf always ends it.",
    "strchr finds a character and strstr a piece of text, or give NULL.",
    "found - text is the position of what was found.",
  ],
  recapPt: [
    "strcpy(para, de) copia o texto e o '\\0'; o array tem de ter espaço.",
    "strncpy pode deixar a cópia sem '\\0'. O snprintf põe-no sempre.",
    "strchr procura um caráter e strstr um pedaço de texto, ou dão NULL.",
    "encontrado - texto é a posição do que foi encontrado.",
  ],
  remember: {
    questions: [
      { concept: "strncpy", conceptPt: "strncpy", q: "What can be missing from a string copied with strncpy?", qPt: "O que pode faltar num texto copiado com strncpy?", a: "The '\\0' at the end, when the text did not fit.", aPt: "O '\\0' no fim, quando o texto não coube." },
      { concept: "strchr", conceptPt: "strchr", q: "What does strchr return when the character is not there?", qPt: "O que devolve o strchr quando o caráter não existe?", a: "NULL. Otherwise, a pointer to the character.", aPt: "NULL. Se existir, um ponteiro para o caráter." },
    ],
    example: {
      code: String.raw`#include <stdio.h>
#include <string.h>

int main(void)
{
    char text[] = "key=value";
    char *equals = strchr(text, '=');
    if (equals != NULL) {
        printf("%s\n", equals + 1);
    }
    return 0;
}`,
    },
    trap: "strncpy leaves no '\\0' when the text does not fit. Use snprintf.",
    trapPt: "O strncpy não põe '\\0' quando o texto não cabe. Usa snprintf.",
  },
};
