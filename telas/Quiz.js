import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PressableArcade from '../componentes/PressableArcade';
import { Animated, Easing, Modal, ScrollView, Text, View } from 'react-native';
import { CommonActions, StackActions, useIsFocused, usePreventRemove } from '@react-navigation/native';

import { CONFIGURACAO_QUIZ } from '../data/configuracao';
import { usePreferencias } from '../data/PreferenciasContext';
import BotaoRetro from '../componentes/BotaoRetro';
import RadioRetro from '../componentes/RadioRetro';
import compartilhado from '../css/compartilhado';
import cores from '../css/cores';
import estilos from '../css/quiz';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';
import { avaliarResposta } from '../utils/regrasPartida';

const REGRAS_CLASSICAS = {
  vidasIniciais: null,
  tempoLimiteSegundos: 0,
  pontosPorAcerto: CONFIGURACAO_QUIZ.pontosPorAcerto,
  limiteBonusRapidoSegundos: CONFIGURACAO_QUIZ.limiteBonusRapidoSegundos,
  bonusRapido: CONFIGURACAO_QUIZ.bonusRapido,
};

export default function Quiz({ navigation, route }) {
  const { titulo, perguntas, modo = 'normal', progressoCategoria = null, dificuldadePersonalizada = false } = route.params;
  const regrasModo = dificuldadePersonalizada
    ? CONFIGURACAO_QUIZ.dificuldades[modo] || CONFIGURACAO_QUIZ.dificuldades.normal
    : REGRAS_CLASSICAS;
  const possuiVidas = Number.isInteger(regrasModo.vidasIniciais) && regrasModo.vidasIniciais > 0;
  const possuiTempoLimite = regrasModo.tempoLimiteSegundos > 0;
  const cronometroContinuo = regrasModo.cronometroContinuo === true;
  const regrasTransicao = CONFIGURACAO_QUIZ.transicao;
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState([]);
  const [selecionada, setSelecionada] = useState(null);
  const [respondida, setRespondida] = useState(false);
  const [partidaIniciada, setPartidaIniciada] = useState(false);
  const [inicioPergunta, setInicioPergunta] = useState(null);
  const [inicioPartida, setInicioPartida] = useState(null);
  const [tempoAtual, setTempoAtual] = useState(0);
  const [vidas, setVidas] = useState(regrasModo.vidasIniciais || 0);
  const [modalSaidaVisivel, setModalSaidaVisivel] = useState(false);
  const [indiceAcaoModal, setIndiceAcaoModal] = useState(0);
  const [bloquearSaida, setBloquearSaida] = useState(true);
  const respondidaRef = useRef(false);
  const avancandoRef = useRef(false);
  const respostasRef = useRef([]);
  const vidasRef = useRef(regrasModo.vidasIniciais || 0);
  const modalSaidaRef = useRef(false);
  const inicioModalRef = useRef(null);
  const acaoPendenteRef = useRef(null);
  const confirmandoSaidaRef = useRef(false);
  const opacidadePreparar = useRef(new Animated.Value(1)).current;
  const opacidadeResponder = useRef(new Animated.Value(0)).current;
  const opacidadeTransicao = useRef(new Animated.Value(1)).current;
  const escalaFeedback = useRef(new Animated.Value(1)).current;
  const deslocamentoFeedback = useRef(new Animated.Value(0)).current;
  const flashFeedback = useRef(new Animated.Value(0)).current;
  const focada = useIsFocused();
  const { esquemaTeclado } = usePreferencias();

  const perguntaAtual = perguntas[indice];
  const total = perguntas.length;
  const resultadoAtual = respostas[indice];
  const progresso = useMemo(() => `${((indice + 1) / total) * 100}%`, [indice, total]);

  // A abertura acontece uma vez quando uma nova partida é montada.
  // O relógio só começa depois que o crossfade e a saída da cobertura terminam.
  useEffect(() => {
    let cancelada = false;
    let temporizadorPreparar;
    let temporizadorResponder;

    temporizadorPreparar = setTimeout(() => {
      if (cancelada) return;

      Animated.parallel([
        Animated.timing(opacidadePreparar, {
          toValue: 0,
          duration: regrasTransicao.duracaoCrossfadeMs,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacidadeResponder, {
          toValue: 1,
          duration: regrasTransicao.duracaoCrossfadeMs,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished || cancelada) return;

        temporizadorResponder = setTimeout(() => {
          if (cancelada) return;

          Animated.timing(opacidadeTransicao, {
            toValue: 0,
            duration: regrasTransicao.duracaoSaidaMs,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start(({ finished: terminou }) => {
            if (!terminou || cancelada) return;
            const inicio = Date.now();
            setInicioPergunta(inicio);
            setInicioPartida(inicio);
            setPartidaIniciada(true);
          });
        }, regrasTransicao.esperaResponderMs);
      });
    }, regrasTransicao.esperaPrepararMs);

    return () => {
      cancelada = true;
      clearTimeout(temporizadorPreparar);
      clearTimeout(temporizadorResponder);
      opacidadePreparar.stopAnimation();
      opacidadeResponder.stopAnimation();
      opacidadeTransicao.stopAnimation();
    };
  }, [opacidadePreparar, opacidadeResponder, opacidadeTransicao, regrasTransicao.duracaoCrossfadeMs, regrasTransicao.duracaoSaidaMs, regrasTransicao.esperaPrepararMs, regrasTransicao.esperaResponderMs]);

  useEffect(() => {
    if (!respondida || !resultadoAtual) return undefined;

    escalaFeedback.setValue(resultadoAtual.correta ? 0.82 : 1);
    deslocamentoFeedback.setValue(0);
    flashFeedback.setValue(0);
    const animacaoImpacto = resultadoAtual.correta
      ? Animated.sequence([
        Animated.spring(escalaFeedback, { toValue: 1.12, speed: 18, bounciness: 12, useNativeDriver: true }),
        Animated.spring(escalaFeedback, { toValue: 1, speed: 16, bounciness: 8, useNativeDriver: true }),
      ])
      : Animated.sequence([
        Animated.timing(deslocamentoFeedback, { toValue: -10, duration: 55, useNativeDriver: true }),
        Animated.timing(deslocamentoFeedback, { toValue: 10, duration: 70, useNativeDriver: true }),
        Animated.timing(deslocamentoFeedback, { toValue: -6, duration: 55, useNativeDriver: true }),
        Animated.timing(deslocamentoFeedback, { toValue: 6, duration: 55, useNativeDriver: true }),
        Animated.timing(deslocamentoFeedback, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]);
    const flash = Animated.sequence([
      Animated.timing(flashFeedback, { toValue: 0.22, duration: 70, useNativeDriver: true }),
      Animated.timing(flashFeedback, { toValue: 0, duration: 320, useNativeDriver: true }),
    ]);
    Animated.parallel([animacaoImpacto, flash]).start();
    return () => {
      escalaFeedback.stopAnimation();
      deslocamentoFeedback.stopAnimation();
      flashFeedback.stopAnimation();
    };
  }, [respondida, indice, resultadoAtual, escalaFeedback, deslocamentoFeedback, flashFeedback]);

  const liberarEExecutarAcao = useCallback((acao) => {
    if (confirmandoSaidaRef.current) return;
    confirmandoSaidaRef.current = true;
    acaoPendenteRef.current = acao;
    setBloquearSaida(false);
  }, []);

  const abrirModalSaida = useCallback((acao = null) => {
    if (confirmandoSaidaRef.current) return;
    if (modalSaidaRef.current) {
      if (acao && !acaoPendenteRef.current) acaoPendenteRef.current = acao;
      return;
    }

    acaoPendenteRef.current = acao || CommonActions.goBack();
    modalSaidaRef.current = true;
    inicioModalRef.current = Date.now();
    setIndiceAcaoModal(0);
    setModalSaidaVisivel(true);
  }, []);

  const continuarJogando = useCallback(() => {
    if (!modalSaidaRef.current) return;

    const inicioModal = inicioModalRef.current;
    if (!cronometroContinuo && inicioModal !== null && partidaIniciada && inicioPergunta !== null && !respondidaRef.current) {
      const inicioPausaEfetivo = Math.max(inicioModal, inicioPergunta);
      const pausa = Math.max(0, Date.now() - inicioPausaEfetivo);
      setInicioPergunta((inicio) => inicio + pausa);
    }

    modalSaidaRef.current = false;
    inicioModalRef.current = null;
    acaoPendenteRef.current = null;
    setModalSaidaVisivel(false);
    setIndiceAcaoModal(0);
  }, [inicioPergunta, partidaIniciada, cronometroContinuo]);

  const confirmarEncerramento = useCallback(() => {
    if (!modalSaidaRef.current || confirmandoSaidaRef.current) return;

    const acao = acaoPendenteRef.current || CommonActions.goBack();
    modalSaidaRef.current = false;
    inicioModalRef.current = null;
    setModalSaidaVisivel(false);
    liberarEExecutarAcao(acao);
  }, [liberarEExecutarAcao]);

  usePreventRemove(bloquearSaida, ({ data }) => {
    abrirModalSaida(data.action);
  });

  useEffect(() => {
    if (bloquearSaida || !confirmandoSaidaRef.current) return;
    const acao = acaoPendenteRef.current;
    acaoPendenteRef.current = null;
    if (acao) navigation.dispatch(acao);
  }, [bloquearSaida, navigation]);

  const registrarResposta = useCallback((id, tempoEsgotado = false) => {
    if (!partidaIniciada || inicioPergunta === null || respondidaRef.current) return false;
    if (!tempoEsgotado && (!id || !perguntaAtual.alternativas.some((item) => item.id === id))) {
      return false;
    }

    respondidaRef.current = true;
    if (id) setSelecionada(id);
    else if (tempoEsgotado) setSelecionada(null);

    const tempoDecorrido = (Date.now() - inicioPergunta) / 1000;
    const segundos = tempoEsgotado
      ? (cronometroContinuo ? tempoDecorrido : regrasModo.tempoLimiteSegundos)
      : possuiTempoLimite
        ? Math.min(tempoDecorrido, regrasModo.tempoLimiteSegundos)
        : tempoDecorrido;
    const correta = !tempoEsgotado && id === perguntaAtual.correta;
    const avaliacao = avaliarResposta({
      modo,
      correta,
      segundos,
      vidasAtuais: vidasRef.current,
    });
    const { pontos, bonusRapido, perdeuVida, vidasRestantes } = avaliacao;
    const resultado = {
      perguntaId: perguntaAtual.id,
      pergunta: perguntaAtual.pergunta,
      alternativas: perguntaAtual.alternativas,
      respostaEscolhida: id || null,
      respostaCorreta: perguntaAtual.correta,
      correta,
      bonusRapido,
      pontos,
      segundos: Number(segundos.toFixed(1)),
      explicacao: perguntaAtual.explicacao || '',
      tempoEsgotado,
      perdeuVida,
      vidasRestantes,
    };

    const novasRespostas = [...respostasRef.current];
    novasRespostas[indice] = resultado;
    respostasRef.current = novasRespostas;
    setRespostas(novasRespostas);
    setTempoAtual(cronometroContinuo && inicioPartida !== null
      ? (Date.now() - inicioPartida) / 1000
      : segundos);

    if (perdeuVida) {
      vidasRef.current = vidasRestantes;
      setVidas(vidasRestantes);
    }
    setRespondida(true);

    // O jogo encerra imediatamente quando a última vida é perdida.
    if (avaliacao.encerraPorVidas) {
      liberarEExecutarAcao(StackActions.replace('Resultado', {
        titulo,
        respostas: novasRespostas,
        modo,
        vidasRestantes,
        motivoFim: 'sem-vidas',
        progressoCategoria,
        dificuldadePersonalizada,
      }));
    }
    return true;
  }, [possuiTempoLimite, cronometroContinuo, partidaIniciada, indice, inicioPergunta, inicioPartida, modo, perguntaAtual, regrasModo, titulo, progressoCategoria, dificuldadePersonalizada, liberarEExecutarAcao]);

  useEffect(() => {
    if (!partidaIniciada || inicioPergunta === null) return undefined;

    if (cronometroContinuo) {
      if (inicioPartida === null) return undefined;
      const intervalo = setInterval(() => {
        if (confirmandoSaidaRef.current) return;
        const decorrido = (Date.now() - inicioPartida) / 1000;
        setTempoAtual(decorrido);
        if (decorrido < regrasModo.tempoLimiteSegundos) return;

        clearInterval(intervalo);
        const respostasConcluidas = respostasRef.current.filter(Boolean).length;
        if (respostasConcluidas >= total) {
          liberarEExecutarAcao(StackActions.replace('Resultado', {
            titulo,
            respostas: respostasRef.current,
            modo,
            vidasRestantes: vidasRef.current,
            motivoFim: 'partida-concluida',
            progressoCategoria,
            dificuldadePersonalizada,
          }));
          return;
        }

        if (respondidaRef.current) {
          const vidasRestantes = Math.max(0, vidasRef.current - 1);
          vidasRef.current = vidasRestantes;
          setVidas(vidasRestantes);
          liberarEExecutarAcao(StackActions.replace('Resultado', {
            titulo,
            respostas: respostasRef.current,
            modo,
            vidasRestantes,
            motivoFim: 'sem-vidas',
            progressoCategoria,
            dificuldadePersonalizada,
          }));
          return;
        }

        registrarResposta(null, true);
      }, 100);
      return () => clearInterval(intervalo);
    }

    if (respondida || modalSaidaVisivel) return undefined;
    const intervalo = setInterval(() => {
      if (modalSaidaRef.current) return;
      const decorrido = (Date.now() - inicioPergunta) / 1000;
      setTempoAtual(decorrido);
      if (possuiTempoLimite && decorrido >= regrasModo.tempoLimiteSegundos) {
        registrarResposta(null, true);
      }
    }, 100);
    return () => clearInterval(intervalo);
  }, [cronometroContinuo, partidaIniciada, inicioPergunta, inicioPartida, modalSaidaVisivel, respondida, possuiTempoLimite, regrasModo.tempoLimiteSegundos, registrarResposta, total, titulo, modo, progressoCategoria, dificuldadePersonalizada, liberarEExecutarAcao]);

  function selecionar(id) {
    if (!partidaIniciada || respondidaRef.current || respondida) return;
    setSelecionada(id);
  }

  function confirmar() {
    return registrarResposta(selecionada);
  }

  function avancar() {
    if (!respondidaRef.current || avancandoRef.current) return false;
    avancandoRef.current = true;

    if (indice + 1 >= total) {
      liberarEExecutarAcao(StackActions.replace('Resultado', {
        titulo,
        respostas: respostasRef.current,
        modo,
        vidasRestantes: possuiVidas ? vidasRef.current : null,
        motivoFim: 'partida-concluida',
        progressoCategoria,
        dificuldadePersonalizada,
      }));
      return true;
    }

    setIndice((atual) => atual + 1);
    setSelecionada(null);
    setRespondida(false);
    respondidaRef.current = false;
    avancandoRef.current = false;
    setInicioPergunta(Date.now());
    setTempoAtual(cronometroContinuo && inicioPartida !== null
      ? (Date.now() - inicioPartida) / 1000
      : 0);
    return true;
  }

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);

    if (modalSaidaVisivel) {
      if (tecla === 'Escape') {
        continuarJogando();
        return true;
      }

      const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
      const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';
      if (tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W')) {
        setIndiceAcaoModal(0);
        return true;
      }
      if (tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S')) {
        setIndiceAcaoModal(1);
        return true;
      }
      if (tecla === 'Enter') {
        if (indiceAcaoModal === 0) continuarJogando();
        else confirmarEncerramento();
        return true;
      }
      return true;
    }

    if (!partidaIniciada) return true;

    if (respondida) {
      if (tecla === 'Enter' && !(possuiVidas && vidasRef.current === 0)) return avancar();
      return false;
    }

    if (/^[1-8]$/.test(tecla)) {
      const alternativa = perguntaAtual.alternativas[Number(tecla) - 1];
      if (!alternativa) return false;
      return registrarResposta(alternativa.id);
    }

    if (tecla === 'Enter') return selecionada ? confirmar() : true;

    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';
    const subir = tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W');
    const descer = tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S');

    if (!subir && !descer) return false;

    const totalAlternativas = perguntaAtual.alternativas.length;
    const indiceAtual = perguntaAtual.alternativas.findIndex((item) => item.id === selecionada);
    const novoIndice = indiceAtual < 0
      ? (descer ? 0 : totalAlternativas - 1)
      : (indiceAtual + (descer ? 1 : -1) + totalAlternativas) % totalAlternativas;
    selecionar(perguntaAtual.alternativas[novoIndice].id);
    return true;
  }

  useAtalhosTeclado(tratarTecla, focada);

  function sair() {
    abrirModalSaida(CommonActions.goBack());
  }

  if (!perguntaAtual) return null;

  const tempoExibido = possuiTempoLimite
    ? Math.max(0, regrasModo.tempoLimiteSegundos - tempoAtual)
    : tempoAtual;

  return (
    <View style={compartilhado.tela}>
      <ScrollView style={compartilhado.tela} contentContainerStyle={compartilhado.scroll}>
      <View style={estilos.progressoArea}>
        <View style={estilos.progressoTexto}>
          <Text style={compartilhado.marca}>{titulo.toUpperCase()}</Text>
          <Text style={compartilhado.etiqueta}>{indice + 1} / {total}</Text>
        </View>
        <View style={estilos.progressoFundo}>
          <View style={[estilos.progresso, { width: progresso }]} />
        </View>
      </View>

      {possuiVidas ? (
        <View style={estilos.hardcoreLinha}>
          <View style={[estilos.timer, cronometroContinuo && tempoExibido <= 10 && estilos.timerCritico]}>
            <Text style={[estilos.timerTexto, cronometroContinuo && tempoExibido <= 10 && estilos.timerTextoCritico]}>TEMPO: {tempoExibido.toFixed(1)}s</Text>
          </View>
          <View style={estilos.vidas}>
            <Text style={estilos.vidasTexto}>VIDAS: {vidas} / {regrasModo.vidasIniciais}</Text>
          </View>
        </View>
      ) : (
        <View style={estilos.timer}>
          <Text style={estilos.timerTexto}>TEMPO: {tempoExibido.toFixed(1)}s</Text>
        </View>
      )}

      <Text style={estilos.avisoPontos}>
        {dificuldadePersonalizada
          ? (cronometroContinuo
            ? `Modo ${modo.toUpperCase()}: ${regrasModo.tempoLimiteSegundos} segundos para a partida inteira. O cronômetro não para entre perguntas nem durante o feedback. Você tem ${regrasModo.vidasIniciais} vida; errar ou deixar o tempo acabar encerra a partida. ${regrasModo.pontosPorAcerto} pontos por acerto.`
            : `Modo ${modo.toUpperCase()}: ${regrasModo.tempoLimiteSegundos} segundos por pergunta. ${regrasModo.pontosPorAcerto} pontos por acerto.${possuiVidas ? ` Você tem ${regrasModo.vidasIniciais} vidas; erros e tempo esgotado custam uma vida.` : ''}${regrasModo.bonusRapido > 0 ? ` Responda em até ${regrasModo.limiteBonusRapidoSegundos} segundos para ganhar +${regrasModo.bonusRapido} de bônus.` : ''}`)
          : `Sem limite de tempo. Acerto vale ${regrasModo.pontosPorAcerto} pontos. Confirme em até ${regrasModo.limiteBonusRapidoSegundos} segundos para ganhar +${regrasModo.bonusRapido} de bônus.`}
      </Text>

      <Text style={compartilhado.etiqueta}>PERGUNTA {String(indice + 1).padStart(2, '0')}</Text>
      <View style={[compartilhado.cartao, estilos.cartaoPergunta]}>
        <Text style={estilos.pergunta}>{perguntaAtual.pergunta}</Text>
      </View>

      <View style={estilos.alternativas} accessibilityRole="radiogroup">
        {perguntaAtual.alternativas.map((alternativa, posicao) => {
          const ehCorreta = alternativa.id === perguntaAtual.correta;
          const foiEscolhida = alternativa.id === selecionada;
          const ultima = posicao === perguntaAtual.alternativas.length - 1;
          const corRadio = respondida && ehCorreta ? cores.acerto : respondida && foiEscolhida ? cores.erro : cores.ceu;
          return (
            <PressableArcade
              key={alternativa.id}
              onPress={() => selecionar(alternativa.id)}
              disabled={respondida}
              accessibilityRole="radio"
              accessibilityState={{ checked: foiEscolhida, disabled: respondida }}
              style={[
                estilos.opcao,
                ultima && estilos.opcaoUltima,
                !respondida && foiEscolhida && estilos.opcaoSelecionada,
                respondida && ehCorreta && estilos.opcaoCerta,
                respondida && foiEscolhida && !ehCorreta && estilos.opcaoErrada,
                respondida && !ehCorreta && !foiEscolhida && estilos.opcaoApagada,
              ]}
            >
              <RadioRetro selecionado={foiEscolhida || (respondida && ehCorreta)} cor={corRadio} />
              <Text style={estilos.opcaoTexto}>
                <Text style={estilos.opcaoLetra}>{String.fromCharCode(65 + posicao)}.  </Text>
                {alternativa.texto}
              </Text>
            </PressableArcade>
          );
        })}
      </View>

      {respondida ? (
        <Animated.View style={[estilos.retorno, resultadoAtual?.correta ? estilos.retornoCerto : estilos.retornoErrado, { transform: [{ scale: escalaFeedback }, { translateX: deslocamentoFeedback }] }]}>
          <Text style={estilos.retornoTitulo}>
            {resultadoAtual?.tempoEsgotado
              ? 'TEMPO ESGOTADO!'
              : resultadoAtual?.correta
                ? 'RESPOSTA CERTA!'
                : 'NÃO FOI DESSA VEZ'}
            {resultadoAtual?.bonusRapido ? '  + BÔNUS DE VELOCIDADE' : ''}
          </Text>
          <Text style={estilos.retornoTexto}>
            {resultadoAtual?.tempoEsgotado
              ? `O tempo acabou.${resultadoAtual?.perdeuVida ? ' Você perdeu uma vida.' : ''} A resposta correta era: ${perguntaAtual.alternativas.find((item) => item.id === perguntaAtual.correta)?.texto}.`
              : resultadoAtual?.correta
                ? `Você ganhou ${resultadoAtual.pontos} pontos${resultadoAtual.bonusRapido ? ` (bônus de rapidez de ${regrasModo.bonusRapido} pontos)` : ''}.`
                : `A alternativa correta era: ${perguntaAtual.alternativas.find((item) => item.id === perguntaAtual.correta)?.texto}.${resultadoAtual?.perdeuVida ? ' Você perdeu uma vida.' : ''}`}
          </Text>
          {perguntaAtual.explicacao ? <Text style={[estilos.retornoTexto, { marginTop: 6 }]}>{perguntaAtual.explicacao}</Text> : null}
          <Text style={estilos.dica}>PRESSIONE ENTER / ESPAÇO PARA {indice + 1 === total ? 'VER O RESULTADO' : 'PRÓXIMA PERGUNTA'}</Text>
        </Animated.View>
      ) : (
        <Text style={estilos.dica}>
          {selecionada
            ? 'Enter ou Espaço confirma a alternativa selecionada. Teclas 1=A, 2=B, 3=C, 4=D e sequência até H respondem diretamente.'
            : 'Navegue com o teclado ou toque em uma alternativa. Enter ou Espaço confirma; 1=A, 2=B, 3=C, 4=D e sequência até H respondem diretamente.'}
          {'  '}{esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'}
        </Text>
      )}

      <View style={estilos.acao}>
        {respondida ? (
          <BotaoRetro titulo={indice + 1 === total ? 'Ver resultado' : 'Próxima pergunta'} onPress={avancar} />
        ) : (
          <>
            <BotaoRetro titulo="Confirmar" onPress={confirmar} desabilitado={!selecionada} />
            <BotaoRetro titulo="Encerrar partida" variante="neutro" onPress={sair} style={estilos.acaoSecundaria} />
          </>
        )}
      </View>

      </ScrollView>

      {respondida ? (
        <Animated.View
          pointerEvents="none"
          style={[estilos.feedbackFlash, {
            backgroundColor: resultadoAtual?.correta ? 'rgba(46, 229, 157, 0.9)' : 'rgba(255, 59, 78, 0.9)',
            opacity: flashFeedback,
          }]}
        />
      ) : null}

      {!partidaIniciada ? (
        <Animated.View
          style={[estilos.transicaoOverlay, { opacity: opacidadeTransicao }]}
          pointerEvents="auto"
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
        >
          <View style={estilos.transicaoCartao}>
            <Text style={estilos.transicaoEtiqueta}>A PARTIDA VAI COMEÇAR</Text>
            <View style={estilos.transicaoMensagens}>
              <Animated.Text style={[estilos.transicaoTitulo, estilos.transicaoPreparar, { opacity: opacidadePreparar }]}>
                PREPARAR...
              </Animated.Text>
              <Animated.Text style={[estilos.transicaoTitulo, estilos.transicaoResponder, { opacity: opacidadeResponder }]}>
                RESPONDA!
              </Animated.Text>
            </View>
            <Text style={estilos.transicaoRodape}>A PRIMEIRA PERGUNTA ESTÁ CHEGANDO</Text>
          </View>
        </Animated.View>
      ) : null}

      <Modal
        visible={modalSaidaVisivel}
        transparent
        animationType="fade"
        onRequestClose={continuarJogando}
        statusBarTranslucent
      >
        <View style={estilos.modalFundo}>
          <View style={estilos.modalCartao} accessibilityRole="alert" accessibilityViewIsModal>
            <Text style={estilos.modalEtiqueta}>ATENÇÃO • PARTIDA EM ANDAMENTO</Text>
            <Text style={estilos.modalTitulo}>ENCERRAR PARTIDA?</Text>
            <Text style={estilos.modalDescricao}>
              Seu progresso desta partida será perdido. Deseja realmente encerrar?
            </Text>
            <View style={estilos.modalBotoes}>
              <BotaoRetro
                titulo="Continuar jogando"
                variante="neutro"
                onPress={continuarJogando}
                onFocus={() => setIndiceAcaoModal(0)}
                style={[estilos.modalBotao, indiceAcaoModal === 0 && estilos.modalBotaoSelecionado]}
              />
              <BotaoRetro
                titulo="Encerrar partida"
                variante="perigo"
                onPress={confirmarEncerramento}
                onFocus={() => setIndiceAcaoModal(1)}
                style={[estilos.modalBotao, indiceAcaoModal === 1 && estilos.modalBotaoSelecionado]}
              />
            </View>
            <Text style={estilos.modalDica}>
              {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'} PARA SELECIONAR • ENTER / ESPAÇO CONFIRMA • ESC VOLTA
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
