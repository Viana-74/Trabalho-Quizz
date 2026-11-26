import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import BotaoRetro from '../componentes/BotaoRetro';
import CabecalhoRetro from '../componentes/CabecalhoRetro';
import compartilhado from '../css/compartilhado';
import cores from '../css/cores';
import estilos from '../css/resultado';
import { usePreferencias } from '../data/PreferenciasContext';
import { CONFIGURACAO_QUIZ } from '../data/configuracao';
import { useQuizData } from '../data/QuizContext';
import { calcularEstrelas } from '../utils/estrelas';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';

const REGRAS_CLASSICAS = { vidasIniciais: null, tempoLimiteSegundos: 0 };

export default function Resultado({ navigation, route }) {
  const {
    titulo,
    respostas = [],
    modo = 'normal',
    vidasRestantes = null,
    motivoFim = 'partida-concluida',
    progressoCategoria = null,
    dificuldadePersonalizada = false,
  } = route.params;
  const regrasModo = dificuldadePersonalizada
    ? CONFIGURACAO_QUIZ.dificuldades[modo] || CONFIGURACAO_QUIZ.dificuldades.normal
    : REGRAS_CLASSICAS;
  const possuiVidas = Number.isInteger(regrasModo.vidasIniciais) && regrasModo.vidasIniciais > 0;
  const gameOver = possuiVidas && motivoFim === 'sem-vidas';
  const [indiceAcao, setIndiceAcao] = useState(0);
  const focada = useIsFocused();
  const { esquemaTeclado } = usePreferencias();
  const { registrarResultadoCategoria } = useQuizData();
  const registroFeitoRef = useRef(false);
  const animacoesEstrelas = useRef(Array.from({ length: 5 }, () => new Animated.Value(0))).current;
  const acertos = respostas.filter((item) => item.correta).length;
  const erros = respostas.length - acertos;
  const pontos = respostas.reduce((total, item) => total + item.pontos, 0);
  const bonus = respostas.filter((item) => item.bonusRapido).length;
  const precisao = respostas.length ? Math.round((acertos / respostas.length) * 100) : 0;
  const tempoMedio = respostas.length
    ? (respostas.reduce((total, item) => total + item.segundos, 0) / respostas.length).toFixed(1)
    : '0.0';
  const estrelas = motivoFim === 'partida-concluida' ? calcularEstrelas(precisao) : 0;

  useEffect(() => {
    if (!progressoCategoria || motivoFim !== 'partida-concluida' || registroFeitoRef.current) return;
    registroFeitoRef.current = true;
    registrarResultadoCategoria(progressoCategoria.categoriaId, modo, precisao)
      .catch((erro) => console.warn('Não foi possível salvar o progresso da categoria:', erro));
  }, [progressoCategoria, motivoFim, registrarResultadoCategoria, modo, precisao]);

  useEffect(() => {
    if (!progressoCategoria) return undefined;
    const animacao = Animated.stagger(220, animacoesEstrelas.map((valor) => Animated.spring(valor, {
      toValue: 1,
      speed: 15,
      bounciness: 12,
      useNativeDriver: true,
    })));
    animacao.start();
    return () => animacao.stop();
  }, [progressoCategoria, animacoesEstrelas]);

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';

    if (tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W')) {
      setIndiceAcao((atual) => (atual + 1) % 2);
      return true;
    }
    if (tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S')) {
      setIndiceAcao((atual) => (atual + 1) % 2);
      return true;
    }
    if (tecla === 'Enter') {
      if (indiceAcao === 0) navigation.goBack();
      else navigation.navigate('Menu');
      return true;
    }
    if (tecla === 'Escape') {
      navigation.navigate('Menu');
      return true;
    }
    return false;
  }

  useAtalhosTeclado(tratarTecla, focada);

  return (
    <ScrollView style={compartilhado.tela} contentContainerStyle={compartilhado.scroll}>
      <CabecalhoRetro
        titulo={gameOver ? 'Game Over!' : 'Fim de jogo!'}
        descricao={gameOver
          ? `As vidas acabaram na partida ${titulo}. Veja seu desempenho.`
          : `Resultado da partida: ${titulo}. Confira seu desempenho.`}
      />

      {dificuldadePersonalizada ? (
        <Text style={estilos.avisoModo}>
          {gameOver ? `${modo.toUpperCase()} • VIDAS ESGOTADAS` : `${modo.toUpperCase()} • ${regrasModo.tempoLimiteSegundos}s POR PERGUNTA${possuiVidas ? ` • ${vidasRestantes ?? 0} VIDA(S) RESTANTE(S)` : ''}`}
        </Text>
      ) : null}

      <View style={[estilos.heroi, gameOver && estilos.heroiGameOver]}>
        <Text style={estilos.heroiLabel}>{gameOver ? 'GAME OVER' : 'PONTUAÇÃO FINAL'}</Text>
        <Text style={estilos.pontos}>{pontos}</Text>
        <Text style={estilos.pontosLabel}>PONTOS CONQUISTADOS</Text>
      </View>

      {progressoCategoria ? (
        <View style={estilos.conquista}>
          <Text style={estilos.conquistaTitulo}>{gameOver ? 'CATEGORIA NÃO CONCLUÍDA' : `DESEMPENHO • ${progressoCategoria.categoriaNome.toUpperCase()}`}</Text>
          <View style={estilos.estrelasLinha}>
            {animacoesEstrelas.map((animacao, indice) => (
              <Animated.View
                key={indice}
                style={{
                  opacity: animacao,
                  transform: [{ scale: animacao.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }],
                }}
              >
                <Text style={[estilos.estrela, indice < estrelas ? estilos.estrelaConquistada : estilos.estrelaVazia]}>
                  {indice < estrelas ? '★' : '☆'}
                </Text>
              </Animated.View>
            ))}
          </View>
          <Text style={estilos.conquistaTexto}>
            {gameOver
              ? 'Termine todas as perguntas para registrar sua classificação e concluir esta categoria.'
              : estrelas === 5
                ? 'PERFEITO! Você dominou esta categoria!'
                : estrelas > 0
                  ? `Você conquistou ${estrelas} de 5 estrelas nesta dificuldade.`
                  : 'Categoria concluída! Continue praticando para conquistar suas estrelas.'}
          </Text>
        </View>
      ) : null}

      <View style={estilos.grade}>
        <View style={estilos.estatistica}>
          <Text style={estilos.valor}>{acertos}</Text>
          <Text style={estilos.descricao}>ACERTOS</Text>
        </View>
        <View style={estilos.estatistica}>
          <Text style={[estilos.valor, { color: cores.erro }]}>{erros}</Text>
          <Text style={estilos.descricao}>{possuiVidas ? 'ERROS / TEMPO ESGOTADO' : 'ERROS'}</Text>
        </View>
        <View style={estilos.estatistica}>
          <Text style={estilos.valor}>{precisao}%</Text>
          <Text style={estilos.descricao}>PRECISÃO</Text>
        </View>
        <View style={estilos.estatistica}>
          <Text style={estilos.valor}>{bonus}</Text>
          <Text style={estilos.descricao}>BÔNUS DE RAPIDEZ</Text>
        </View>
        {possuiVidas ? (
          <View style={estilos.estatistica}>
            <Text style={estilos.valor}>{vidasRestantes ?? 0}</Text>
            <Text style={estilos.descricao}>VIDAS RESTANTES</Text>
          </View>
        ) : null}
        <View style={[estilos.estatistica, { width: '100%' }]}>
          <Text style={estilos.valor}>{tempoMedio}s</Text>
          <Text style={estilos.descricao}>TEMPO MÉDIO POR PERGUNTA</Text>
        </View>
      </View>

      <View style={{ marginTop: 24 }}>
        <Text style={[compartilhado.etiqueta, { marginBottom: 9 }]}>REVISÃO DA PARTIDA</Text>
        {respostas.map((item, indice) => {
          const marcada = item.tempoEsgotado
            ? 'Tempo esgotado'
            : item.alternativas.find((alternativa) => alternativa.id === item.respostaEscolhida)?.texto || 'Sem resposta';
          const correta = item.alternativas.find((alternativa) => alternativa.id === item.respostaCorreta)?.texto || '—';
          return (
            <View key={item.perguntaId} style={estilos.revisao}>
              <Text style={estilos.revisaoTitulo}>
                {String(indice + 1).padStart(2, '0')}. {item.correta ? '✓' : '✕'} {item.pergunta}
              </Text>
              <Text style={estilos.revisaoTexto}>Sua resposta: {marcada}</Text>
              {!item.correta ? <Text style={[estilos.revisaoTexto, { color: cores.acerto }]}>Correta: {correta}</Text> : null}
              <Text style={estilos.revisaoTexto}>
                {item.pontos} pontos • {item.segundos.toFixed(1)} segundos{item.bonusRapido ? ' • bônus rápido' : ''}{item.perdeuVida ? ' • perdeu uma vida' : ''}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={estilos.botoes}>
        <BotaoRetro
          titulo="Jogar novamente"
          onPress={() => navigation.goBack()}
          onFocus={() => setIndiceAcao(0)}
          style={indiceAcao === 0 && estilos.botaoSelecionado}
        />
        <BotaoRetro
          titulo="Voltar ao menu"
          variante="neutro"
          onPress={() => navigation.navigate('Menu')}
          onFocus={() => setIndiceAcao(1)}
          style={indiceAcao === 1 && estilos.botaoSelecionado}
        />
        <Text style={estilos.dicaTeclado}>{esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'}  •  ENTER / ESPAÇO CONFIRMA</Text>
      </View>
    </ScrollView>
  );
}
