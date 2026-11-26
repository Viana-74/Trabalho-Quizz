import embaralhar from './embaralhar';
import { CONFIGURACAO_QUIZ } from '../data/configuracao';

/**
 * Monta uma partida a partir da quantidade solicitada em cada categoria.
 * A função não altera os bancos originais nem o estado de persistência.
 */
export function criarPartidaPersonalizada(categorias, selecionadas, quantidades, obterPerguntas) {
  if (!Array.isArray(selecionadas) || selecionadas.length === 0) {
    return { sucesso: false, motivo: 'sem-categorias' };
  }

  const categoriasEscolhidas = selecionadas
    .map((id) => categorias.find((categoria) => categoria.id === id))
    .filter(Boolean);

  if (categoriasEscolhidas.length !== selecionadas.length) {
    return { sucesso: false, motivo: 'categoria-invalida' };
  }

  const partes = [];
  const resumo = [];

  for (const categoria of categoriasEscolhidas) {
    const quantidade = Number(quantidades?.[categoria.id]);
    const banco = obterPerguntas(categoria.id) || [];

    if (!Number.isInteger(quantidade) || quantidade < 1) {
      return {
        sucesso: false,
        motivo: 'quantidade-invalida',
        categoria,
      };
    }

    if (quantidade > banco.length) {
      return {
        sucesso: false,
        motivo: 'perguntas-insuficientes',
        categoria,
        solicitadas: quantidade,
        disponiveis: banco.length,
      };
    }

    partes.push(...embaralhar(banco).slice(0, quantidade));
    resumo.push({
      id: categoria.id,
      nome: categoria.nome,
      quantidade,
    });
  }

  // Protege contra IDs repetidos entre bancos personalizados e originais.
  const ids = new Set();
  const perguntasUnicas = partes.filter((pergunta) => {
    if (ids.has(pergunta.id)) return false;
    ids.add(pergunta.id);
    return true;
  });

  if (perguntasUnicas.length !== partes.length) {
    return { sucesso: false, motivo: 'ids-repetidos' };
  }

  return {
    sucesso: true,
    perguntas: embaralhar(perguntasUnicas),
    categorias: resumo,
    totalPerguntas: perguntasUnicas.length,
  };
}


/** Monta o desafio aleatório de 15 perguntas usando somente categorias-base. */
export function criarPartidaAleatoriaCategoriasBase(categorias, obterPerguntas) {
  const quantidade = CONFIGURACAO_QUIZ.perguntasAleatoriasPersonalizado;
  const identificadores = new Set();
  const bancosBase = categorias
    .filter((categoria) => !categoria.personalizada)
    .map((categoria) => ({
      categoria,
      perguntas: (obterPerguntas(categoria.id) || []).filter((pergunta) => {
        if (!pergunta?.id || identificadores.has(pergunta.id)) return false;
        identificadores.add(pergunta.id);
        return true;
      }),
    }))
    .filter((banco) => banco.perguntas.length > 0);
  const bancoUnico = bancosBase.flatMap(({ categoria, perguntas }) => perguntas.map((pergunta) => ({
    pergunta,
    categoriaId: categoria.id,
  })));

  if (bancoUnico.length < quantidade) {
    return {
      sucesso: false,
      motivo: 'perguntas-insuficientes',
      disponiveis: bancoUnico.length,
      solicitadas: quantidade,
    };
  }

  // Reserva uma pergunta de cada categoria-base disponível para garantir a mistura.
  const bancosParaGarantir = embaralhar(bancosBase).slice(0, quantidade);
  const selecionadas = bancosParaGarantir.map(({ categoria, perguntas }) => ({
    pergunta: embaralhar(perguntas)[0],
    categoriaId: categoria.id,
  }));
  const chavesSelecionadas = new Set(selecionadas.map((item) => item.pergunta.id));
  const restantes = bancoUnico.filter((item) => !chavesSelecionadas.has(item.pergunta.id));
  selecionadas.push(...embaralhar(restantes).slice(0, quantidade - selecionadas.length));
  return {
    sucesso: true,
    perguntas: embaralhar(selecionadas.map((item) => item.pergunta)),
    categoriasIncluidas: [...new Set(selecionadas.map((item) => item.categoriaId))],
    totalPerguntas: quantidade,
  };
}
