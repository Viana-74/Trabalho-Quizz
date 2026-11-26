import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes } from './fontes';

export default StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  moldura: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: 'transparent',
    padding: 18,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topo: {
    alignItems: 'center',
    marginTop: 14,
  },
  micro: {
    ...fontes.pixel,
    color: cores.suave,
    fontSize: 8,
    lineHeight: 14,
    textAlign: 'center',
  },
  logoArea: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
  },
  legenda: {
    ...fontes.texto,
    color: cores.tinta,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 25,
    marginTop: 38,
    maxWidth: 280,
  },
  rodape: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  comecar: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
  },
  toque: {
    ...fontes.pixel,
    color: cores.tinta,
    fontSize: 8,
    lineHeight: 14,
    textAlign: 'center',
  },
  flash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: cores.branco,
  },
  dica: {
    ...fontes.pixel,
    color: cores.suave,
    fontSize: 7,
    lineHeight: 12,
    textAlign: 'center',
  },
  barra: {
    width: 90,
    height: 8,
    borderRadius: 0,
    borderWidth: 2,
    borderColor: cores.tinta,
    backgroundColor: cores.sol,
  },
});
