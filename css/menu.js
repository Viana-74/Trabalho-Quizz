import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio, sombraDura } from './fontes';

export default StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  fundo: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  moldura: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: 'transparent',
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topo: {
    alignItems: 'center',
    marginBottom: 44,
  },
  lista: {
    width: '100%',
    maxWidth: 420,
    gap: 10,
  },
  progressoCategorias: {
    width: '100%',
    maxWidth: 500,
    marginTop: -24,
    marginBottom: 22,
    padding: 11,
    backgroundColor: cores.fundo,
    borderWidth: 2,
    borderColor: cores.linha,
    borderRadius: raio.medio,
  },
  progressoTitulo: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 7,
    lineHeight: 13,
    textAlign: 'center',
    marginBottom: 8,
  },
  progressoLista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 7,
  },
  progressoItem: {
    flexGrow: 1,
    flexBasis: 105,
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 4,
    backgroundColor: cores.papel,
    borderWidth: 1.5,
    borderColor: cores.linha,
    borderRadius: raio.pequeno,
  },
  progressoCategoriaNome: {
    color: cores.tinta,
    fontSize: 8,
    fontWeight: '900',
    textAlign: 'center',
  },
  progressoEstrelas: {
    color: '#E5A52C',
    fontSize: 12,
    letterSpacing: 0.5,
    marginTop: 3,
  },

  item: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 14,
    backgroundColor: cores.fundo,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: cores.linha,
    borderRadius: raio.medio,
  },
  itemSelecionado: {
    backgroundColor: cores.vermelho,
    borderColor: cores.sol,
    ...sombraDura(cores.sombra, 4),
  },
  itemPressionado: {
    borderBottomWidth: 3,
    marginTop: 3,
  },
  cursor: {
    ...fontes.pixel,
    position: 'absolute',
    left: 14,
    color: cores.sol,
    fontSize: 14,
  },
  cursorDireito: {
    left: undefined,
    right: 14,
  },
  itemTexto: {
    ...fontes.pixel,
    color: cores.suave,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  itemTextoSelecionado: {
    color: cores.branco,
  },

  aviso: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 8,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 22,
  },
});
