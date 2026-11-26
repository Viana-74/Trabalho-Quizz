# Quiz Retrô

Desenvolvedores: Adriano Viana Dama 28326260

Aplicativo de quiz feito com Expo + React Native. A navegação mantém o React Navigation que já existia no ZIP original, e `App.js` continua sendo o ponto de entrada do projeto.

## Como iniciar

```bash
npm install
npx expo start
```

Para abrir no navegador:

```bash
npx expo start --web
```

## Estrutura

```text
App.js
componentes/       Botões e cabeçalhos reutilizáveis
data/              Bancos de perguntas, configuração e persistência
  arte.js
  historia.js
  informatica.js
  categorias.js
  configuracao.js
  QuizContext.js
  perguntasEfetivas.js
  PreferenciasContext.js
telas/             Uma tela por etapa do aplicativo
  Inicio.js
  Menu.js
  Opcoes.js
  JogoRapido.js
  Personalizado.js
  Temas.js
  Quiz.js
  Resultado.js
  Biblioteca.js
  NovaCategoria.js
  EditorQuestao.js
css/               Estilos separados por tela/componente
  jogoRapido.js
  personalizado.js
utils/             Funções auxiliares
  teclado.js
  embaralhar.js
  partidasRapidas.js
  partidasPersonalizadas.js
  regrasPartida.js
  telaCheia.js
```

## Regras do quiz

- Cada categoria pronta começa com 10 perguntas.
- No modo normal, cada acerto vale 10 pontos.
- No modo normal, responder em até 5 segundos concede mais 10 pontos de bônus (20 no total pelo acerto rápido).
- Resposta incorreta vale zero ponto; nas dificuldades personalizadas com vidas (Hardcore e Ultramaster), também consome uma vida.
- O resultado mostra pontos, acertos, erros, precisão, bônus de rapidez, tempo médio e revisão das respostas.
- No modo personalizado, a dificuldade é escolhida antes da categoria. Cada partida usa uma única categoria e todas as perguntas disponíveis nela.


## Controles por teclado (Web/PC)

Na tela **Opções**, escolha entre o esquema **WASD** e as **setas**. A preferência é salva localmente com AsyncStorage.

- Nos menus verticais, use **W/S** ou **↑/↓**, conforme o esquema escolhido, e **Enter ou Espaço** para confirmar.
- Na tela inicial, **Enter ou Espaço** também ativa o PRESS START.
- Durante as perguntas, use **W/S** ou **↑/↓** para selecionar uma alternativa; **Enter ou Espaço** confirma a seleção.
- As teclas **1 a 8** respondem diretamente às alternativas A a H. O teclado numérico também é aceito.
- Os atalhos globais não são executados enquanto um campo de texto está em foco e ignoram eventos de tecla repetidos.
- No Android/iOS, os atalhos globais não são registrados; os controles de toque continuam disponíveis.


## Jogo Rápido (Etapa 5)

A opção **JOGO RÁPIDO** do menu abre duas modalidades:

- **Categoria Aleatória:** sorteia uma categoria que tenha pelo menos 10 perguntas disponíveis e seleciona 10 questões sem repetir. Categorias vazias ou com menos de 10 perguntas não entram no sorteio.
- **Perguntas Aleatórias:** monta uma partida de 10 questões a partir de pelo menos duas categorias com conteúdo. A seleção reserva ao menos uma pergunta por categoria participante antes de completar as vagas, garantindo que a partida seja realmente mista.

As duas modalidades consideram perguntas adicionadas pelo jogador e respeitam as perguntas removidas, pois usam o banco efetivo fornecido por `QuizContext`. Se não houver conteúdo suficiente, o aplicativo informa quantas perguntas faltam ou quantas categorias precisam ter conteúdo, sem iniciar uma partida incompleta. Ao sair do quiz ou escolher jogar novamente, o jogador retorna ao seletor do Jogo Rápido.

## Partida personalizada e progressão por dificuldade

A opção **PERSONALIZADO** segue uma progressão inspirada em jogos de seleção de músicas e dificuldade:

1. Primeiro, o jogador escolhe uma dificuldade: **Fácil**, **Normal**, **Hardcore** ou **Ultramaster**.
2. Depois, escolhe uma única categoria para jogar. O banco completo daquela categoria é usado na partida.
3. Cada categoria-base mantém conclusão e estrelas separadas para cada dificuldade.
4. As categorias criadas pelo jogador também podem ser jogadas e recebem estrelas, mas não contam para desbloquear o modo aleatório.
5. O **Aleatório** é liberado somente quando todas as categorias-base (Arte, História e Informática) forem concluídas na dificuldade atual. A conclusão de uma dificuldade não libera o Aleatório nas outras.
6. O Aleatório reúne **15 perguntas** das categorias-base, reservando pelo menos uma questão de cada categoria disponível antes de completar as demais vagas.

O progresso é salvo em `progressoPersonalizado`, dentro do armazenamento local já utilizado pelo `QuizContext`. Uma categoria só é marcada como concluída quando todas as perguntas da partida forem respondidas; perder todas as vidas no meio da partida não conta como conclusão.

### Regras das dificuldades personalizadas

Os valores ficam centralizados em `data/configuracao.js`:

| Dificuldade | Tempo por pergunta | Vidas | Pontos por acerto |
|---|---:|---:|---:|
| Fácil | 30 segundos | Sem limite | 10 |
| Normal | 20 segundos | Sem limite | 10 + bônus de 10 pontos em até 5 segundos |
| Hardcore | 10 segundos | 3 | 30 |
| Ultramaster | 50 segundos para a partida inteira (cronômetro contínuo) | 1 | 50 |

No Ultramaster, os 50 segundos começam após a abertura da primeira pergunta e continuam correndo durante as respostas, a exibição dos feedbacks, a passagem entre perguntas e o modal de pausa/saída. Errar ou deixar o tempo total acabar encerra a partida, pois há apenas uma vida. As partidas dos outros fluxos (Jogo Rápido e Temas) preservam o comportamento clássico sem limite de tempo.

Todas as telas usam a mesma moldura central amarela com sombra vermelha e o fundo arcade contínuo. Os ícones decorativos laterais são estáticos e discretos; a navegação usa transição lateral, e botões e itens interativos afundam ao toque. Respostas certas e erradas recebem um flash de cor e uma animação de impacto.

### Estrelas e classificação

A classificação de cada categoria usa a precisão da partida concluída e mantém o melhor resultado obtido naquela dificuldade:

| Precisão | Estrelas |
|---|---:|
| Menos de 40% | 0 |
| 40% a 59% | 1 |
| 60% a 74% | 2 |
| 75% a 84% | 3 |
| 85% a 94% | 4 |
| 95% a 100% | 5 |

As estrelas aparecem no menu principal (melhor classificação entre dificuldades), nos cartões de categoria (classificação da dificuldade selecionada) e na tela de resultado, com animação individual. Concluir uma categoria com zero estrelas ainda conta para o desbloqueio do Aleatório.

Na Web/PC, a tela **CATEGORIAS** também pode ser percorrida e acionada pelo teclado: `W/S` ou `↑/↓` navega; `Enter` ou `Espaço` ativa a ação selecionada; `Esc` retorna. O foco percorre abrir/fechar categoria, adicionar pergunta, excluir categoria personalizada e remover perguntas.

## Como os bancos funcionam

Cada categoria tem seu próprio arquivo em `data/`. Uma questão segue este formato:

```js
{
  id: 'arte-11',
  pergunta: 'Enunciado da pergunta?',
  alternativas: [
    { id: 'a', texto: 'Primeira alternativa' },
    { id: 'b', texto: 'Segunda alternativa' },
    { id: 'c', texto: 'Terceira alternativa' },
    { id: 'd', texto: 'Quarta alternativa' },
  ],
  correta: 'b',
  explicacao: 'Texto opcional exibido depois da resposta.',
}
```

Para incluir uma nova pergunta fixa no projeto, adicione um objeto ao arquivo da categoria correspondente. Os identificadores das perguntas devem ser únicos.

## Categorias e editor de perguntas (Etapa 7)

A tela **Categorias** concentra a organização dos bancos:

- O botão **+** cria uma categoria personalizada.
- A engrenagem ativa/desativa o **modo de gerenciamento**.
- Cada categoria pode ser aberta para consultar suas perguntas e recebe a identificação **categoria original** ou **criada por você**.
- É possível adicionar perguntas a qualquer categoria, original ou personalizada.
- No modo de gerenciamento, o **X** permite excluir categorias personalizadas, sempre com confirmação. Categorias originais são protegidas.
- No modo de gerenciamento, o **lápis** abre o editor de qualquer pergunta, inclusive das categorias originais.
- O **X** ao lado de cada pergunta remove aquela questão após confirmação.
- Na Web/PC, a navegação continua funcionando por WASD ou setas; Enter e Espaço confirmam, e Esc sai do gerenciamento antes de voltar à tela anterior.

O editor carrega os dados atuais da pergunta: enunciado, alternativas, resposta correta e explicação. Ao salvar, substitui a versão efetiva daquela pergunta sem alterar o arquivo original.

## Persistência e proteção dos bancos originais

As mudanças feitas no aplicativo são guardadas localmente com AsyncStorage. O estado persistido separa os grupos de conteúdo e o progresso do jogador:

- `categoriasPersonalizadas`: categorias criadas pelo jogador;
- `perguntasAdicionadas`: perguntas novas por categoria;
- `perguntasRemovidas`: identificadores de perguntas que devem ficar ocultas;
- `perguntasEditadas`: alterações por identificador, aplicadas por cima da pergunta original ou adicionada;
- `progressoPersonalizado`: conclusão, melhor precisão, partidas concluídas e estrelas por categoria e dificuldade.

Assim, os arquivos `data/arte.js`, `data/historia.js` e `data/informatica.js` permanecem intactos. Dados gravados em versões anteriores são carregados com valores padrão para os novos campos, sem exigir que o usuário apague seu armazenamento local.

## Instalação de dependências

O projeto declara a fonte `Press Start 2P` (`@expo-google-fonts/press-start-2p`) e o `expo-font`, usados pelo `App.js`. Depois de atualizar o projeto, rode `npm install` na pasta raiz e inicie com `npx expo start -c` para limpar o cache do Metro.

## Opções e persistência (Etapa 8)

A tela **OPÇÕES** reúne as preferências de controle e exibição:

- O jogador pode selecionar o esquema **WASD** ou **SETAS**. A escolha é persistida localmente com AsyncStorage e continua sendo usada pelos menus e pelo quiz.
- Preferências antigas que armazenavam apenas o texto `wasd` ou `setas` são reconhecidas e migradas automaticamente para o novo registro JSON, sem exigir que o usuário limpe os dados locais.
- Na versão Web, o botão **TELA CHEIA** usa a Fullscreen API do navegador, detecta quando o jogador sai pelo `Esc` e trata navegadores sem suporte ou que recusam a solicitação.
- A preferência de tela cheia também é salva. Por segurança, os navegadores exigem uma ação explícita do usuário para entrar em tela cheia; por isso, após reabrir o aplicativo, é necessário clicar novamente no botão. A preferência salva permanece indicada na tela.
- Em Android/iOS, a alternativa é o **modo imersivo**: `expo-status-bar` oculta a barra de status do sistema e restaura sua visibilidade ao desativar. A barra de navegação do sistema pode continuar visível; nenhuma API exclusiva do navegador é chamada.
- Na tela Opções, a navegação por teclado percorre WASD, SETAS e, na Web, a ação de tela cheia. **Enter ou Espaço** confirma; **Esc** retorna.

## Encerramento de partida com confirmação (Etapa 9)

Durante o quiz, o botão **Encerrar partida** abre um modal arcade com duas ações:

- **Continuar jogando:** fecha o modal e mantém a pergunta, a alternativa selecionada, as respostas já registradas, a pontuação e as vidas. O cronômetro da pergunta fica pausado enquanto a confirmação está aberta e retoma sem contabilizar esse intervalo.
- **Encerrar partida:** confirma a saída e retorna à tela anterior no fluxo atual (Temas, Jogo Rápido ou Personalizado). O estado local da partida é descartado ao sair do quiz.

A saída também é protegida por `usePreventRemove`, cobrindo ações de navegação que removeriam a tela, como Voltar e gestos de retorno compatíveis. A confirmação usa um modal próprio do React Native, com aparência consistente na Web e em Android/iOS. No Android, o botão Voltar enquanto o modal está aberto fecha a confirmação e continua a partida.

Na Web, **Enter ou Espaço** confirma a ação destacada, **W/S** ou **↑/↓** alterna entre continuar e encerrar, e **Esc** cancela a confirmação. O foco inicial é **Continuar jogando**, para evitar que um Enter acidental descarte a partida. Cliques repetidos são ignorados durante o encerramento.

A navegação automática para **Resultado** ao concluir normalmente o quiz ou ao perder a última vida em uma dificuldade com vidas continua funcionando sem abrir o modal de saída.


## Transição de abertura da partida (Etapa 10)

Cada nova partida inicia com uma abertura arcade antes de revelar a primeira pergunta:

1. A tela mostra **PREPARAR...**.
2. O texto cruza para **RESPONDA!** por meio de um crossfade.
3. A cobertura da transição desaparece em fade, revelando a primeira pergunta.
4. Só depois do fim da animação o relógio da primeira pergunta é iniciado. Assim, a abertura não consome o tempo da partida nem o limite da dificuldade selecionada.

A transição roda uma única vez quando a tela de uma nova partida é montada; ela não se repete ao avançar para as perguntas seguintes. Uma nova partida, inclusive ao jogar novamente, recebe uma nova abertura. As durações ficam centralizadas em `data/configuracao.js`, na propriedade `transicao`.
