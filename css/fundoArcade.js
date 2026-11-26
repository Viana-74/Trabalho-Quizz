import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes } from './fontes';

export default StyleSheet.create({
  camada: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  item: {
    position: 'absolute',
  },
  sprite: {
    position: 'relative',
  },
  pixel: {
    position: 'absolute',
  },
  bloco: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderBottomWidth: 7,
    borderColor: cores.contorno,
  },
  blocoLetra: {
    ...fontes.pixel,
    color: cores.branco,
    textShadowColor: cores.contorno,
    textShadowOffset: {
      width: 2,
      height: 2,
    },
    textShadowRadius: 0,
  },
});
