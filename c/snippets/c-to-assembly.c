int triple(int n)         // n arrives in edi, the result leaves in eax
{
    return n * 3;         // lea adds n + n * 2: faster than multiplying
}

int main(void)
{
    return triple(0);
}
// See it: cc -O1 -c main.c && objdump -d -M intel main.o
// Arguments, in order: rdi, rsi, rdx, rcx, r8, r9
