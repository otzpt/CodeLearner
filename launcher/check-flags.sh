#!/bin/sh
# Checks the launcher's command-line options. Run from anywhere, after `make`
# here and in ../libraries.
cd "$(dirname "$0")" || exit 1
CODELEARNER_PRACTICE_DIR=$(mktemp -d)
CODELEARNER_LANG=
export CODELEARNER_PRACTICE_DIR CODELEARNER_LANG
trap 'rm -rf "$CODELEARNER_PRACTICE_DIR"' EXIT
failed=0

# expect "option" exit-code "text it must print" ["input"]
expect() {
    out=$(printf "${4-q\\n}" | ./launcher $1 2>&1)
    code=$?
    if [ "$code" != "$2" ] || ! printf '%s' "$out" | grep -qF -- "$3"; then
        echo "FAIL  launcher $1: exit $code, expected $2 and \"$3\""
        failed=1
    fi
}

expect --c 0 "C FROM ZERO"
expect --C 0 "C FROM ZERO"
expect --cpp 0 "C++ FROM ZERO"
expect --asm 0 "ASSEMBLY FROM ZERO"
expect --Python 0 "PYTHON FROM ZERO"
expect --py 0 "PYTHON FROM ZERO"
expect --js 0 "JAVASCRIPT FROM ZERO"
expect --cs 0 "C# FROM ZERO"
expect --rs 0 "RUST FROM ZERO"
expect --gtk 0 "GTK FROM ZERO"
expect --remember 0 "REMEMBER"
expect --lib 0 "LIBRARIES - A REFERENCE" '0\n'
expect --lib-c 0 "Common tasks" '0\n0\n'
expect --LIB-py 0 "See you next time" '0\n0\n'
expect --help 0 "--py"
expect --help 0 "--gui"
expect --help 0 "--update"
expect --version 0 "codelearner "
expect --pytho 2 "unknown option"
expect --lib-rust 2 "unknown option"
expect --lib- 2 "unknown option"
expect -c 2 "unknown option"
expect -- 2 "unknown option"
expect "--c --py" 2 "one option at a time"

[ "$failed" = 0 ] && echo "launcher options: ok"
exit "$failed"
