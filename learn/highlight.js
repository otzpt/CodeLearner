// Colours for code in the terminal page: comments, strings, numbers, keywords,
// types and calls. It knows no grammar, like gui/src/highlight.c, so an
// unusual string form can be coloured wrongly. The code is never changed.

const C = {
  comment: /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)/,
  string: /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/,
  words: "break case continue default do else enum extern for goto if inline return sizeof static struct switch typedef union volatile while NULL class public private protected new delete this namespace using template virtual override try catch throw nullptr final abstract interface extends implements import package static_cast var in foreach out ref get set record null throws instanceof true false fn let mut match impl trait pub use mod loop move async await self Self where as dyn crate unsafe const",
  types: "auto bool char double float int long short signed unsigned void string String boolean byte size_t FILE uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t i32 i64 u8 u32 u64 usize f64 str Vec Option Result",
};
const SCRIPT = { ...C, string: /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?/, words: "function let const var return if else for while do break continue new class extends this null undefined true false of in typeof try catch finally throw async await import export from default switch case", types: "" };
const PYTHON = { comment: /#.*/, string: /"""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/, words: "and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield", types: "int str float bool list dict set tuple bytes" };
const MARKUP = { comment: /<!--[\s\S]*?(?:-->|$)/, string: /"[^"]*"?/, words: "", types: "" };
const LANGUAGES = {
  python: PYTHON,
  micropython: PYTHON,
  security: PYTHON,
  javascript: SCRIPT,
  webjs: SCRIPT,
  html: MARKUP,
  css: { ...MARKUP, comment: /\/\*[\s\S]*?(?:\*\/|$)/ },
  git: { comment: /#.*/, string: PYTHON.string, words: "if then else fi for in do done while case esac echo cd git mkdir export set", types: "" },
  assembly: { comment: /;.*/, string: PYTHON.string, words: "mov lea add sub mul imul div idiv inc dec neg and or xor not shl shr cmp test jmp je jne jz jnz jg jge jl jle ja jae jb jbe call ret push pop syscall section global extern db dw dd dq resb resw resd resq equ rep movsb stosb cqo cdq movzx movsx loop nop default rel", types: "" },
  // In Rust ' also starts a lifetime, so it does not open a string.
  rust: { ...C, string: /"(?:\\.|[^"\\])*"?/ },
};

// The code as lines, each a list of [text, kind]; kind is undefined for
// plain text.
function colourCode(code, course) {
  const language = LANGUAGES[course] || C;
  const words = new Set(language.words.split(" "));
  const types = new Set(language.types.split(" "));
  const tokens = new RegExp(`(?<comment>${language.comment.source})|(?<string>${language.string.source})|(?<hash>^[ \\t]*#\\w+)|(?<number>\\b\\d[\\w.]*)|(?<word>[\\p{L}_][\\p{L}\\w]*)|(?<other>[\\s\\S])`, "gmu");
  const lines = [[]];
  for (const { 0: text, index, groups } of code.matchAll(tokens)) {
    let kind;
    if (groups.comment) kind = "comment";
    else if (groups.string) kind = "string";
    else if (groups.hash) kind = "keyword";
    else if (groups.number) kind = "number";
    else if (groups.word) kind = words.has(text) ? "keyword" : types.has(text) ? "type" : /^\s*\(/.test(code.slice(index + text.length, index + text.length + 3)) ? "call" : undefined;
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines.at(-1).push([part, kind]);
    });
  }
  return lines;
}

module.exports = { colourCode };
