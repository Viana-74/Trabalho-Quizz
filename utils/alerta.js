import { Alert, Platform } from 'react-native';

// O Alert.alert do React Native não faz nada na Web: a janela nunca aparece e os botões
// (ex.: "Remover") nunca são executados. Aqui usamos window.confirm/alert na Web e o
// Alert nativo no celular, mantendo a mesma assinatura: alerta(titulo, mensagem, botoes).
export default function alerta(titulo, mensagem, botoes) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    Alert.alert(titulo, mensagem, botoes);
    return;
  }

  const texto = mensagem ? `${titulo}\n\n${mensagem}` : titulo;
  const lista = Array.isArray(botoes) ? botoes : [];
  const cancelar = lista.find((botao) => botao.style === 'cancel');
  const acoes = lista.filter((botao) => botao !== cancelar);

  // Sem botões, ou só com um botão de confirmação: janela informativa simples.
  if (lista.length === 0 || (lista.length === 1 && !cancelar)) {
    window.alert(texto);
    lista[0]?.onPress?.();
    return;
  }

  // Com "Cancelar" + ação: janela de confirmação.
  const confirmado = window.confirm(texto);
  if (confirmado) acoes[0]?.onPress?.();
  else cancelar?.onPress?.();
}
