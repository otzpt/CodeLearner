/* The window's own texts in European Portuguese. Everything about lessons
 * and results comes from the engine already in the right language. */

#include "app.h"

#include <string.h>

static gboolean portuguese;

static const char *const TEXT[][2] = {
    { "%d of %d lessons done.", "%d de %d lições feitas." },
    { "%s bytes", "%s bytes" },
    { "%s bytes, given back with free", "%s bytes, devolvidos com free" },
    { "All courses", "Todos os cursos" },
    { "Also has the accent colour and the fonts", "Também tem a cor de destaque e os tipos de letra" },
    { "Answer it from memory first.", "Responde primeiro de memória." },
    { "Back", "Anterior" },
    { "Back to the lesson", "Voltar à lição" },
    { "Check", "Verificar" },
    { "Checking...", "A verificar..." },
    { "Colours", "Cores" },
    { "Command:", "Comando:" },
    { "Courses", "Cursos" },
    { "Dark", "Escuro" },
    { "Finish", "Terminar" },
    { "Follow this program line by line and see its variables, pointers and malloc blocks", "Segue este programa linha a linha e vê as suas variáveis, ponteiros e blocos do malloc" },
    { "Hint", "Dica" },
    { "Hint:", "Dica:" },
    { "I forgot it", "Esqueci" },
    { "I knew it", "Sabia" },
    { "It must look like this. What you type is underlined.", "Tem de ficar assim. O que tu escreves está sublinhado." },
    { "It must print", "Tem de mostrar" },
    { "It should look like this", "Devia ficar assim" },
    { "It will come back in 2 days.", "Volta daqui a 2 dias." },
    { "Language", "Língua" },
    { "Light", "Claro" },
    { "Like the system", "Como o sistema" },
    { "Line %d stopped the program: %s", "A linha %d parou o programa: %s" },
    { "Next", "Seguinte" },
    { "Next is line %d: %s", "A seguir é a linha %d: %s" },
    { "Next lesson to remember", "Próxima lição a relembrar" },
    { "Next line", "Linha seguinte" },
    { "Not quite. Have another go.", "Não é bem. Tenta outra vez." },
    { "Not quite. The right one is marked.", "Não é bem. A certa está marcada." },
    { "Nothing to ask today. Questions come from lessons you have finished, and one you forgot comes back after 2 days.", "Hoje não há perguntas. Elas vêm das lições que já acabaste, e uma que esqueceste volta ao fim de 2 dias." },
    { "One way to write it. Yours can look different and still be right.", "Uma forma de o escrever. O teu pode ser diferente e estar certo." },
    { "Open the settings file", "Abrir o ficheiro de definições" },
    { "Output", "Resultado" },
    { "Output so far", "Resultado até agora" },
    { "Pick a course on the left. Each lesson explains one idea, runs real examples, and ends with a small program you write yourself and the course checks.", "Escolhe um curso à esquerda. Cada lição explica uma ideia, corre exemplos reais e acaba com um pequeno programa que escreves tu e o curso verifica." },
    { "Question %d of %d", "Pergunta %d de %d" },
    { "Remember", "Relembrar" },
    { "Remember:", "Lembra-te:" },
    { "Right.", "Certo." },
    { "Running...", "A correr..." },
    { "See the memory", "Ver a memória" },
    { "Settings", "Definições" },
    { "Short questions about lessons you have finished", "Perguntas curtas sobre lições que já acabaste" },
    { "Show a solution", "Ver uma solução" },
    { "Show or hide the list (F9)", "Mostrar ou esconder a lista (F9)" },
    { "Show the answer", "Mostrar a resposta" },
    { "Start lesson %d: %s", "Começar a lição %d: %s" },
    { "Step", "Passo" },
    { "Text size", "Tamanho do texto" },
    { "The checker also tries other input.", "O verificador também experimenta outras entradas." },
    { "The checker presses:", "O verificador carrega em:" },
    { "The courses need Node.js, and it could not be started. Install it (the package is usually called nodejs), then open CodeLearner again.", "Os cursos precisam do Node.js, e não foi possível arrancá-lo. Instala-o (o pacote costuma chamar-se nodejs) e abre outra vez o CodeLearner." },
    { "The lesson engine stopped. Copy anything you have just written, then close CodeLearner and open it again.", "O motor das lições parou. Copia o que acabaste de escrever, depois fecha o CodeLearner e abre-o outra vez." },
    { "The one from the file", "O do ficheiro" },
    { "The one written here", "O escrito aqui" },
    { "The trap:", "A armadilha:" },
    { "This file was also changed outside CodeLearner", "Este ficheiro também foi mudado fora do CodeLearner" },
    { "This is as far as the diagram goes.", "O diagrama acaba aqui." },
    { "This program could not be followed", "Não foi possível seguir este programa" },
    { "What this means:", "O que isto quer dizer:" },
    { "What you learned", "Resumo" },
    { "Which text do you want to keep? The other one is lost.", "Que texto queres guardar? O outro perde-se." },
    { "Your file: %s", "O teu ficheiro: %s" },
    { "Your turn", "A tua vez" },
    { "done", "feita" },
    { "from malloc", "do malloc" },
    { "given back", "devolvido" },
    { "line", "linha" },
    { "outside functions", "fora das funções" },
};

void strings_use_portuguese(gboolean yes)
{
    portuguese = yes;
}

const char *T(const char *text)
{
    for (gsize i = 0; portuguese && i < G_N_ELEMENTS(TEXT); i++) {
        if (strcmp(TEXT[i][0], text) == 0) {
            return TEXT[i][1];
        }
    }
    return text;
}
