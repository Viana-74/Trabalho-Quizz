export function calcularEstrelas(precisao) {
  if (precisao >= 95) return 5;
  if (precisao >= 85) return 4;
  if (precisao >= 75) return 3;
  if (precisao >= 60) return 2;
  if (precisao >= 40) return 1;
  return 0;
}

export function representarEstrelas(quantidade) {
  const estrelas = Math.max(0, Math.min(5, Number(quantidade) || 0));
  return `${'★'.repeat(estrelas)}${'☆'.repeat(5 - estrelas)}`;
}
