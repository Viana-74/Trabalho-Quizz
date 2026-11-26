import { Platform } from 'react-native';

// Controla se o jogador está usando o TECLADO ou o MOUSE (somente Web).
// - Teclas de navegação ligam o modo teclado.
// - Clique, toque ou movimento real do mouse desligam o modo teclado.
// Enquanto o modo teclado está desligado, as telas não rolam sozinhas para acompanhar o foco
// e o mouse passando por cima apenas destaca o item, sem mover a tela.
let modoTeclado = false;
let ultimaPosicao = null;
let instalado = false;

export function modoTecladoAtivo() {
  return modoTeclado;
}

export function ativarModoTeclado() {
  modoTeclado = true;
}

export function desativarModoTeclado() {
  modoTeclado = false;
}

function instalarDetectores() {
  if (instalado || Platform.OS !== 'web' || typeof document === 'undefined') return;
  instalado = true;

  // Captura (true) para rodar antes de qualquer handler de clique das telas.
  document.addEventListener('pointerdown', desativarModoTeclado, true);
  document.addEventListener('mousedown', desativarModoTeclado, true);
  document.addEventListener('touchstart', desativarModoTeclado, true);

  document.addEventListener('mousemove', (evento) => {
    const mudou = !ultimaPosicao
      || ultimaPosicao.x !== evento.clientX
      || ultimaPosicao.y !== evento.clientY;
    ultimaPosicao = { x: evento.clientX, y: evento.clientY };
    // Rolar a tela com o teclado faz o navegador disparar mousemove sem o mouse sair do lugar.
    // Por isso só conta movimento com a posição realmente diferente.
    if (mudou) desativarModoTeclado();
  }, true);
}

instalarDetectores();

// Use em onHoverIn: destaca o item sob o mouse, mas ignora o "hover falso" que o navegador
// gera quando o teclado rola a tela e o item passa por baixo do cursor parado.
export function aoPassarMouse(acao) {
  return () => {
    if (Platform.OS !== 'web') {
      acao();
      return;
    }
    // O mousemove real chega logo depois do hover; esperar um tick deixa o modo atualizar antes.
    setTimeout(() => {
      if (!modoTeclado) acao();
    }, 0);
  };
}
