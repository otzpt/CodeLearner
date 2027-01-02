global _start

section .text
; add_both(rdi, rsi): gives back the sum in rax
add_both:
    mov rax, rdi
    add rax, rsi
    ret                         ; goes back to after the call

; square_sum(rdi, rsi): rdi * rdi + rsi * rsi
square_sum:
    push rbx                    ; rbx belongs to the caller: keep it
    mov rbx, rdi
    imul rbx, rbx
    imul rsi, rsi
    mov rdi, rbx
    call add_both               ; the result stays in rax
    pop rbx                     ; the stack is as we found it
    ret

_start:
    mov rdi, 3                  ; first argument
    mov rsi, 4                  ; second: then rdx, rcx, r8, r9
    call square_sum
    mov rdi, rax
    call print_int

    mov rax, 60
    xor rdi, rdi
    syscall
