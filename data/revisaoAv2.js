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

// Banco de questões da Revisão AV2 (desenvolvimento mobile com React Native e Expo).
// Cada questão pode ser adicionada ou removida sem precisar alterar os componentes das telas.
const perguntasRevisaoAv2 = [
  criarPergunta(
    'revisao-av2-01',
    'Qual é a finalidade do Node.js?',
    [
      'Criar o visual das telas de um aplicativo móvel',
      'Executar código JavaScript fora do navegador, como em servidores e ferramentas de desenvolvimento',
      'Compilar aplicativos diretamente para Android e iOS',
      'Armazenar dados de usuários em um banco de dados',
    ],
    'b',
    'O Node.js é um ambiente de execução que permite rodar JavaScript fora do navegador. Ele é a base de ferramentas como o npm e o Expo.',
  ),
  criarPergunta(
    'revisao-av2-02',
    'Qual é a finalidade de um framework?',
    [
      'Fornecer uma estrutura pronta, com ferramentas e padrões, para acelerar e organizar o desenvolvimento',
      'Traduzir o código-fonte para linguagem de máquina',
      'Substituir a necessidade de uma linguagem de programação',
      'Armazenar e hospedar os arquivos de um projeto na internet',
    ],
    'a',
    'Um framework oferece uma base com estrutura, bibliotecas e convenções, para que o desenvolvedor não precise começar tudo do zero.',
  ),
  criarPergunta(
    'revisao-av2-03',
    'O que faz o comando "npx create-expo-app@latest prova --template blank"?',
    [
      'Inicia o servidor de desenvolvimento do projeto chamado prova',
      'Instala o Node.js na versão mais recente em uma pasta chamada prova',
      'Cria um novo projeto Expo chamado "prova", com a versão mais recente do create-expo-app e um template em branco',
      'Apaga o conteúdo do projeto prova e recria todos os arquivos',
    ],
    'c',
    'O npx executa o create-expo-app sem instalá-lo globalmente. "@latest" usa a versão mais recente, "prova" é o nome da pasta do projeto e "--template blank" cria o projeto sem telas ou exemplos prontos.',
  ),
  criarPergunta(
    'revisao-av2-04',
    'Qual é o comando para criar um aplicativo local usando React Native (com Expo)?',
    [
      'npx expo start',
      'node -v',
      'npm install react-native-app',
      'npx create-expo-app@latest nome-do-app',
    ],
    'd',
    'O comando "npx create-expo-app@latest nome-do-app" cria a estrutura inicial do projeto. Depois, "npx expo start" é usado para executá-lo.',
  ),
  criarPergunta(
    'revisao-av2-05',
    'Qual é a finalidade do React Native?',
    [
      'Criar sites que funcionam somente em navegadores',
      'Gerenciar pacotes e dependências de um projeto',
      'Desenvolver aplicativos móveis para Android e iOS usando JavaScript e React, com uma única base de código',
      'Escrever aplicativos exclusivamente em Kotlin e Swift',
    ],
    'c',
    'O React Native permite criar aplicativos móveis multiplataforma com JavaScript e React, renderizando componentes nativos de cada sistema.',
  ),
  criarPergunta(
    'revisao-av2-06',
    'Qual é a diferença entre usar linguagens de programação nativas e não nativas (multiplataforma)?',
    [
      'A nativa usa uma única base de código para todas as plataformas, e a não nativa exige um código para cada sistema',
      'A nativa é feita especificamente para uma plataforma e tem acesso total aos seus recursos, e a não nativa reaproveita o mesmo código em várias plataformas',
      'A nativa só funciona na web, e a não nativa só funciona em celulares',
      'Não há diferença, pois ambas geram exatamente o mesmo resultado e usam as mesmas ferramentas',
    ],
    'b',
    'O desenvolvimento nativo (Kotlin e Swift) é específico de cada sistema, com melhor desempenho e acesso total aos recursos. O não nativo (como React Native) reaproveita um código em várias plataformas, reduzindo tempo e custo.',
  ),
  criarPergunta(
    'revisao-av2-07',
    'Qual comando é usado para gerenciar a navegação entre as telas (janelas) de um aplicativo React Native?',
    [
      'navigation.navigate()',
      'useState()',
      'npm install',
      'npx expo start',
    ],
    'a',
    'Com o React Navigation, o método navigation.navigate("Tela") leva o usuário a outra tela. O Stack Navigator controla a pilha de telas do aplicativo.',
  ),
  criarPergunta(
    'revisao-av2-08',
    'Para que serve o useState() no React Native?',
    [
      'Para navegar entre telas do aplicativo',
      'Para criar e gerenciar um estado no componente: guarda um valor e, ao ser alterado, atualiza a tela',
      'Para instalar bibliotecas externas no projeto',
      'Para verificar a versão do Node.js instalada',
    ],
    'b',
    'O useState é um Hook que guarda um valor dentro do componente. Quando o valor muda pela função de atualização, o componente é renderizado novamente.',
  ),
  criarPergunta(
    'revisao-av2-09',
    'O que são navegabilidade e usabilidade?',
    [
      'Navegabilidade é a velocidade do processador, e usabilidade é a quantidade de memória do aparelho',
      'Navegabilidade é o design das cores, e usabilidade é a segurança dos dados',
      'Os dois termos significam a mesma coisa: o tempo de carregamento do aplicativo',
      'Navegabilidade é a facilidade de se mover entre telas e seções, e usabilidade é a facilidade e a eficiência de usar o aplicativo',
    ],
    'd',
    'Navegabilidade é o quanto o usuário consegue se locomover pelo aplicativo sem se perder. Usabilidade é o quanto o aplicativo é fácil, eficiente e agradável de usar.',
  ),
  criarPergunta(
    'revisao-av2-10',
    'O que fazem os comandos "node -v" e "npm -v"?',
    [
      'Mostram as versões instaladas do Node.js e do npm, respectivamente',
      'Validam o código do projeto e corrigem erros de sintaxe',
      'Criam uma nova versão do projeto e a enviam para a internet',
      'Atualizam o Node.js e o npm para a versão mais recente',
    ],
    'a',
    'Os comandos exibem as versões instaladas de cada ferramenta e servem para confirmar se o ambiente de desenvolvimento está configurado.',
  ),
  criarPergunta(
    'revisao-av2-11',
    'Qual é a finalidade do NPM?',
    [
      'Executar o aplicativo em um emulador Android',
      'Escrever e editar o código-fonte do projeto',
      'Gerenciar pacotes: instalar, atualizar e remover bibliotecas e dependências de um projeto',
      'Desenhar as interfaces e telas do aplicativo',
    ],
    'c',
    'O npm (Node Package Manager) é o gerenciador de pacotes do Node.js. Ele instala as dependências do projeto, registradas no package.json, e executa scripts.',
  ),
  criarPergunta(
    'revisao-av2-12',
    'O que significa o código "const [nome, setNome] = useState();"?',
    [
      'Cria duas constantes fixas que não podem ser alteradas',
      'Declara um estado "nome" (sem valor inicial) e a função "setNome" para atualizá-lo',
      'Importa a biblioteca "nome" para dentro do projeto',
      'Cria uma navegação entre as telas "nome" e "setNome"',
    ],
    'b',
    'É uma desestruturação de array. "nome" guarda o valor atual do estado, que começa como undefined por não haver valor inicial, e "setNome" é a função usada para alterá-lo.',
  ),
  criarPergunta(
    'revisao-av2-13',
    'O que faz o comando "npx expo start"?',
    [
      'Cria um novo projeto Expo em branco',
      'Instala todas as dependências do projeto',
      'Mostra a versão do Expo instalada no computador',
      'Inicia o servidor de desenvolvimento do Expo, permitindo abrir o aplicativo no celular (Expo Go), no emulador ou no navegador',
    ],
    'd',
    'O comando inicia o servidor de desenvolvimento (Metro bundler) e mostra um QR Code e opções para abrir o app no Expo Go, no emulador ou na web.',
  ),
  criarPergunta(
    'revisao-av2-14',
    'O que é um SDK?',
    [
      'Um conjunto de ferramentas, bibliotecas e documentação para desenvolver aplicações para uma plataforma ou serviço',
      'Um tipo de banco de dados usado por aplicativos móveis',
      'Um aparelho celular usado apenas para testes',
      'Uma linguagem de programação exclusiva do Android',
    ],
    'a',
    'SDK significa Software Development Kit. Ele reúne os recursos necessários para desenvolver, testar e publicar software. O Expo SDK, por exemplo, reúne as bibliotecas do Expo.',
  ),
  criarPergunta(
    'revisao-av2-15',
    'Qual é a diferença entre o Snack e o VS Code?',
    [
      'O Snack é um editor instalado no computador, e o VS Code roda apenas no navegador',
      'O Snack é um editor online do Expo para testes rápidos, sem instalação, e o VS Code é um editor instalado para projetos completos',
      'O Snack serve para criar bancos de dados, e o VS Code para criar imagens',
      'Os dois são idênticos, e o Snack apenas tem outro nome',
    ],
    'b',
    'O Snack roda no navegador e é ideal para experimentar código React Native rapidamente. O VS Code é instalado localmente e atende projetos maiores, com extensões, terminal, Git e gerenciamento de dependências.',
  ),
  criarPergunta(
    'revisao-av2-16',
    'Qual é a diferença entre o React e o React Native?',
    [
      'O React é usado para aplicativos móveis, e o React Native para sites',
      'O React Native é uma linguagem de programação, e o React é um banco de dados',
      'O React cria interfaces para a web (usando elementos como div e p), e o React Native cria interfaces para celulares (usando View e Text)',
      'Não há diferença, pois são o mesmo produto com nomes diferentes',
    ],
    'c',
    'Os dois usam os mesmos conceitos (componentes, estado e props). O React renderiza para o navegador (DOM), e o React Native renderiza componentes nativos de Android e iOS.',
  ),
  criarPergunta(
    'revisao-av2-17',
    'Quais são as linguagens de programação nativas para desenvolver apps Android e iOS?',
    [
      'JavaScript para os dois sistemas',
      'Python para Android e Ruby para iOS',
      'Dart para os dois sistemas',
      'Kotlin (ou Java) para Android e Swift (ou Objective-C) para iOS',
    ],
    'd',
    'No Android, as linguagens nativas são Kotlin (a recomendada) e Java. No iOS são Swift (a mais usada) e Objective-C.',
  ),
];

export default perguntasRevisaoAv2;
