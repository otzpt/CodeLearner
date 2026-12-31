module.exports = {
  source: "34e9bca34697",
  texts: [
    "sha256 simples tem dois problemas. A mesma palavra-passe dá o mesmo hash: um atacante que descubra uma vê todas as outras pessoas que a usaram. E é rápido: uma placa gráfica consegue tentar milhares de milhões de palpites por segundo.",
    "Um salt resolve o primeiro: um valor ao acaso, guardado ao lado de cada hash e misturado nele, para palavras-passe iguais darem hashes diferentes:",
    "os.urandom(16) são 16 bytes ao acaso. b\"...\" é texto escrito diretamente como bytes.",
    "Um hash lento resolve o segundo. hashlib.scrypt foi feito para gastar tempo e memória, por isso cada palpite também custa ao atacante. O salt é guardado com o resultado:",
    "n, r e p definem quanto trabalho dá cada hash.",
    "Compara segredos com hmac.compare_digest em vez de ==. == para no primeiro byte diferente, por isso o tempo que demora pode dar uma pista de quanto estava certo. compare_digest demora sempre o mesmo:",
    "Porquê juntar um salt?",
    "para o hash ficar mais curto",
    "para palavras-passe iguais não darem hashes iguais",
    "O salt ao acaso de cada utilizador torna o seu hash único.",
    "Escreve hash_password(password, salt) com hashlib.scrypt (n=2**14, r=8, p=1) e verify(password, salt, stored) usando hmac.compare_digest. Com um salt ao acaso de 16 bytes, guarda o hash de \"letmein\", e depois mostra verify(\"letmein\", salt, stored) e verify(\"letmeout\", salt, stored).",
    "hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)",
    "verify devolve hmac.compare_digest(hash_password(password, salt), stored)",
  ],
};
