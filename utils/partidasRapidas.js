import embaralhar from './embaralhar';
import { CONFIGURACAO_QUIZ } from '../data/configuracao';

function listarBancos(categorias, obterPerguntas) {
  return categorias.map((categoria) => ({
    categoria,
    perguntas: obterPerguntas(categoria.id) || [],
  }));
}

export function resumirDisponibilidade(categorias, obterPerguntas) {
  const bancos = listarBancos(categorias, obterPerguntas);
  const categoriasComPerguntas = bancos.filter((banco) => banco.perguntas.length > 0);
  const categoriasElegiveis = bancos.filter(
    (banco) => banco.perguntas.length >= CONFIGURACAO_QUIZ.perguntasPadrao,
  );

  return {
    totalDisponivel: bancos.reduce((total, banco) => total + banco.perguntas.length, 0),
    quantidadeCategoriasComPerguntas: categoriasComPerguntas.length,
    quantidadeCategoriasElegiveis: categoriasElegiveis.length,
  };
}

export function criarPartidaCategoriaAleatoria(categorias, obterPerguntas) {
  const elegiveis = listarBancos(categorias, obterPerguntas).filter(
    (banco) => banco.perguntas.length >= CONFIGURACAO_QUIZ.perguntasPadrao,
  );

  if (elegiveis.length === 0) {
    return {
      sucesso: false,
      motivo: 'nenhuma-categoria-suficiente',
      minimo: CONFIGURACAO_QUIZ.perguntasPadrao,
    };
  }

  const categoriaSorteada = elegiveis[Math.floor(Math.random() * elegiveis.length)];
  return {
    sucesso: true,
    categoria: categoriaSorteada.categoria,
    perguntas: embaralhar(categoriaSorteada.perguntas).slice(0, CONFIGURACAO_QUIZ.perguntasPadrao),
  };
}

export function criarPartidaPerguntasAleatorias(categorias, obterPerguntas) {
  const bancosAtivos = listarBancos(categorias, obterPerguntas).filter(
    (banco) => banco.perguntas.length > 0,
  );
  const totalDisponivel = bancosAtivos.reduce((total, banco) => total + banco.perguntas.length, 0);
  const minimo = CONFIGURACAO_QUIZ.perguntasPadrao;

  if (bancosAtivos.length < 2) {
    return {
      sucesso: false,
      motivo: 'categorias-insuficientes',
      quantidadeCategorias: bancosAtivos.length,
      minimo,
      disponiveis: totalDisponivel,
    };
  }

  if (totalDisponivel < minimo) {
    return {
      sucesso: false,
      motivo: 'perguntas-insuficientes',
      minimo,
      disponiveis: totalDisponivel,
    };
  }

  const pool = bancosAtivos.flatMap(({ categoria, perguntas }) =>
    perguntas.map((pergunta, indice) => ({
      categoriaId: categoria.id,
      pergunta,
      chave: JSON.stringify([categoria.id, indice]),
    })),
  );

  // Reserva uma pergunta de cada uma de até dez categorias para garantir a mistura.
  const categoriasBase = embaralhar(bancosAtivos).slice(0, minimo);
  const selecionadas = categoriasBase.map(({ categoria, perguntas }) => {
    const indice = Math.floor(Math.random() * perguntas.length);
    return {
      categoriaId: categoria.id,
      pergunta: perguntas[indice],
      chave: JSON.stringify([categoria.id, indice]),
    };
  });

  const chavesSelecionadas = new Set(selecionadas.map((item) => item.chave));
  const restantes = pool.filter((item) => !chavesSelecionadas.has(item.chave));
  const vagas = minimo - selecionadas.length;
  const partida = [...selecionadas, ...embaralhar(restantes).slice(0, vagas)];

  return {
    sucesso: true,
    perguntas: embaralhar(partida).map((item) => item.pergunta),
    categoriasIncluidas: [...new Set(partida.map((item) => item.categoriaId))],
  };
}
