module.exports = {
  source: "9fde3bd74ed9",
  texts: [
    "O módulo random faz números que parecem ao acaso mas vêm de uma fórmula. Quem souber o seu ponto de partida, a seed, obtém exatamente a mesma sequência:",
    "Para um jogo, está bem. Não está bem para um código de recuperação de palavra-passe, um id de sessão ou qualquer coisa que um atacante gostasse de adivinhar.",
    "O módulo secrets usa a fonte imprevisível do sistema operativo. token_hex faz um código ao acaso, e secrets.choice escolhe de uma lista:",
    "Os valores mudam de cada vez que corre, por isso o exemplo mostra só o comprimento.",
    "Qual é o certo para um código de recuperação de palavra-passe?",
    "random.randint",
    "secrets.token_hex",
    "secrets não se consegue prever a partir de valores anteriores.",
    "Escreve make_code(), que devolve um código de 6 algarismos como string, cada algarismo escolhido com secrets.choice de \"0123456789\". Mostra o comprimento de um código, e se é todo feito de algarismos.",
    "\"\".join(secrets.choice(\"0123456789\") for _ in range(6))",
    "code.isdigit() é True quando todos os carateres são algarismos.",
  ],
};
