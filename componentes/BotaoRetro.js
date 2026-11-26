import { useRef } from 'react';
import { Animated, Pressable, Text, View, Platform } from 'react-native';
import estilos from '../css/componentes';

// O View de fora recebe o "style" de quem usa (margens etc.);
// o Pressable de dentro é o botão grosso que afunda quando é apertado.
export default function BotaoRetro({ titulo, onPress, onFocus, variante = 'primario', desabilitado = false, style, textoStyle }) {
  const escala = useRef(new Animated.Value(1)).current;
  const usarDriverNativo = Platform.OS !== 'web';
  const fundo = variante === 'secundario'
    ? estilos.botaoSecundario
    : variante === 'neutro'
      ? estilos.botaoNeutro
      : variante === 'perigo'
        ? estilos.botaoPerigo
        : estilos.botaoPrimario;
  const textoEscuro = variante === 'secundario' || variante === 'neutro';

  return (
    <View style={style}>
      <Animated.View style={{ transform: [{ scale: escala }] }}>
      <Pressable
        onPress={onPress}
        onFocus={onFocus}
        onPressIn={() => Animated.spring(escala, { toValue: 0.96, speed: 30, bounciness: 2, useNativeDriver: usarDriverNativo }).start()}
        onPressOut={() => Animated.spring(escala, { toValue: 1, speed: 24, bounciness: 5, useNativeDriver: usarDriverNativo }).start()}
        disabled={desabilitado}
        accessibilityRole="button"
        style={({ pressed }) => [
          estilos.botao,
          fundo,
          desabilitado && estilos.botaoDesabilitado,
          pressed && !desabilitado && estilos.botaoPressionado,
        ]}
      >
        <Text style={[estilos.textoBotao, textoEscuro && estilos.textoBotaoEscuro, textoStyle]}>{titulo}</Text>
      </Pressable>
      </Animated.View>
    </View>
  );
}
