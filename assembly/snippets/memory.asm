global _start

section .data
age:     dq 25                  ; dq is 8 bytes, db 1, dw 2, dd 4
numbers: dq 10, 20, 30          ; three in a row

section .text
_start:
    mov rax, [age]              ; [ ]: the value there
    inc rax
    mov [age], rax              ; and back to memory
    mov rdi, [age]
    call print_int

    xor r12, r12                ; the total
    xor rbx, rbx                ; the position
.next:
    add r12, [numbers + rbx * 8]    ; each one takes 8 bytes
    inc rbx
    cmp rbx, 3                  ; nothing else stops it at the end
    jl .next
    mov rdi, r12
    call print_int

    mov rax, 60
    xor rdi, rdi
    syscall
