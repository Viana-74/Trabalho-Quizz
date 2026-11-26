import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio, sombraDura } from './fontes';

const compartilhado = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scroll: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  marca: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 10,
  },
  titulo: {
    ...fontes.pixel,
    color: cores.tinta,
    fontSize: 20,
    lineHeight: 30,
    textShadowColor: cores.vermelho,
    textShadowOffset: {
      width: 2,
      height: 2,
    },
    textShadowRadius: 0,
  },
  subtitulo: {
    ...fontes.texto,
    color: cores.suave,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  cartao: {
    backgroundColor: cores.papel,
    borderColor: cores.tinta,
    borderWidth: 3,
    borderBottomWidth: 7,
    borderRadius: raio.medio,
    padding: 18,
    ...sombraDura(cores.sombra),
  },
  etiqueta: {
    ...fontes.pixel,
    color: cores.suave,
    fontSize: 9,
    lineHeight: 14,
  },
  campo: {
    borderWidth: 3,
    borderColor: cores.tinta,
    backgroundColor: cores.papel,
    color: cores.tinta,
    borderRadius: raio.medio,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  divisor: {
    height: 2,
    backgroundColor: cores.linha,
    marginVertical: 12,
  },
});

export default compartilhado;
