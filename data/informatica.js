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

const perguntasInformatica = [
  criarPergunta('info-01', 'O que significa a sigla CPU?', ['Central Processing Unit', 'Computer Personal Utility', 'Central Program Upload', 'Control Process User'], 'a', 'CPU significa Unidade Central de Processamento.'),
  criarPergunta('info-02', 'Qual destes componentes é utilizado para armazenar dados mesmo com o computador desligado?', ['Memória RAM', 'Cache', 'SSD', 'Registrador'], 'c', 'O SSD é uma unidade de armazenamento não volátil.'),
  criarPergunta('info-03', 'Qual é a principal função de um sistema operacional?', ['Criar páginas da internet', 'Gerenciar o hardware e os recursos do computador', 'Aumentar a velocidade da conexão', 'Substituir o processador'], 'b', 'O sistema operacional gerencia os recursos do dispositivo e permite executar aplicativos.'),
  criarPergunta('info-04', 'Qual linguagem é usada para estruturar o conteúdo de páginas web?', ['HTML', 'SQL', 'Python', 'C'], 'a', 'HTML define a estrutura e o significado do conteúdo de páginas web.'),
  criarPergunta('info-05', 'O que é phishing?', ['Uma peça do computador', 'Um tipo de cabo de rede', 'Uma tentativa de fraude para obter dados', 'Um sistema de compactação'], 'c', 'Phishing é uma fraude que tenta enganar pessoas para obter informações ou acesso.'),
  criarPergunta('info-06', 'Qual combinação representa um byte?', ['4 bits', '8 bits', '16 bits', '32 bits'], 'b', 'Um byte é formado por 8 bits.'),
  criarPergunta('info-07', 'Para que serve um endereço IP?', ['Identificar um dispositivo em uma rede', 'Limpar arquivos temporários', 'Editar imagens', 'Proteger a tela do monitor'], 'a', 'O endereço IP identifica uma interface em uma rede que utiliza o protocolo IP.'),
  criarPergunta('info-08', 'Qual destas opções é um navegador de internet?', ['Linux', 'Firefox', 'Excel', 'Bluetooth'], 'b', 'Firefox é um navegador usado para acessar páginas e serviços da web.'),
  criarPergunta('info-09', 'O que é código-fonte?', ['A energia usada pelo computador', 'O conjunto de instruções escritas de um programa', 'Uma cópia física do monitor', 'Um tipo de memória'], 'b', 'Código-fonte é o conjunto de instruções que compõe um programa.'),
  criarPergunta('info-10', 'Qual extensão é normalmente utilizada em arquivos de imagem PNG?', ['.mp3', '.pdf', '.png', '.exe'], 'c', 'PNG é um formato de imagem rasterizada que utiliza compressão sem perdas.'),
];

export default perguntasInformatica;
