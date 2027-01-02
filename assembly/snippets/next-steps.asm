; boot.asm: a boot sector, with no operating system under it
bits 16                         ; the processor starts in 16-bit mode
org 0x7c00                      ; the firmware loads it at this address

    mov ah, 0x0e                ; firmware: show a letter
    mov al, 'X'
    int 0x10                    ; no syscall here: ask the firmware
    jmp $                       ; stay here forever

times 510 - ($ - $$) db 0       ; fill up to 510 bytes
dw 0xaa55                       ; the last 2 bytes: "you can boot this"

; nasm -f bin -o boot.bin boot.asm
; qemu-system-x86_64 -drive format=raw,file=boot.bin
