global _start

section .text
_start:
    push 1                    ; puts it on top
    push 2
    pop rdi                   ; takes the top off: 2 was the last one in
    call print_int
    pop rdi                   ; 1
    call print_int

    mov rcx, 99               ; print_int may change rcx
    push rcx                  ; so keep it safe
    mov rdi, 5
    call print_int
    pop rcx                   ; and get it back
    mov rdi, rcx
    call print_int

    mov rax, 60
    xor rdi, rdi
    syscall
