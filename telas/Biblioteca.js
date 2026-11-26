import { useEffect, useMemo, useRef, useState } from 'react';
import PressableArcade from '../componentes/PressableArcade';
import { ScrollView, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import { useQuizData } from '../data/QuizContext';
import { usePreferencias } from '../data/PreferenciasContext';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';
import BotaoRetro from '../componentes/BotaoRetro';
import CabecalhoRetro from '../componentes/CabecalhoRetro';
import compartilhado from '../css/compartilhado';
import cores from '../css/cores';
import estilos from '../css/biblioteca';
import alerta from '../utils/alerta';
import { aoPassarMouse, modoTecladoAtivo } from '../utils/modoEntrada';

export default function Biblioteca({ navigation }) {
  const {
    categorias,
    obterPerguntas,
    removerPergunta,
    removerCategoria,
  } = useQuizData();
  const { esquemaTeclado } = usePreferencias();
  const focada = useIsFocused();
  const [abertas, setAbertas] = useState([]);
  const [modoGerenciamento, setModoGerenciamento] = useState(false);
  const [foco, setFoco] = useState('criar');
  const scrollRef = useRef(null);
  const layoutsRef = useRef({});

  const itens = useMemo(() => {
    const lista = [
      { chave: 'criar', tipo: 'criar', linha: 'topo' },
      { chave: 'gerenciar', tipo: 'gerenciar', linha: 'topo' },
    ];

    categorias.forEach((categoria) => {
      lista.push({ chave: `categoria:${categoria.id}`, tipo: 'categoria', categoria, linha: `cat:${categoria.id}` });
      lista.push({ chave: `adicionar:${categoria.id}`, tipo: 'adicionar', categoria, linha: `acoes:${categoria.id}` });

      if (modoGerenciamento && categoria.personalizada) {
        lista.push({ chave: `excluir:${categoria.id}`, tipo: 'excluir', categoria, linha: `acoes:${categoria.id}` });
      }

      if (abertas.includes(categoria.id)) {
        obterPerguntas(categoria.id).forEach((pergunta) => {
          if (modoGerenciamento) {
            lista.push({ chave: `editar:${categoria.id}:${pergunta.id}`, tipo: 'editar', categoria, pergunta, linha: `perg:${categoria.id}:${pergunta.id}` });
            lista.push({ chave: `remover:${categoria.id}:${pergunta.id}`, tipo: 'remover', categoria, pergunta, linha: `perg:${categoria.id}:${pergunta.id}` });
          }
        });
      }
    });

    lista.push({ chave: 'voltar', tipo: 'voltar', linha: 'voltar' });
    return lista;
  }, [categorias, abertas, modoGerenciamento, obterPerguntas]);

  // Agrupa os itens pelas linhas visuais da tela: W/S trocam de linha, A/D andam dentro dela.
  const linhas = useMemo(() => {
    const grupos = [];
    itens.forEach((item) => {
      const ultimo = grupos[grupos.length - 1];
      if (ultimo && ultimo.id === item.linha) ultimo.itens.push(item);
      else grupos.push({ id: item.linha, itens: [item] });
    });
    return grupos.map((grupo) => grupo.itens);
  }, [itens]);

  useEffect(() => {
    if (!itens.some((item) => item.chave === foco)) {
      setFoco('gerenciar');
    }
  }, [itens, foco]);

  useEffect(() => {
    // Só acompanha o foco com scroll quando ele veio do teclado; com o mouse a tela fica parada.
    if (!modoTecladoAtivo()) return;
    if (foco === 'criar' || foco === 'gerenciar') {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    if (foco === 'voltar') {
      scrollRef.current?.scrollToEnd({ animated: true });
      return;
    }

    const itemFocado = itens.find((item) => item.chave === foco);
    const categoriaId = itemFocado?.categoria?.id || foco.split(':')[1];
    const y = layoutsRef.current[`categoria:${categoriaId}`];
    if (Number.isFinite(y)) {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 90), animated: true });
    }
  }, [foco, itens]);

  // Coluna desejada ao mudar de linha com W/S (assim "+ ADICIONAR" continua na coluna 2 se houver).
  const colunaRef = useRef(0);

  function focar(chave) {
    const linha = linhas.find((grupo) => grupo.some((item) => item.chave === chave));
    if (linha) colunaRef.current = linha.findIndex((item) => item.chave === chave);
    setFoco(chave);
  }

  function alternar(id) {
    setAbertas((atuais) => atuais.includes(id)
      ? atuais.filter((item) => item !== id)
      : [...atuais, id]);
  }

  function confirmarRemocaoPergunta(categoriaId, pergunta) {
    alerta(
      'Remover pergunta?',
      'Ela deixará de aparecer nos próximos quizzes desta categoria. Essa ação não altera os arquivos originais do projeto.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await removerPergunta(categoriaId, pergunta.id);
              setFoco(`categoria:${categoriaId}`);
            } catch (erro) {
              alerta('Não foi possível remover', erro?.message || 'Tente novamente.');
            }
          },
        },
      ],
    );
  }

  function confirmarRemocaoCategoria(categoria) {
    if (!categoria.personalizada) return;
    alerta(
      'Excluir categoria?',
      `A categoria "${categoria.nome}" e suas perguntas criadas por você serão removidas. As categorias originais não podem ser excluídas.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await removerCategoria(categoria.id);
              setFoco('gerenciar');
            } catch (erro) {
              alerta('Não foi possível excluir', erro?.message || 'Tente novamente.');
            }
          },
        },
      ],
    );
  }

  function abrirEditor(categoria, pergunta = null) {
    navigation.navigate('EditorQuestao', {
      categoriaId: categoria.id,
      categoriaNome: categoria.nome,
      ...(pergunta ? { perguntaId: pergunta.id } : {}),
    });
  }

  function executar(item) {
    if (!item) return;
    focar(item.chave);

    if (item.tipo === 'criar') {
      navigation.navigate('NovaCategoria');
    } else if (item.tipo === 'gerenciar') {
      setModoGerenciamento((atual) => !atual);
      setFoco('gerenciar');
    } else if (item.tipo === 'categoria') {
      alternar(item.categoria.id);
    } else if (item.tipo === 'adicionar') {
      abrirEditor(item.categoria);
    } else if (item.tipo === 'excluir') {
      confirmarRemocaoCategoria(item.categoria);
    } else if (item.tipo === 'editar') {
      abrirEditor(item.categoria, item.pergunta);
    } else if (item.tipo === 'remover') {
      confirmarRemocaoPergunta(item.categoria.id, item.pergunta);
    } else if (item.tipo === 'voltar') {
      navigation.goBack();
    }
  }

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    const wasd = esquemaTeclado === 'wasd';
    const ehTecla = (minuscula, seta) => (wasd
      ? tecla === minuscula || tecla === minuscula.toUpperCase()
      : tecla === seta);
    const indiceLinha = Math.max(0, linhas.findIndex((grupo) => grupo.some((item) => item.chave === foco)));
    const linhaAtual = linhas[indiceLinha];
    const colunaAtual = Math.max(0, linhaAtual.findIndex((item) => item.chave === foco));

    if (tecla === 'Escape') {
      if (modoGerenciamento) {
        setModoGerenciamento(false);
        setFoco('gerenciar');
      } else {
        navigation.goBack();
      }
      return true;
    }

    // W / S (ou ↑ / ↓): sobem e descem entre as linhas.
    const sobe = ehTecla('w', 'ArrowUp');
    const desce = ehTecla('s', 'ArrowDown');
    if (sobe || desce) {
      const novaLinha = linhas[(indiceLinha + (desce ? 1 : linhas.length - 1)) % linhas.length];
      const coluna = Math.min(colunaRef.current, novaLinha.length - 1);
      setFoco(novaLinha[coluna].chave);
      return true;
    }

    // A / D (ou ← / →): andam para os lados, dentro da mesma linha.
    const esquerda = ehTecla('a', 'ArrowLeft');
    const direita = ehTecla('d', 'ArrowRight');
    if (esquerda || direita) {
      if (linhaAtual.length > 1) {
        const novaColuna = (colunaAtual + (direita ? 1 : linhaAtual.length - 1)) % linhaAtual.length;
        colunaRef.current = novaColuna;
        setFoco(linhaAtual[novaColuna].chave);
      }
      return true;
    }

    if (tecla === 'Enter') {
      executar(linhaAtual[colunaAtual]);
      return true;
    }
    return false;
  }

  useAtalhosTeclado(tratarTecla, focada);

  function estiloAcao(chave) {
    return foco === chave ? estilos.acaoPequenaSelecionada : undefined;
  }

  return (
    <ScrollView ref={scrollRef} style={compartilhado.tela} contentContainerStyle={compartilhado.scroll}>
      <CabecalhoRetro
        titulo="Categorias"
        descricao="Explore os bancos de perguntas. Use o gerenciamento para editar ou remover questões e organizar suas categorias."
        onVoltar={() => navigation.goBack()}
      />

      <View style={estilos.acoesTopo}>
        <PressableArcade
          onPress={() => navigation.navigate('NovaCategoria')}
          onHoverIn={aoPassarMouse(() => focar('criar'))}
          onFocus={() => focar('criar')}
          accessibilityRole="button"
          accessibilityLabel="Criar nova categoria"
          style={[estilos.botaoTopo, foco === 'criar' && estilos.botaoTopoFocado]}
        >
          <Text style={estilos.botaoTopoTexto}>+</Text>
          <Text style={estilos.botaoTopoLegenda}>NOVA CATEGORIA</Text>
        </PressableArcade>
        <PressableArcade
          onPress={() => executar({ chave: 'gerenciar', tipo: 'gerenciar' })}
          onHoverIn={aoPassarMouse(() => focar('gerenciar'))}
          onFocus={() => focar('gerenciar')}
          accessibilityRole="button"
          accessibilityState={{ checked: modoGerenciamento }}
          accessibilityLabel={modoGerenciamento ? 'Sair do gerenciamento' : 'Entrar no gerenciamento'}
          style={[estilos.botaoTopo, modoGerenciamento && estilos.botaoTopoAtivo, foco === 'gerenciar' && estilos.botaoTopoFocado]}
        >
          <Text style={estilos.botaoTopoTexto}>⚙</Text>
          <Text style={estilos.botaoTopoLegenda}>{modoGerenciamento ? 'CONCLUIR' : 'GERENCIAR'}</Text>
        </PressableArcade>
      </View>

      {modoGerenciamento ? (
        <Text style={estilos.avisoGerenciamento}>
          MODO DE GERENCIAMENTO: use o lápis para editar e o X para remover. Categorias originais são protegidas.
        </Text>
      ) : null}

      {categorias.map((categoria) => {
        const perguntas = obterPerguntas(categoria.id);
        const aberta = abertas.includes(categoria.id);
        const chaveCategoria = `categoria:${categoria.id}`;
        const chaveAdicionar = `adicionar:${categoria.id}`;
        const chaveExcluir = `excluir:${categoria.id}`;

        return (
          <View
            key={categoria.id}
            onLayout={(evento) => { layoutsRef.current[chaveCategoria] = evento.nativeEvent.layout.y; }}
            style={[estilos.categoria, foco === chaveCategoria && estilos.categoriaFocada]}
          >
            <View style={estilos.categoriaTopo}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.categoriaNome}>{categoria.nome}</Text>
                <Text style={estilos.categoriaInfo}>
                  {perguntas.length} questões • {categoria.personalizada ? 'criada por você' : 'categoria original'}
                </Text>
              </View>
              <PressableArcade
                onPress={() => alternar(categoria.id)}
                onHoverIn={aoPassarMouse(() => focar(chaveCategoria))}
                onFocus={() => focar(chaveCategoria)}
                accessibilityRole="button"
                accessibilityState={{ expanded: aberta }}
                style={[estilos.acaoPequena, estiloAcao(chaveCategoria)]}
              >
                <Text style={estilos.acaoTexto}>{aberta ? 'FECHAR' : 'VER QUESTÕES'}</Text>
              </PressableArcade>
            </View>

            <View style={estilos.acoes}>
              <PressableArcade
                onPress={() => abrirEditor(categoria)}
                onHoverIn={aoPassarMouse(() => focar(chaveAdicionar))}
                onFocus={() => focar(chaveAdicionar)}
                accessibilityRole="button"
                style={[estilos.acaoPequena, estiloAcao(chaveAdicionar)]}
              >
                <Text style={estilos.acaoTexto}>+ ADICIONAR PERGUNTA</Text>
              </PressableArcade>
              {modoGerenciamento && categoria.personalizada ? (
                <PressableArcade
                  onPress={() => confirmarRemocaoCategoria(categoria)}
                  onHoverIn={aoPassarMouse(() => focar(chaveExcluir))}
                  onFocus={() => focar(chaveExcluir)}
                  accessibilityRole="button"
                  accessibilityLabel={`Excluir categoria ${categoria.nome}`}
                  style={[estilos.acaoPequena, estilos.acaoExcluir, estiloAcao(chaveExcluir)]}
                >
                  <Text style={[estilos.acaoTexto, { color: cores.erro }]}>X EXCLUIR CATEGORIA</Text>
                </PressableArcade>
              ) : null}
            </View>

            {aberta ? perguntas.map((pergunta) => {
              const chaveEditar = `editar:${categoria.id}:${pergunta.id}`;
              const chaveRemover = `remover:${categoria.id}:${pergunta.id}`;
              return (
                <View
                  key={pergunta.id}
                  onLayout={(evento) => { layoutsRef.current[chaveEditar] = evento.nativeEvent.layout.y; }}
                  style={estilos.pergunta}
                >
                  <Text style={estilos.perguntaTexto}>{pergunta.pergunta}</Text>
                  {modoGerenciamento ? (
                    <View style={estilos.acoesPergunta}>
                      <PressableArcade
                        onPress={() => abrirEditor(categoria, pergunta)}
                        onHoverIn={aoPassarMouse(() => focar(chaveEditar))}
                        onFocus={() => focar(chaveEditar)}
                        accessibilityRole="button"
                        accessibilityLabel={`Editar pergunta: ${pergunta.pergunta}`}
                        style={[estilos.acaoPergunta, foco === chaveEditar && estilos.acaoPerguntaFocada]}
                      >
                        <Text style={estilos.acaoEditarTexto}>✎</Text>
                      </PressableArcade>
                      <PressableArcade
                        onPress={() => confirmarRemocaoPergunta(categoria.id, pergunta)}
                        onHoverIn={aoPassarMouse(() => focar(chaveRemover))}
                        onFocus={() => focar(chaveRemover)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remover pergunta: ${pergunta.pergunta}`}
                        style={[estilos.acaoPergunta, estilos.acaoRemoverPergunta, foco === chaveRemover && estilos.acaoPerguntaFocada]}
                      >
                        <Text style={estilos.acaoRemoverTexto}>X</Text>
                      </PressableArcade>
                    </View>
                  ) : null}
                </View>
              );
            }) : null}
          </View>
        );
      })}

      <Text style={[compartilhado.subtitulo, { marginTop: 0, marginBottom: 16 }]}>
        As perguntas originais permanecem nos arquivos da pasta data. Edições, adições e remoções são salvas localmente sem sobrescrever esses arquivos.
      </Text>
      <BotaoRetro
        titulo="Voltar"
        onPress={() => navigation.goBack()}
        onFocus={() => focar('voltar')}
        style={foco === 'voltar' ? estilos.botaoFocado : undefined}
      />
      <Text style={estilos.dicaTeclado}>
        {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'} LINHAS • {esquemaTeclado === 'wasd' ? 'A / D' : '← / →'} LADOS • ENTER / ESPAÇO ATIVA • ESC VOLTA
      </Text>
    </ScrollView>
  );
}
