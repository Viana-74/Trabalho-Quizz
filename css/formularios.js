import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio, sombraDura } from './fontes';

export default StyleSheet.create({
  grupo: {
    marginBottom: 12,
  },
  rotulo: {
    ...fontes.pixel,
    color: cores.tinta,
    fontSize: 9,
    lineHeight: 14,
    marginBottom: 8,
  },
  escolha: {
    backgroundColor: cores.papel,
    borderColor: cores.tinta,
    borderWidth: 3,
    borderRadius: raio.medio,
    paddingHorizontal: 10,
  },
  dica: {
    color: cores.suave,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
  },
  erro: {
    color: cores.erro,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 12,
  },

  // Editor de alternativas (estilo Google Forms)
  cartao: {
    backgroundColor: cores.papel,
    borderColor: cores.tinta,
    borderWidth: 3,
    borderBottomWidth: 7,
    borderRadius: raio.medio,
    padding: 14,
  },
  opcaoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
    borderRadius: raio.medio,
    paddingRight: 2,
  },
  opcaoLinhaCerta: {
    backgroundColor: cores.acertoClaro,
  },
  opcaoRadio: {
    padding: 8,
  },
  opcaoCampo: {
    flex: 1,
    borderWidth: 0,
    borderBottomWidth: 3,
    borderBottomColor: cores.linha,
    borderRadius: raio.medio,
    backgroundColor: 'transparent',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  opcaoCampoCerto: {
    borderBottomColor: cores.acerto,
  },
  opcaoRemover: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: raio.medio,
  },
  opcaoRemoverTexto: {
    color: cores.suave,
    fontSize: 18,
    fontWeight: '900',
  },
  opcaoDesabilitada: {
    opacity: 0.3,
  },
  opcaoAdicionar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  opcaoAdicionarTexto: {
    color: cores.ceu,
    fontSize: 15,
    fontWeight: '800',
  },
  seloCerta: {
    color: cores.acerto,
    fontSize: 12,
    fontWeight: '800',
  },
});
