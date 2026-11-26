import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio, sombraDura } from './fontes';

export default StyleSheet.create({
  lista: {
    gap: 10,
  },
  tema: {
    backgroundColor: cores.papel,
    borderWidth: 3,
    borderBottomWidth: 7,
    borderColor: cores.tinta,
    borderRadius: raio.medio,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...sombraDura(cores.sombra),
  },
  temaSelecionado: {
    borderColor: cores.sol,
    backgroundColor: cores.solClaro,
    ...sombraDura(cores.vermelho, 4),
  },
  icone: {
    width: 50,
    height: 50,
    borderRadius: raio.medio,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: cores.tinta,
  },
  iconeTexto: {
    ...fontes.pixel,
    color: cores.branco,
    fontSize: 12,
  },
  temaTitulo: {
    ...fontes.pixel,
    color: cores.tinta,
    fontSize: 12,
    lineHeight: 18,
  },
  temaDescricao: {
    color: cores.suave,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  temaContagem: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 8,
    lineHeight: 12,
    marginTop: 8,
  },
  seta: {
    ...fontes.pixel,
    color: cores.sol,
    fontSize: 20,
  },
  personalizar: {
    backgroundColor: cores.solClaro,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: cores.tinta,
    borderRadius: raio.medio,
    padding: 14,
  },
  personalizarSelecionado: {
    borderColor: cores.sol,
    ...sombraDura(cores.vermelho, 4),
  },
  painel: {
    backgroundColor: cores.papel,
    borderWidth: 3,
    borderBottomWidth: 7,
    borderColor: cores.tinta,
    borderRadius: raio.medio,
    padding: 14,
    marginTop: 12,
  },
  checklist: {
    marginTop: 6,
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  checklistSelecionado: {
    backgroundColor: cores.solClaro,
    borderWidth: 2,
    borderColor: cores.sol,
    borderRadius: raio.pequeno,
  },
  linhaNumero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    padding: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  linhaNumeroSelecionada: {
    borderColor: cores.sol,
    borderRadius: raio.pequeno,
  },
  botaoTecladoSelecionado: {
    borderWidth: 2,
    borderColor: cores.sol,
    borderRadius: raio.pequeno,
    padding: 3,
  },
  numero: {
    flex: 1,
    textAlign: 'center',
  },
  aviso: {
    color: cores.suave,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
  },
  rodape: {
    marginTop: 16,
    gap: 10,
  },
  dicaTeclado: {
    color: cores.suave,
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 4,
  },
});
