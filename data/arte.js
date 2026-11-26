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

// Banco de questões de Arte. Cada questão pode ser adicionada ou removida
// sem precisar alterar os componentes das telas.
const perguntasArte = [
  criarPergunta('arte-01', 'Quem pintou a obra "Mona Lisa"?', ['Michelangelo', 'Leonardo da Vinci', 'Rafael Sanzio', 'Sandro Botticelli'], 'b', 'A Mona Lisa foi pintada por Leonardo da Vinci.'),
  criarPergunta('arte-02', 'Quem é o autor de "A Noite Estrelada"?', ['Claude Monet', 'Pablo Picasso', 'Vincent van Gogh', 'Salvador Dalí'], 'c', 'A Noite Estrelada é uma das obras mais conhecidas de Vincent van Gogh.'),
  criarPergunta('arte-03', 'Em qual movimento artístico o uso da perspectiva e a valorização da anatomia ganharam destaque?', ['Renascimento', 'Dadaísmo', 'Pop Art', 'Minimalismo'], 'a', 'O Renascimento retomou referências da Antiguidade e valorizou proporção, perspectiva e anatomia.'),
  criarPergunta('arte-04', 'Quem pintou o painel "Guernica"?', ['Joan Miró', 'Pablo Picasso', 'Diego Rivera', 'Edvard Munch'], 'b', 'Picasso criou Guernica em 1937, como resposta ao bombardeio da cidade basca.'),
  criarPergunta('arte-05', 'Qual artista esculpiu a famosa estátua "Davi"?', ['Donatello', 'Auguste Rodin', 'Michelangelo', 'Bernini'], 'c', 'O Davi de Michelangelo foi esculpido entre 1501 e 1504.'),
  criarPergunta('arte-06', 'Claude Monet é associado principalmente a qual movimento?', ['Impressionismo', 'Cubismo', 'Surrealismo', 'Expressionismo'], 'a', 'Monet é uma das figuras centrais do Impressionismo.'),
  criarPergunta('arte-07', 'Qual artista ficou conhecido por obras surrealistas como "A Persistência da Memória"?', ['Salvador Dalí', 'Tarsila do Amaral', 'Candido Portinari', 'Paul Cézanne'], 'a', 'A obra dos relógios derretidos foi pintada por Salvador Dalí.'),
  criarPergunta('arte-08', 'Qual arquiteto brasileiro projetou grande parte dos edifícios cívicos de Brasília?', ['Lina Bo Bardi', 'Oscar Niemeyer', 'Ruy Ohtake', 'Paulo Mendes da Rocha'], 'b', 'Oscar Niemeyer projetou vários dos edifícios mais conhecidos da capital.'),
  criarPergunta('arte-09', 'Quem criou a escultura "O Pensador"?', ['Auguste Rodin', 'Alberto Giacometti', 'Henry Moore', 'Constantin Brâncuși'], 'a', 'O Pensador é uma das esculturas mais reconhecidas de Auguste Rodin.'),
  criarPergunta('arte-10', 'A Semana de Arte Moderna de 1922 aconteceu em qual cidade brasileira?', ['Rio de Janeiro', 'Salvador', 'São Paulo', 'Belo Horizonte'], 'c', 'A Semana de 22 foi realizada no Theatro Municipal de São Paulo.'),
];

export default perguntasArte;
