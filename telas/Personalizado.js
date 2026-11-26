import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PressableArcade from '../componentes/PressableArcade';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import { useQuizData } from '../data/QuizContext';
import { CONFIGURACAO_QUIZ } from '../data/configuracao';
import { usePreferencias } from '../data/PreferenciasContext';
import { criarPartidaAleatoriaCategoriasBase, criarPartidaPersonalizada } from '../utils/partidasPersonalizadas';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';
import CabecalhoRetro from '../componentes/CabecalhoRetro';
import BotaoRetro from '../componentes/BotaoRetro';
import compartilhado from '../css/compartilhado';
import cores from '../css/cores';
import estilos from '../css/personalizado';
import alerta from '../utils/alerta';
import { aoPassarMouse, modoTecladoAtivo } from '../utils/modoEntrada';

const MODOS = [
  {
    id: 'facil',
    titulo: 'FÁCIL',
    descricao: `${CONFIGURACAO_QUIZ.dificuldades.facil.tempoLimiteSegundos} segundos por pergunta, sem perder vidas. ${CONFIGURACAO_QUIZ.dificuldades.facil.pontosPorAcerto} pontos por acerto.`,
    detalhe: 'PARA COMEÇAR COM CALMA',
    cor: '#55B979',
  },
  {
    id: 'normal',
    titulo: 'NORMAL',
    descricao: `${CONFIGURACAO_QUIZ.dificuldades.normal.tempoLimiteSegundos} segundos por pergunta. ${CONFIGURACAO_QUIZ.dificuldades.normal.pontosPorAcerto} pontos por acerto e bônus de rapidez preservado.`,
    detalhe: 'O DESAFIO EQUILIBRADO',
    cor: '#4C6FFF',
  },
  {
    id: 'hardcore',
    titulo: 'HARDCORE',
    descricao: `${CONFIGURACAO_QUIZ.dificuldades.hardcore.vidasIniciais} vidas • ${CONFIGURACAO_QUIZ.dificuldades.hardcore.tempoLimiteSegundos} segundos por pergunta • ${CONFIGURACAO_QUIZ.dificuldades.hardcore.pontosPorAcerto} pontos por acerto.`,
    detalhe: 'MAIOR RISCO • MAIOR PONTUAÇÃO',
    cor: '#E69A35',
  },
  {
    id: 'ultramaster',
    titulo: 'ULTRAMASTER',
    descricao: `${CONFIGURACAO_QUIZ.dificuldades.ultramaster.vidasIniciais} vida • ${CONFIGURACAO_QUIZ.dificuldades.ultramaster.tempoLimiteSegundos} segundos para a partida inteira, sem parar • ${CONFIGURACAO_QUIZ.dificuldades.ultramaster.pontosPorAcerto} pontos por acerto.`,
    detalhe: 'SÓ PARA QUEM DOMINA O JOGO',
    cor: '#D94B55',
  },
];

function textoEstrelas(quantidade) {
  return `${'★'.repeat(quantidade)}${'☆'.repeat(5 - quantidade)}`;
}

export default function Personalizado({ navigation }) {
  const { categorias, obterPerguntas, progressoPersonalizado } = useQuizData();
  const { esquemaTeclado } = usePreferencias();
  const focada = useIsFocused();
  const [etapa, setEtapa] = useState('dificuldade');
  const [modo, setModo] = useState(null);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(null);
  const [indiceTeclado, setIndiceTeclado] = useState(0);
  const navegandoRef = useRef(false);
  const scrollRef = useRef(null);
  const layoutsRef = useRef({});

  useFocusEffect(useCallback(() => {
    navegandoRef.current = false;
  }, []));

  const categoriasBase = useMemo(
    () => categorias.filter((categoria) => !categoria.personalizada),
    [categorias],
  );
  const progressoModo = progressoPersonalizado?.[modo] || {};
  const categoriasConcluidas = categoriasBase.filter(
    (categoria) => progressoModo[categoria.id]?.concluida,
  ).length;
  const aleatorioLiberado = categoriasBase.length > 0 && categoriasConcluidas === categoriasBase.length;
  const totalDisponivelAleatorio = useMemo(() => categoriasBase.reduce(
    (total, categoria) => total + categoria.quantidade,
    0,
  ), [categoriasBase]);
  const aleatorioDisponivel = totalDisponivelAleatorio >= CONFIGURACAO_QUIZ.perguntasAleatoriasPersonalizado;
  const categoriaAtual = categorias.find((categoria) => categoria.id === categoriaSelecionada);
  const indiceAleatorio = categorias.length;
  const indiceIniciar = categorias.length + (aleatorioLiberado ? 1 : 0);
  const indiceVoltar = indiceIniciar + 1;
  const indiceBiblioteca = indiceVoltar + 1;
  const totalOpcoesCategorias = indiceBiblioteca + 1;

  useEffect(() => {
    if (categoriaSelecionada && !categorias.some((categoria) => categoria.id === categoriaSelecionada)) {
      setCategoriaSelecionada(null);
    }
  }, [categorias, categoriaSelecionada]);

  useEffect(() => {
    // Só acompanha o foco com scroll quando ele veio do teclado; com o mouse a tela fica parada.
    if (!modoTecladoAtivo()) return;
    const chave = etapa === 'dificuldade'
      ? `modo:${MODOS[indiceTeclado]?.id}`
      : indiceTeclado < categorias.length
        ? `categoria:${categorias[indiceTeclado]?.id}`
        : indiceTeclado === indiceAleatorio && aleatorioLiberado
          ? 'aleatorio'
          : indiceTeclado === indiceIniciar
            ? 'iniciar'
            : indiceTeclado === indiceVoltar
              ? 'voltar'
              : 'biblioteca';
    const y = layoutsRef.current[chave];
    if (Number.isFinite(y)) {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 90), animated: true });
    }
  }, [indiceTeclado, etapa, categorias, indiceAleatorio, aleatorioLiberado, indiceIniciar, indiceVoltar]);

  function escolherDificuldade(opcao) {
    setModo(opcao.id);
    setCategoriaSelecionada(null);
    setEtapa('categorias');
    setIndiceTeclado(0);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function iniciarCategoria() {
    if (navegandoRef.current || !categoriaAtual) return;

    const partida = criarPartidaPersonalizada(
      categorias,
      [categoriaAtual.id],
      { [categoriaAtual.id]: categoriaAtual.quantidade },
      obterPerguntas,
    );
    if (!partida.sucesso) {
      const mensagens = {
        'categoria-invalida': ['Categoria indisponível', 'Essa categoria não está mais disponível. Atualize a tela e tente novamente.'],
        'quantidade-invalida': ['Categoria vazia', 'Adicione perguntas nessa categoria antes de iniciar.'],
        'perguntas-insuficientes': ['Perguntas indisponíveis', 'Não foi possível carregar todas as perguntas dessa categoria.'],
        'ids-repetidos': ['Perguntas duplicadas', 'Há identificadores repetidos no banco selecionado. Revise as perguntas antes de iniciar.'],
      };
      const [titulo, mensagem] = mensagens[partida.motivo] || ['Não foi possível iniciar', 'Revise a categoria e tente novamente.'];
      alerta(titulo, mensagem);
      return;
    }

    navegandoRef.current = true;
    navigation.navigate('Quiz', {
      titulo: categoriaAtual.nome,
      perguntas: partida.perguntas,
      modo,
      dificuldadePersonalizada: true,
      progressoCategoria: {
        categoriaId: categoriaAtual.id,
        categoriaNome: categoriaAtual.nome,
      },
    });
  }

  function iniciarAleatorio() {
    if (navegandoRef.current || !aleatorioLiberado) return;
    const partida = criarPartidaAleatoriaCategoriasBase(categorias, obterPerguntas);
    if (!partida.sucesso) {
      alerta(
        'Perguntas insuficientes',
        `O modo aleatório precisa de ${partida.solicitadas} perguntas das categorias-base. Existem ${partida.disponiveis} disponíveis no momento.`,
      );
      return;
    }

    navegandoRef.current = true;
    navigation.navigate('Quiz', {
      titulo: 'Aleatório',
      perguntas: partida.perguntas,
      modo,
      dificuldadePersonalizada: true,
      aleatorioPersonalizado: true,
    });
  }

  function abrirCategorias() {
    if (navegandoRef.current) return;
    navegandoRef.current = true;
    navigation.navigate('Biblioteca');
  }

  function voltarDificuldades() {
    setEtapa('dificuldade');
    setModo(null);
    setCategoriaSelecionada(null);
    setIndiceTeclado(0);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';

    if (tecla === 'Escape') {
      if (etapa === 'categorias') voltarDificuldades();
      else navigation.goBack();
      return true;
    }
    if (tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W')) {
      const total = etapa === 'dificuldade' ? MODOS.length : totalOpcoesCategorias;
      setIndiceTeclado((atual) => (atual + total - 1) % total);
      return true;
    }
    if (tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S')) {
      const total = etapa === 'dificuldade' ? MODOS.length : totalOpcoesCategorias;
      setIndiceTeclado((atual) => (atual + 1) % total);
      return true;
    }
    if (tecla !== 'Enter') return false;

    if (etapa === 'dificuldade') {
      escolherDificuldade(MODOS[indiceTeclado]);
    } else if (indiceTeclado < categorias.length) {
      setCategoriaSelecionada(categorias[indiceTeclado].id);
    } else if (aleatorioLiberado && indiceTeclado === indiceAleatorio) {
      iniciarAleatorio();
    } else if (indiceTeclado === indiceIniciar) {
      iniciarCategoria();
    } else if (indiceTeclado === indiceVoltar) {
      voltarDificuldades();
    } else {
      abrirCategorias();
    }
    return true;
  }

  useAtalhosTeclado(tratarTecla, focada);

  return (
    <ScrollView ref={scrollRef} style={compartilhado.tela} contentContainerStyle={compartilhado.scroll} keyboardShouldPersistTaps="handled">
      <CabecalhoRetro
        titulo="Partida personalizada"
        descricao={etapa === 'dificuldade'
          ? 'Primeiro escolha o nível de desafio. Depois, selecione uma categoria para jogar.'
          : `Dificuldade ${MODOS.find((opcao) => opcao.id === modo)?.titulo}. Escolha uma categoria para começar sua jornada.`}
        onVoltar={() => (etapa === 'categorias' ? voltarDificuldades() : navigation.goBack())}
      />

      {etapa === 'dificuldade' ? (
        <>
          <Text style={[estilos.secaoTitulo, { marginTop: 18 }]}>01. ESCOLHA A DIFICULDADE</Text>
          {MODOS.map((opcao, indice) => (
            <PressableArcade
              key={opcao.id}
              onLayout={(evento) => { layoutsRef.current[`modo:${opcao.id}`] = evento.nativeEvent.layout.y; }}
              onPress={() => { setIndiceTeclado(indice); escolherDificuldade(opcao); }}
              onHoverIn={aoPassarMouse(() => setIndiceTeclado(indice))}
              onFocus={() => setIndiceTeclado(indice)}
              accessibilityRole="button"
              accessibilityLabel={`${opcao.titulo}. ${opcao.descricao}`}
              style={[
                estilos.modo,
                { marginBottom: 10, borderColor: opcao.cor },
                indiceTeclado === indice && estilos.categoriaEmFoco,
              ]}
            >
              <View style={estilos.modoCabecalho}>
                <Text style={[estilos.modoTitulo, { color: opcao.cor }]}>{opcao.titulo}</Text>
                <Text style={estilos.modoSeta}>›</Text>
              </View>
              <Text style={estilos.modoDescricao}>{opcao.descricao}</Text>
              <Text style={[estilos.modoSelo, { color: opcao.cor }]}>{opcao.detalhe}</Text>
            </PressableArcade>
          ))}
          <Text style={estilos.dicaTeclado}>ESC VOLTA • {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'} NAVEGA • ENTER / ESPAÇO ESCOLHE</Text>
        </>
      ) : (
        <>
          <View style={estilos.progressoResumo}>
            <View style={estilos.progressoResumoLinha}>
              <Text style={estilos.progressoResumoTitulo}>PROGRESSO DE {MODOS.find((opcao) => opcao.id === modo)?.titulo}</Text>
              <Text style={estilos.progressoResumoValor}>{categoriasConcluidas}/{categoriasBase.length}</Text>
            </View>
            <View style={estilos.barraFundo}>
              <View style={[estilos.barraPreenchida, { width: `${categoriasBase.length ? (categoriasConcluidas / categoriasBase.length) * 100 : 0}%` }]} />
            </View>
            <Text style={estilos.progressoResumoDescricao}>
              {aleatorioLiberado
                ? 'Todas as categorias-base foram concluídas nesta dificuldade!'
                : 'Conclua todas as categorias-base para desbloquear o modo aleatório.'}
            </Text>
          </View>

          <Text style={[estilos.secaoTitulo, { marginTop: 18 }]}>02. ESCOLHA UMA CATEGORIA</Text>
          {categorias.map((categoria, indice) => {
            const selecionada = categoriaSelecionada === categoria.id;
            const registro = progressoModo[categoria.id] || {};
            const estrelas = Number(registro.estrelas) || 0;
            const concluida = registro.concluida === true;
            const indisponivel = categoria.quantidade === 0;
            const foco = indiceTeclado === indice;
            return (
              <PressableArcade
                key={categoria.id}
                onLayout={(evento) => { layoutsRef.current[`categoria:${categoria.id}`] = evento.nativeEvent.layout.y; }}
                onPress={() => { setIndiceTeclado(indice); setCategoriaSelecionada(categoria.id); }}
                onHoverIn={aoPassarMouse(() => setIndiceTeclado(indice))}
                onFocus={() => setIndiceTeclado(indice)}
                disabled={indisponivel}
                accessibilityRole="radio"
                accessibilityState={{ checked: selecionada, disabled: indisponivel }}
                accessibilityLabel={`${categoria.nome}, ${estrelas} de 5 estrelas${concluida ? ', concluída' : ''}`}
                style={[
                  estilos.categoria,
                  { marginBottom: 10, borderLeftColor: categoria.cor, borderLeftWidth: 6 },
                  selecionada && estilos.categoriaSelecionada,
                  foco && estilos.categoriaEmFoco,
                  indisponivel && { opacity: 0.45 },
                ]}
              >
                <View style={estilos.categoriaInfo}>
                  <View style={estilos.categoriaTituloLinha}>
                    <Text style={estilos.categoriaNome}>{categoria.nome}</Text>
                    {concluida ? <Text style={estilos.categoriaConcluida}>CONCLUÍDA</Text> : null}
                  </View>
                  <Text style={estilos.categoriaDescricao}>
                    {indisponivel ? 'Nenhuma pergunta disponível' : `${categoria.quantidade} perguntas • ${categoria.personalizada ? 'categoria personalizada' : 'categoria-base'}`}
                  </Text>
                  <Text style={estilos.estrelasCategoria}>{textoEstrelas(estrelas)}</Text>
                  {categoria.personalizada ? <Text style={estilos.categoriaExtra}>NÃO CONTA PARA LIBERAR O ALEATÓRIO</Text> : null}
                </View>
                <View style={[estilos.seletorCategoria, selecionada && estilos.seletorCategoriaAtivo]}>
                  <Text style={estilos.seletorCategoriaTexto}>{selecionada ? '✓' : '›'}</Text>
                </View>
              </PressableArcade>
            );
          })}

          {aleatorioLiberado ? (
            <PressableArcade
              onLayout={(evento) => { layoutsRef.current.aleatorio = evento.nativeEvent.layout.y; }}
              onPress={iniciarAleatorio}
              onHoverIn={aoPassarMouse(() => setIndiceTeclado(indiceAleatorio))}
              onFocus={() => setIndiceTeclado(indiceAleatorio)}
              disabled={!aleatorioDisponivel}
              style={[estilos.aleatorio, { marginTop: 8 }, indiceTeclado === indiceAleatorio && estilos.categoriaEmFoco, !aleatorioDisponivel && { opacity: 0.5 }]}
            >
              <Text style={estilos.aleatorioTitulo}>★ MODO ALEATÓRIO ★</Text>
              <Text style={estilos.aleatorioDescricao}>
                {aleatorioDisponivel
                  ? `${CONFIGURACAO_QUIZ.perguntasAleatoriasPersonalizado} perguntas misturadas entre as categorias-base.`
                  : `Desbloqueado, mas precisa de ${CONFIGURACAO_QUIZ.perguntasAleatoriasPersonalizado} perguntas-base. Disponíveis: ${totalDisponivelAleatorio}.`}
              </Text>
              <Text style={estilos.aleatorioSelo}>{aleatorioDisponivel ? 'JOGAR DESAFIO ALEATÓRIO' : 'PERGUNTAS INSUFICIENTES'}</Text>
            </PressableArcade>
          ) : null}

          <View style={{ marginTop: 18 }}>
            <View onLayout={(evento) => { layoutsRef.current.iniciar = evento.nativeEvent.layout.y; }}>
              <BotaoRetro
                titulo={categoriaAtual ? `JOGAR ${categoriaAtual.nome.toUpperCase()}` : 'SELECIONE UMA CATEGORIA'}
                onPress={iniciarCategoria}
                desabilitado={!categoriaAtual || categoriaAtual.quantidade === 0}
                onFocus={() => setIndiceTeclado(indiceIniciar)}
                style={indiceTeclado === indiceIniciar ? { borderWidth: 2, borderColor: cores.sol, borderRadius: 4 } : undefined}
              />
            </View>
            <View onLayout={(evento) => { layoutsRef.current.voltar = evento.nativeEvent.layout.y; }}>
              <BotaoRetro
                titulo="TROCAR DIFICULDADE"
                variante="neutro"
                onPress={voltarDificuldades}
                onFocus={() => setIndiceTeclado(indiceVoltar)}
                style={{ marginTop: 10, ...(indiceTeclado === indiceVoltar ? { borderWidth: 2, borderColor: cores.sol, borderRadius: 4 } : {}) }}
              />
            </View>
            <View onLayout={(evento) => { layoutsRef.current.biblioteca = evento.nativeEvent.layout.y; }}>
              <BotaoRetro
                titulo="ABRIR CATEGORIAS"
                variante="neutro"
                onPress={abrirCategorias}
                onFocus={() => setIndiceTeclado(indiceBiblioteca)}
                style={{ marginTop: 10, ...(indiceTeclado === indiceBiblioteca ? { borderWidth: 2, borderColor: cores.sol, borderRadius: 4 } : {}) }}
              />
            </View>
            <Text style={estilos.dicaTeclado}>ESC VOLTA • {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'} NAVEGA • ENTER / ESPAÇO CONFIRMA</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
