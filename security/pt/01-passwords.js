module.exports = {
  source: "14935b5a5365",
  texts: [
    "Segurança é o que acontece quando alguém usa o teu programa de uma forma que não planeaste. Este curso mostra erros comuns correndo-os, e depois a correção. Os exemplos são em Python; o curso de Python ensina o básico, se alguma linha te parecer estranha.",
    "Começa pelas palavras-passe. Se um programa as guarda tal como foram escritas e a sua base de dados é divulgada, todas as contas ficam abertas, e muita gente usa a mesma palavra-passe noutros sítios.",
    "Uma função de hash transforma qualquer texto num código de tamanho fixo. A mesma entrada dá sempre o mesmo código, mas não há forma de transformar o código de volta na entrada:",
    ".encode() transforma texto em bytes, que é o que as funções de hash recebem. [:16] mostra só o início de cada código. Uma letra diferente dá um código completamente diferente.",
    "Por isso, um programa pode guardar o hash, e verificar uma entrada fazendo o hash do que foi escrito e comparando:",
    "O programa nunca mais precisa da palavra-passe verdadeira. A lição 2 mostra porque sha256 simples ainda não chega.",
    "Consegues recuperar a palavra-passe a partir do seu hash?",
    "sim, invertendo-o",
    "não, só podes fazer o hash de palpites e comparar",
    "Um hash só vai num sentido.",
    "Escreve check(password, stored), que devolve True quando o hash sha256 de password é igual a stored. Põe em stored o hash de \"s3cret\", e depois mostra check(\"s3cret\", stored) e check(\"S3cret\", stored).",
    "hashlib.sha256(password.encode()).hexdigest()",
    "O S maiúsculo muda o hash por completo.",
  ],
};
