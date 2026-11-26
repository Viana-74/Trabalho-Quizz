const criarPergunta = (id, pergunta, alternativas, correta, explicacao) => ({
  id,
  pergunta,
  alternativas: alternativas.map((texto, indice) => ({
    id: String.fromCharCode(97 + indice),
    texto,
  })),
  correta,
  explicacao,
});

const perguntasHistoria = [
  criarPergunta('historia-01', 'Em que ano ocorreu a Independência do Brasil?', ['1789', '1822', '1889', '1500'], 'b', 'A Independência do Brasil foi proclamada em 7 de setembro de 1822.'),
  criarPergunta('historia-02', 'Qual civilização construiu Machu Picchu?', ['Asteca', 'Maia', 'Inca', 'Olmeca'], 'c', 'Machu Picchu é uma antiga cidade construída pelo Império Inca.'),
  criarPergunta('historia-03', 'Quem foi o primeiro imperador do Brasil?', ['Dom Pedro I', 'Dom Pedro II', 'Deodoro da Fonseca', 'Getúlio Vargas'], 'a', 'Dom Pedro I foi o primeiro imperador do Brasil, de 1822 a 1831.'),
  criarPergunta('historia-04', 'A Revolução Francesa começou em qual ano?', ['1776', '1815', '1789', '1848'], 'c', 'A Revolução Francesa começou em 1789.'),
  criarPergunta('historia-05', 'Qual muro caiu em 1989, tornando-se símbolo do fim da divisão da Alemanha?', ['Muro de Adriano', 'Muro de Berlim', 'Muralha da China', 'Muro de Varsóvia'], 'b', 'A queda do Muro de Berlim ocorreu em novembro de 1989.'),
  criarPergunta('historia-06', 'Qual navegador português chegou ao território que hoje é o Brasil em 1500?', ['Vasco da Gama', 'Fernão de Magalhães', 'Pedro Álvares Cabral', 'Bartolomeu Dias'], 'c', 'A expedição comandada por Pedro Álvares Cabral chegou à costa em abril de 1500.'),
  criarPergunta('historia-07', 'Em qual país começou a Revolução Industrial?', ['França', 'Inglaterra', 'Alemanha', 'Itália'], 'b', 'A Revolução Industrial teve início na Inglaterra, no século XVIII.'),
  criarPergunta('historia-08', 'Qual tratado encerrou oficialmente a Primeira Guerra Mundial entre a Alemanha e os Aliados?', ['Tratado de Versalhes', 'Tratado de Tordesilhas', 'Tratado de Paris', 'Tratado de Utrecht'], 'a', 'O Tratado de Versalhes foi assinado em 1919.'),
  criarPergunta('historia-09', 'Quem liderou a luta pela independência da Índia por meio da resistência não violenta?', ['Nelson Mandela', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Martin Luther King Jr.'], 'b', 'Mahatma Gandhi tornou-se uma das principais lideranças do movimento de independência indiano.'),
  criarPergunta('historia-10', 'Em que ano foi proclamada a República no Brasil?', ['1822', '1888', '1889', '1930'], 'c', 'A Proclamação da República ocorreu em 15 de novembro de 1889.'),
];

export default perguntasHistoria;
