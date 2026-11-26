import { Text } from 'react-native';
import PressableArcade from './PressableArcade';
import estilos from '../css/menu';
import { aoPassarMouse } from '../utils/modoEntrada';

// Linha do menu arcade. "selecionado" mostra o cursor ▶ e o destaque vermelho.
// onSelecionar avisa quem usa que o mouse passou por cima (na Web) ou que o item recebeu foco.
export default function ItemMenu({ titulo, selecionado = false, onPress, onSelecionar }) {
  return (
    <PressableArcade
      onPress={onPress}
      onHoverIn={aoPassarMouse(onSelecionar)}
      onFocus={onSelecionar}
      accessibilityRole="button"
      accessibilityState={{ selected: selecionado }}
      style={({ pressed }) => [estilos.item, selecionado && estilos.itemSelecionado, pressed && estilos.itemPressionado]}
    >
      <Text style={estilos.cursor}>{selecionado ? '▶' : ''}</Text>
      <Text style={[estilos.itemTexto, selecionado && estilos.itemTextoSelecionado]}>{titulo}</Text>
      <Text style={[estilos.cursor, estilos.cursorDireito]}>{selecionado ? '◀' : ''}</Text>
    </PressableArcade>
  );
}
