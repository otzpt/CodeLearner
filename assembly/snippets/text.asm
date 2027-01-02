global _start

section .data
text: db "hello", 0             ; the 0 marks the end

section .text
_start:
    xor rbx, rbx                ; the position, and then the length
.next:
    mov al, [text + rbx]        ; one byte, one letter
    cmp al, 0                   ; the end?
    je .done
    sub al, 32                  ; 'a' is 97 and 'A' is 65: to a capital
    mov [text + rbx], al
    inc rbx
    jmp .next
.done:
    mov byte [text + rbx], 10   ; a new line where the 0 was
    lea rdx, [rbx + 1]          ; how many bytes
    mov rax, 1
    mov rdi, 1
    mov rsi, text
    syscall

    mov rax, 60
    xor rdi, rdi
    syscall
