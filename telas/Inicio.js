import { useCallback, useRef } from 'react';
import { Animated, Platform, Pressable, StatusBar, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import LogoArcade from '../componentes/LogoArcade';
import cores from '../css/cores';
import estilos from '../css/inicio';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';

// Para onde o START leva.
const TELA_APOS_START = 'Menu';

// Piscadas do flash: [opacidade, duração em ms]. Curto de propósito (~0,6 s).
const PISCADAS_START = [[1, 70], [0, 70], [1, 70], [0, 70], [1, 90], [0, 180]];
const USAR_DRIVER_NATIVO = Platform.OS !== 'web';

export default function Inicio({ navigation }) {
  const focada = useIsFocused();
  const iniciou = useRef(false);        // trava contra cliques repetidos
  const flash = useRef(new Animated.Value(0)).current;
  const piscar = useRef(new Animated.Value(1)).current;
  const laco = useRef(null);
  const sequencia = useRef(null);

  // Ao entrar (ou voltar) nesta tela: destrava, zera o flash e liga o "PRESS START" piscando.
  useFocusEffect(useCallback(() => {
    iniciou.current = false;
    flash.setValue(0);
    piscar.setValue(1);
    laco.current = Animated.loop(Animated.sequence([
      Animated.timing(piscar, { toValue: 0.15, duration: 500, useNativeDriver: USAR_DRIVER_NATIVO }),
      Animated.timing(piscar, { toValue: 1, duration: 500, useNativeDriver: USAR_DRIVER_NATIVO }),
    ]));
    laco.current.start();
    return () => {
      laco.current?.stop();
      sequencia.current?.stop();
    };
  }, [flash, piscar]));

  function apertarStart() {
    if (iniciou.current) return;        // ignora cliques durante o efeito
    iniciou.current = true;
    laco.current?.stop();
    piscar.setValue(1);

    sequencia.current = Animated.sequence(
      PISCADAS_START.map(([valor, duracao]) => Animated.timing(flash, {
        toValue: valor,
        duration: duracao,
        useNativeDriver: USAR_DRIVER_NATIVO,
      })),
    );
    // "finished" é falso se a tela perdeu o foco no meio do efeito: nesse caso não navega.
    sequencia.current.start(({ finished }) => {
      if (finished) navigation.navigate(TELA_APOS_START);
    });
  }

  function tratarTecla(evento) {
    if (normalizarTecla(evento) !== 'Enter') return false;
    apertarStart();
    return true;
  }

  useAtalhosTeclado(tratarTecla, focada);

  return (
    <Pressable style={estilos.fundo} onPress={apertarStart} accessibilityRole="button" accessibilityLabel="Começar o jogo">
      <StatusBar barStyle="light-content" backgroundColor={cores.fundo} />
      <View style={estilos.moldura}>
        <View style={estilos.topo}>
          <Text style={estilos.micro}>UM JOGO DE CONHECIMENTOS GERAIS</Text>
          <Text style={[estilos.micro, { marginTop: 8 }]}>INSERT COIN  •  PLAYER 01</Text>
        </View>

        <View style={estilos.logoArea}>
          <LogoArcade tamanho="grande" />
          <Text style={estilos.legenda}>Dez perguntas. Quatro alternativas. Uma chance de entrar para o placar.</Text>
        </View>

        <View style={estilos.rodape}>
          <Animated.Text style={[estilos.comecar, { opacity: piscar }]}>PRESS START</Animated.Text>
          <Text style={estilos.toque}>ENTER / ESPAÇO, CLIQUE OU TOQUE PARA COMEÇAR</Text>
          <View style={estilos.barra} />
          <Text style={estilos.dica}>ARTE • HISTÓRIA • INFORMÁTICA • VOCÊ</Text>
        </View>
      </View>

      {/* Flash do START: cobre a tela e não captura toques. */}
      <Animated.View pointerEvents="none" style={[estilos.flash, { opacity: flash }]} />
    </Pressable>
  );
}
