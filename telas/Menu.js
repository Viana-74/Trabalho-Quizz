import { useCallback, useRef, useState } from 'react';
import { ScrollView, StatusBar, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import ItemMenu from '../componentes/ItemMenu';
import LogoArcade from '../componentes/LogoArcade';
import ModalOpcoes from '../componentes/ModalOpcoes';
import cores from '../css/cores';
import estilos from '../css/menu';
import { usePreferencias } from '../data/PreferenciasContext';
import { useQuizData } from '../data/QuizContext';
import { representarEstrelas } from '../utils/estrelas';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';

// JOGO RÁPIDO e PERSONALIZADO têm fluxos próprios.
// OPÇÕES abre um modal (não uma tela) sobre o menu.
const OPCOES = [
  { id: 'rapido', titulo: 'JOGO RÁPIDO', tela: 'JogoRapido' },
  { id: 'personalizado', titulo: 'PERSONALIZADO', tela: 'Personalizado' },
  { id: 'categorias', titulo: 'CATEGORIAS', tela: 'Biblioteca' },
  { id: 'opcoes', titulo: 'OPÇÕES', modal: true },
  { id: 'sair', titulo: 'SAIR', tela: 'Inicio' },
];

export default function Menu({ navigation }) {
  const [indice, setIndice] = useState(0);
  const [opcoesAbertas, setOpcoesAbertas] = useState(false);
  const focada = useIsFocused();
  const { esquemaTeclado } = usePreferencias();
  const { categorias, progressoPersonalizado } = useQuizData();
  const destaques = categorias.map((categoria) => ({
    ...categoria,
    estrelas: Math.max(0, ...Object.values(progressoPersonalizado || {}).map((progresso) => Number(progresso?.[categoria.id]?.estrelas) || 0)),
  }));
  const navegando = useRef(false); // evita navegar duas vezes por cliques repetidos

  // Ao voltar para o menu, libera a navegação de novo.
  useFocusEffect(useCallback(() => {
    navegando.current = false;
  }, []));

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';

    if (tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W')) {
      setIndice((atual) => (atual + OPCOES.length - 1) % OPCOES.length);
      return true;
    }
    if (tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S')) {
      setIndice((atual) => (atual + 1) % OPCOES.length);
      return true;
    }
    if (tecla === 'Enter') {
      abrir(indice);
      return true;
    }
    return false;
  }

  // Com o modal aberto, as teclas pertencem a ele.
  useAtalhosTeclado(tratarTecla, focada && !opcoesAbertas);

  function abrir(posicao) {
    const opcao = OPCOES[posicao];
    setIndice(posicao);
    if (opcao.modal) {
      setOpcoesAbertas(true);
      return;
    }
    if (navegando.current) return;
    navegando.current = true;
    navigation.navigate(opcao.tela);
  }

  return (
    <View style={estilos.raiz}>
      <StatusBar barStyle="light-content" backgroundColor={cores.fundo} />
      <ScrollView style={estilos.fundo} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={estilos.moldura}>
          <View style={estilos.topo}>
            <LogoArcade tamanho="grande" />
          </View>

          <View style={estilos.progressoCategorias}>
            <Text style={estilos.progressoTitulo}>MELHORES ESTRELAS</Text>
            <View style={estilos.progressoLista}>
              {destaques.map((categoria) => (
                <View key={categoria.id} style={estilos.progressoItem}>
                  <Text style={estilos.progressoCategoriaNome} numberOfLines={1}>{categoria.nome.toUpperCase()}</Text>
                  <Text style={estilos.progressoEstrelas}>{representarEstrelas(categoria.estrelas)}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={estilos.lista} accessibilityRole="menu">
            {OPCOES.map((opcao, posicao) => (
              <ItemMenu
                key={opcao.id}
                titulo={opcao.titulo}
                selecionado={posicao === indice}
                onSelecionar={() => setIndice(posicao)}
                onPress={() => abrir(posicao)}
              />
            ))}
          </View>
        </View>

        <ModalOpcoes visivel={opcoesAbertas} onFechar={() => setOpcoesAbertas(false)} />
      </ScrollView>
    </View>
  );
}
