global _start

section .text
_start:
    mov rbx, 3                  ; rbx and r12 to r15 survive a call
.again:
    mov rdi, rbx
    call print_int              ; 3, 2, 1
    dec rbx                     ; also says if it got to zero
    jnz .again                  ; not zero: jump back

    xor r12, r12                ; the total
    mov rcx, 1
.sum:
    add r12, rcx
    inc rcx
    cmp rcx, 4
    jle .sum                    ; while rcx <= 4
    mov rdi, r12                ; 1 + 2 + 3 + 4
    call print_int

    mov rax, 60
    xor rdi, rdi
    syscall
