import { useEffect, useState } from 'react';
import PressableArcade from './PressableArcade';
import { Modal, Platform, ScrollView, Text, View } from 'react-native';

import BotaoRetro from './BotaoRetro';
import RadioRetro from './RadioRetro';
import { usePreferencias } from '../data/PreferenciasContext';
import cores from '../css/cores';
import compartilhado from '../css/compartilhado';
import estilos from '../css/opcoes';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';
import { aoPassarMouse } from '../utils/modoEntrada';
import {
  entrarEmTelaCheia,
  estaEmTelaCheiaNoNavegador,
  navegadorSuportaTelaCheia,
  sairDaTelaCheia,
} from '../utils/telaCheia';

const ESQUEMAS = [
  { id: 'wasd', titulo: 'WASD', descricao: 'W para cima e S para baixo.' },
  { id: 'setas', titulo: 'SETAS', descricao: 'Setas para cima e para baixo.' },
];
const INDICE_TELA_CHEIA = ESQUEMAS.length;
// Ordem do foco por teclado: esquemas, [tela cheia (somente Web)], botão FECHAR.
const INDICE_FECHAR = Platform.OS === 'web' ? ESQUEMAS.length + 1 : ESQUEMAS.length;
const TOTAL_ITENS = INDICE_FECHAR + 1;

function mensagemDaFalha(motivo) {
  if (motivo === 'nao-suportado') return 'Este navegador não oferece suporte à tela cheia.';
  if (motivo === 'permissao-negada') return 'O navegador recusou a tela cheia. Tente novamente pelo botão.';
  if (motivo === 'indisponivel') return 'A tela cheia pelo navegador está disponível somente na versão Web.';
  return 'Não foi possível alterar a tela cheia. Verifique as permissões do navegador.';
}

export default function ModalOpcoes({ visivel, onFechar }) {
  const {
    esquemaTeclado,
    telaCheiaPreferida,
    alterarEsquemaTeclado,
    alterarPreferenciaTelaCheia,
  } = usePreferencias();
  const [indice, setIndice] = useState(esquemaTeclado === 'wasd' ? 0 : 1);
  const [emTelaCheia, setEmTelaCheia] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [suporteTelaCheia, setSuporteTelaCheia] = useState(false);
  const [alterandoModoTela, setAlterandoModoTela] = useState(false);

  // Ao abrir o modal, o foco começa no esquema de teclado ativo.
  useEffect(() => {
    if (!visivel) return;
    setIndice(esquemaTeclado === 'wasd' ? 0 : 1);
    setMensagem('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visivel]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      setSuporteTelaCheia(false);
      setEmTelaCheia(false);
      return undefined;
    }

    const atualizarEstado = () => setEmTelaCheia(estaEmTelaCheiaNoNavegador());
    const suporte = navegadorSuportaTelaCheia();
    setSuporteTelaCheia(suporte);
    atualizarEstado();

    document.addEventListener('fullscreenchange', atualizarEstado);
    document.addEventListener('webkitfullscreenchange', atualizarEstado);
    return () => {
      document.removeEventListener('fullscreenchange', atualizarEstado);
      document.removeEventListener('webkitfullscreenchange', atualizarEstado);
    };
  }, []);

  async function alternarTelaCheia() {
    if (Platform.OS !== 'web' || !suporteTelaCheia || alterandoModoTela) return;

    setAlterandoModoTela(true);
    setMensagem('');

    if (emTelaCheia) {
      const resultado = await sairDaTelaCheia();
      if (resultado.sucesso) {
        const salvo = await alterarPreferenciaTelaCheia(false);
        setMensagem(salvo
          ? 'Tela cheia desativada. Sua preferência foi salva.'
          : 'Tela cheia desativada, mas não foi possível salvar a preferência.');
      } else {
        setMensagem(mensagemDaFalha(resultado.motivo));
      }
    } else {
      const resultado = await entrarEmTelaCheia();
      if (resultado.sucesso) {
        setEmTelaCheia(true);
        const salvo = await alterarPreferenciaTelaCheia(true);
        setMensagem(salvo
          ? 'Tela cheia ativada. Sua preferência foi salva.'
          : 'Tela cheia ativada, mas não foi possível salvar a preferência.');
      } else {
        setMensagem(mensagemDaFalha(resultado.motivo));
      }
    }

    setAlterandoModoTela(false);
  }

  async function alternarModoImersivo() {
    if (Platform.OS === 'web' || alterandoModoTela) return;

    setAlterandoModoTela(true);
    setMensagem('');
    const novaPreferencia = !telaCheiaPreferida;
    const salvo = await alterarPreferenciaTelaCheia(novaPreferencia);
    setMensagem(salvo
      ? novaPreferencia
        ? 'Modo imersivo ativado. A barra de status foi ocultada.'
        : 'Modo imersivo desativado. A barra de status voltou a aparecer.'
      : 'Não foi possível salvar a preferência do modo imersivo.');
    setAlterandoModoTela(false);
  }

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    if (tecla === 'Escape') {
      onFechar();
      return true;
    }

    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';

    if (tecla === anterior || tecla === anterior.toUpperCase()) {
      setIndice((atual) => (atual + TOTAL_ITENS - 1) % TOTAL_ITENS);
      return true;
    }
    if (tecla === proxima || tecla === proxima.toUpperCase()) {
      setIndice((atual) => (atual + 1) % TOTAL_ITENS);
      return true;
    }
    if (tecla === 'Enter') {
      if (indice === INDICE_FECHAR) onFechar();
      else if (indice === INDICE_TELA_CHEIA && Platform.OS === 'web') alternarTelaCheia();
      else if (indice < ESQUEMAS.length) escolher(ESQUEMAS[indice].id);
      return true;
    }
    // Com o modal aberto, nenhuma outra tecla deve chegar ao menu por trás.
    return true;
  }

  useAtalhosTeclado(tratarTecla, visivel);

  function escolher(esquema) {
    const posicao = ESQUEMAS.findIndex((item) => item.id === esquema);
    if (posicao < 0) return;
    setIndice(posicao);
    alterarEsquemaTeclado(esquema).then((salvo) => {
      if (!salvo) setMensagem('Não foi possível salvar a preferência de teclado.');
      else setMensagem('Preferência de teclado salva.');
    });
  }

  const rotuloTelaCheia = emTelaCheia
    ? 'SAIR DA TELA CHEIA'
    : telaCheiaPreferida ? 'ENTRAR EM TELA CHEIA' : 'ATIVAR TELA CHEIA';

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={onFechar}
      statusBarTranslucent
    >
      <View style={estilos.modalFundo}>
        <View style={estilos.modalCartao} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={estilos.modalConteudo} keyboardShouldPersistTaps="handled">
            <Text style={estilos.modalEtiqueta}>CONFIGURAÇÕES</Text>
            <Text style={estilos.modalTitulo}>OPÇÕES DE CONTROLE</Text>
            <Text style={estilos.modalDescricao}>
              Escolha como deseja navegar pelos menus e pelas alternativas durante o quiz.
            </Text>

      <Text style={compartilhado.etiqueta}>ESQUEMA DE TECLADO</Text>
      <View style={estilos.lista}>
        {ESQUEMAS.map((opcao, posicao) => {
          const ativa = esquemaTeclado === opcao.id;
          const focadaPeloTeclado = indice === posicao;
          return (
            <PressableArcade
              key={opcao.id}
              onPress={() => escolher(opcao.id)}
              onHoverIn={aoPassarMouse(() => setIndice(posicao))}
              onFocus={() => setIndice(posicao)}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativa }}
              style={[
                estilos.opcao,
                ativa && estilos.opcaoAtiva,
                focadaPeloTeclado && estilos.opcaoEmFoco,
              ]}
            >
              <RadioRetro selecionado={ativa} cor={cores.sol} tamanho={22} />
              <View style={estilos.textoOpcao}>
                <Text style={estilos.tituloOpcao}>{opcao.titulo}</Text>
                <Text style={estilos.descricaoOpcao}>{opcao.descricao}</Text>
              </View>
              {ativa ? <Text style={estilos.seloAtivo}>ATIVO</Text> : null}
            </PressableArcade>
          );
        })}
      </View>

      <Text style={estilos.ajuda}>
        Use {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'} para navegar e Enter ou Espaço para confirmar. No quiz, as teclas 1 a 8 respondem diretamente.
      </Text>

      <View style={estilos.separador} />
      <Text style={compartilhado.etiqueta}>{Platform.OS === 'web' ? 'TELA CHEIA' : 'MODO IMERSIVO'}</Text>

      {Platform.OS === 'web' ? (
        <PressableArcade
          onPress={alternarTelaCheia}
          onHoverIn={aoPassarMouse(() => setIndice(INDICE_TELA_CHEIA))}
          onFocus={() => setIndice(INDICE_TELA_CHEIA)}
          disabled={!suporteTelaCheia || alterandoModoTela}
          accessibilityRole="button"
          accessibilityState={{ disabled: !suporteTelaCheia || alterandoModoTela }}
          style={[
            estilos.cartaoTelaCheia,
            indice === INDICE_TELA_CHEIA && estilos.opcaoEmFoco,
            (!suporteTelaCheia || alterandoModoTela) && estilos.opcaoDesabilitada,
          ]}
        >
          <View style={estilos.textoOpcao}>
            <Text style={estilos.tituloOpcao}>{rotuloTelaCheia}</Text>
            <Text style={estilos.descricaoOpcao}>
              {emTelaCheia
                ? 'A janela está ocupando a tela.'
                : telaCheiaPreferida
                  ? 'Preferência salva. Clique para entrar nesta sessão.'
                  : 'Expande o jogo para ocupar a tela do navegador.'}
            </Text>
          </View>
          <View style={[
            estilos.indicadorTelaCheia,
            (emTelaCheia || telaCheiaPreferida) && estilos.indicadorTelaCheiaAtivo,
          ]}>
            <Text style={estilos.textoIndicador}>{emTelaCheia ? 'ATIVA' : telaCheiaPreferida ? 'SALVA' : 'OFF'}</Text>
          </View>
        </PressableArcade>
      ) : (
        <PressableArcade
          onPress={alternarModoImersivo}
          disabled={alterandoModoTela}
          accessibilityRole="switch"
          accessibilityState={{ checked: telaCheiaPreferida, disabled: alterandoModoTela }}
          style={[
            estilos.cartaoTelaCheia,
            telaCheiaPreferida && estilos.opcaoAtiva,
            alterandoModoTela && estilos.opcaoDesabilitada,
          ]}
        >
          <View style={estilos.textoOpcao}>
            <Text style={estilos.tituloOpcao}>
              {telaCheiaPreferida ? 'DESATIVAR MODO IMERSIVO' : 'ATIVAR MODO IMERSIVO'}
            </Text>
            <Text style={estilos.descricaoOpcao}>
              {telaCheiaPreferida
                ? 'A barra de status do sistema está oculta.'
                : 'Oculta a barra de status. A barra de navegação do sistema pode continuar visível.'}
            </Text>
          </View>
          <View style={[
            estilos.indicadorTelaCheia,
            telaCheiaPreferida && estilos.indicadorTelaCheiaAtivo,
          ]}>
            <Text style={estilos.textoIndicador}>{telaCheiaPreferida ? 'ATIVO' : 'OFF'}</Text>
          </View>
        </PressableArcade>
      )}

      {mensagem ? (
        <Text accessibilityLiveRegion="polite" style={estilos.mensagem}>{mensagem}</Text>
      ) : null}

      <Text style={estilos.nota}>
        {Platform.OS === 'web'
          ? 'O navegador exige uma ação do jogador para entrar em tela cheia. A preferência fica salva, mas é necessário clicar novamente ao abrir uma nova sessão. Pressione Esc para sair da tela cheia.'
          : 'Em Android/iOS, o modo imersivo oculta a barra de status do sistema. A barra de navegação pode continuar visível.'}
      </Text>

            <BotaoRetro
              titulo="Fechar"
              variante="neutro"
              onPress={onFechar}
              onFocus={() => setIndice(INDICE_FECHAR)}
              style={[estilos.botaoFechar, indice === INDICE_FECHAR && estilos.botaoFecharEmFoco]}
            />
            <Text style={estilos.modalDica}>
              {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'} NAVEGA • ENTER / ESPAÇO CONFIRMA • ESC FECHA
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
