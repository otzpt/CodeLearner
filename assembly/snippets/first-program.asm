global _start                   ; lets the linker find where it begins

section .data                   ; values
text:   db "Hello!", 10         ; 10 is the new line
length: equ $ - text            ; $ is "here": counts the bytes

section .text                   ; instructions
_start:
    mov rax, 1                  ; 1 = write
    mov rdi, 1                  ; to the screen
    mov rsi, text               ; from this address
    mov rdx, length             ; this many bytes
    syscall                     ; ask the system to do it

    mov rax, 60                 ; 60 = exit
    xor rdi, rdi                ; with code 0: all went well
    syscall
