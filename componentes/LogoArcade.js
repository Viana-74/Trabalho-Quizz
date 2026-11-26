import { Text, View } from 'react-native';
import estilos from '../css/logo';

// Logo "QUIZ!" reutilizada na tela inicial (grande) e no menu (pequeno).
export default function LogoArcade({ tamanho = 'grande' }) {
  const grande = tamanho === 'grande';
  return (
    <View style={estilos.area}>
      <View style={[estilos.sombra, grande ? estilos.sombraGrande : estilos.sombraPequena]} />
      <View style={[estilos.caixa, grande ? estilos.caixaGrande : estilos.caixaPequena]}>
        <Text style={[estilos.texto, grande ? estilos.textoGrande : estilos.textoPequeno]}>QUIZ!</Text>
      </View>
    </View>
  );
}
