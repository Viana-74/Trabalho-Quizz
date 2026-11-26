export const CONFIGURACAO_QUIZ = {
  perguntasPadrao: 10,
  pontosPorAcerto: 10,
  limiteBonusRapidoSegundos: 5,
  bonusRapido: 10,
  alternativasPadrao: 4,
  alternativasMinimas: 2,
  alternativasMaximas: 8,
  dificuldades: {
    facil: {
      vidasIniciais: null,
      tempoLimiteSegundos: 30,
      pontosPorAcerto: 10,
      limiteBonusRapidoSegundos: 0,
      bonusRapido: 0,
    },
    normal: {
      vidasIniciais: null,
      tempoLimiteSegundos: 20,
      pontosPorAcerto: 10,
      limiteBonusRapidoSegundos: 5,
      bonusRapido: 10,
    },
    hardcore: {
      vidasIniciais: 3,
      tempoLimiteSegundos: 10,
      pontosPorAcerto: 30,
      limiteBonusRapidoSegundos: 0,
      bonusRapido: 0,
    },
    ultramaster: {
      vidasIniciais: 1,
      tempoLimiteSegundos: 50,
      cronometroContinuo: true,
      pontosPorAcerto: 50,
      limiteBonusRapidoSegundos: 0,
      bonusRapido: 0,
    },
  },
  perguntasAleatoriasPersonalizado: 15,
  transicao: {
    esperaPrepararMs: 750,
    duracaoCrossfadeMs: 500,
    esperaResponderMs: 750,
    duracaoSaidaMs: 350,
  },
};

export const CHAVE_ARMAZENAMENTO = '@quiz-retro/dados-v1';
