global _start

section .text
_start:
    mov rax, 6                  ; rax = 6
    add rax, 4                  ; rax = 10
    sub rax, 3                  ; rax = 7
    inc rax                     ; rax = 8
    imul rax, 5                 ; rax = 40
    mov rdi, rax                ; print_int shows what is in rdi
    call print_int

    mov rax, 17                 ; 17 / 5
    xor rdx, rdx                ; div uses rdx too: zero it first
    mov rbx, 5
    div rbx                     ; rax = 3, and rdx = 2 is left over
    mov rdi, rdx
    call print_int

    mov rax, 60
    xor rdi, rdi
    syscall
