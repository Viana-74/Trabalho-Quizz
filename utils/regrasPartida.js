import { CONFIGURACAO_QUIZ } from '../data/configuracao';

/** Calcula pontuação e penalidade conforme a dificuldade escolhida. */
export function avaliarResposta({ modo = 'normal', correta, segundos, vidasAtuais }) {
  const regras = CONFIGURACAO_QUIZ.dificuldades[modo] || CONFIGURACAO_QUIZ.dificuldades.normal;
  const possuiVidas = Number.isInteger(regras.vidasIniciais) && regras.vidasIniciais > 0;
  const bonusRapido = correta
    && regras.bonusRapido > 0
    && segundos <= regras.limiteBonusRapidoSegundos;
  const pontos = correta
    ? regras.pontosPorAcerto + (bonusRapido ? regras.bonusRapido : 0)
    : 0;
  const perdeuVida = possuiVidas && !correta;
  const vidasRestantes = perdeuVida
    ? Math.max(0, vidasAtuais - 1)
    : vidasAtuais;

  return {
    pontos,
    bonusRapido,
    perdeuVida,
    vidasRestantes,
    encerraPorVidas: perdeuVida && vidasRestantes === 0,
  };
}
