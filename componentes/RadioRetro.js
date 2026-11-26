import { View } from 'react-native';
import estilos from '../css/componentes';
import cores from '../css/cores';

// Apenas visual: quem recebe o toque é o Pressable que envolve o radio.
export default function RadioRetro({ selecionado = false, cor = cores.ceu, tamanho = 24 }) {
  const miolo = Math.round(tamanho / 2);
  return (
    <View
      style={[
        estilos.radioCirculo,
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2, borderColor: selecionado ? cor : cores.tinta, backgroundColor: cores.papel },
      ]}
    >
      {selecionado ? <View style={{ width: miolo, height: miolo, borderRadius: miolo / 2, backgroundColor: cor }} /> : null}
    </View>
  );
}
