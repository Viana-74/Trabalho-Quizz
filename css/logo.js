import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio } from './fontes';

// Logo do jogo em dois tamanhos: "grande" (tela inicial) e "pequeno" (menu).
export default StyleSheet.create({
  area: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sombra: {
    position: 'absolute',
    backgroundColor: cores.vermelho,
    borderRadius: raio.medio,
  },
  sombraGrande: {
    width: 250,
    height: 120,
    transform: [
      {
        translateX: 6,
      },
      {
        translateY: 6,
      },
    ],
  },
  sombraPequena: {
    width: 190,
    height: 74,
    transform: [
      {
        translateX: 4,
      },
      {
        translateY: 4,
      },
    ],
  },
  caixa: {
    backgroundColor: cores.ceu,
    borderColor: cores.sol,
    borderRadius: raio.medio,
  },
  caixaGrande: {
    paddingHorizontal: 24,
    paddingVertical: 22,
    borderWidth: 4,
  },
  caixaPequena: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderWidth: 3,
  },
  texto: {
    ...fontes.pixel,
    color: cores.sol,
    textShadowColor: cores.contorno,
    textShadowRadius: 0,
  },
  textoGrande: {
    fontSize: 38,
    lineHeight: 48,
    textShadowOffset: {
      width: 4,
      height: 4,
    },
  },
  textoPequeno: {
    fontSize: 26,
    lineHeight: 34,
    textShadowOffset: {
      width: 3,
      height: 3,
    },
  },
});
