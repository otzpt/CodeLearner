global _start

section .text
_start:
    mov rbx, 7

    cmp rbx, 5                  ; compares, and remembers the result
    jle .small                  ; jump if rbx <= 5
    mov rdi, 1                  ; the "if" part: rbx > 5
    jmp .done                   ; or it would go on into the "else"
.small:
    mov rdi, 0                  ; the "else" part
.done:
    call print_int

    mov rax, 60
    xor rdi, rdi
    syscall
; je ==   jne !=   jl <   jle <=   jg >   jge >=
