import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { ativarModoTeclado } from './modoEntrada';

// A mesma tecla física do teclado numérico pode produzir outra tecla quando o Num Lock está desligado.
export function normalizarTecla(evento) {
  if (evento.code === 'Space' || evento.key === ' ' || evento.key === 'Spacebar') {
    return 'Enter';
  }
  if (/^Numpad[0-9]$/.test(evento.code || '')) {
    return evento.code.replace('Numpad', '');
  }
  return evento.key;
}

// Atalhos globais são exclusivos da Web. O aplicativo nativo continua usando os controles de toque.
export default function useAtalhosTeclado(aoPressionar, ativo = true) {
  const callbackAtual = useRef(aoPressionar);

  useEffect(() => {
    callbackAtual.current = aoPressionar;
  }, [aoPressionar]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !ativo || typeof document === 'undefined') return undefined;

    function tratarEvento(evento) {
      if (evento.defaultPrevented || evento.repeat || evento.isComposing) return;
      if (evento.altKey || evento.ctrlKey || evento.metaKey) return;

      const alvo = evento.target;
      const tag = alvo?.tagName?.toLowerCase();
      const campoEditavel = ['input', 'textarea', 'select'].includes(tag)
        || alvo?.isContentEditable
        || alvo?.getAttribute?.('role') === 'textbox';

      // Nunca sequestra teclas enquanto o jogador digita em um campo.
      if (campoEditavel) return;

      const tratada = callbackAtual.current?.(evento);
      if (tratada) {
        ativarModoTeclado();
        evento.preventDefault();
      }
    }

    document.addEventListener('keydown', tratarEvento);
    return () => document.removeEventListener('keydown', tratarEvento);
  }, [ativo]);
}
