// Monta a versão efetiva do banco sem modificar os arquivos originais.
export function perguntasPorCategoria(categoriaId, dados, bancosPadrao) {
  const removidas = new Set(dados.perguntasRemovidas || []);
  const originais = (bancosPadrao[categoriaId] || []).filter((pergunta) => !removidas.has(pergunta.id));
  const adicionadas = dados.perguntasAdicionadas?.[categoriaId] || [];
  const editadas = dados.perguntasEditadas || {};

  return [...originais, ...adicionadas].map((pergunta) => ({
    ...pergunta,
    ...(editadas[pergunta.id] || {}),
    id: pergunta.id,
  }));
}

export function normalizarNomeCategoria(nome) {
  return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}
