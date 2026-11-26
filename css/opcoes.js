import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio, sombraDura } from './fontes';

export default StyleSheet.create({
  // Modal
  modalFundo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(3, 3, 20, 0.86)',
  },
  modalCartao: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '92%',
    backgroundColor: cores.papel,
    borderWidth: 4,
    borderBottomWidth: 8,
    borderColor: cores.sol,
    borderRadius: raio.medio,
    ...sombraDura(cores.sombra),
  },
  modalConteudo: {
    padding: 22,
  },
  modalEtiqueta: {
    ...fontes.pixel,
    color: cores.laranja,
    fontSize: 8,
    lineHeight: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  modalTitulo: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 10,
  },
  modalDescricao: {
    color: cores.tinta,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 18,
  },
  modalDica: {
    ...fontes.pixel,
    color: cores.suave,
    fontSize: 7,
    lineHeight: 13,
    textAlign: 'center',
    marginTop: 16,
  },
  botaoFechar: {
    marginTop: 18,
    borderWidth: 4,
    borderColor: 'transparent',
    borderRadius: raio.medio,
  },
  botaoFecharEmFoco: {
    borderColor: cores.sol,
  },

  lista: {
    gap: 10,
    marginTop: 10,
  },
  opcao: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: cores.papel,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: cores.linha,
    borderRadius: raio.medio,
  },
  opcaoAtiva: {
    borderColor: cores.sol,
    backgroundColor: cores.solClaro,
  },
  opcaoEmFoco: {
    ...sombraDura(cores.sombra, 4),
  },
  opcaoDesabilitada: {
    opacity: 0.65,
  },
  textoOpcao: {
    flex: 1,
    gap: 5,
  },
  tituloOpcao: {
    ...fontes.pixel,
    color: cores.tinta,
    fontSize: 12,
    lineHeight: 18,
  },
  descricaoOpcao: {
    color: cores.suave,
    fontSize: 13,
    lineHeight: 18,
  },
  seloAtivo: {
    ...fontes.pixel,
    color: cores.vermelho,
    fontSize: 8,
  },
  ajuda: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 8,
    lineHeight: 15,
    marginTop: 14,
  },
  separador: {
    height: 2,
    backgroundColor: cores.linha,
    marginVertical: 16,
  },
  cartaoTelaCheia: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    marginTop: 10,
    backgroundColor: cores.papel,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: cores.linha,
    borderRadius: raio.medio,
  },
  indicadorTelaCheia: {
    minWidth: 60,
    paddingVertical: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: cores.linha,
    backgroundColor: cores.fundo,
  },
  indicadorTelaCheiaAtivo: {
    borderColor: cores.sol,
    backgroundColor: cores.solClaro,
  },
  textoIndicador: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 8,
  },
  mensagem: {
    color: cores.acerto,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  nota: {
    color: cores.suave,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
});
