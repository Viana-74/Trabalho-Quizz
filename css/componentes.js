import { StyleSheet } from 'react-native';
import cores from './cores';
import { fontes, raio, sombraDura } from './fontes';

const estilos = StyleSheet.create({
  // Botão grosso: a borda de baixo faz o "degrau"; ao apertar, ele afunda.
  botao: {
    minHeight: 56,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: raio.medio,
    borderWidth: 3,
    borderBottomWidth: 7,
    borderColor: cores.contorno,
    ...sombraDura(cores.sombra),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  botaoPressionado: {
    borderBottomWidth: 3,
    marginTop: 4,
  },
  botaoPrimario: {
    backgroundColor: cores.vermelho,
  },
  botaoSecundario: {
    backgroundColor: cores.ceu,
  },
  botaoNeutro: {
    backgroundColor: cores.papel,
    borderColor: cores.tinta,
  },
  botaoPerigo: {
    backgroundColor: cores.erro,
  },
  botaoDesabilitado: {
    opacity: 0.4,
  },
  textoBotao: {
    ...fontes.pixel,
    color: cores.branco,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  textoBotaoEscuro: {
    color: cores.tinta,
  },

  topo: {
    marginBottom: 14,
  },
  topoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  voltar: {
    ...fontes.pixel,
    color: cores.tinta,
    fontSize: 9,
    backgroundColor: cores.papel,
    borderWidth: 2.5,
    borderColor: cores.tinta,
    borderRadius: raio.medio,
    paddingVertical: 8,
    paddingHorizontal: 12,
    overflow: 'hidden',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  tagTexto: {
    ...fontes.pixel,
    color: cores.suave,
    fontSize: 8,
  },
  radioCirculo: {
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default estilos;
