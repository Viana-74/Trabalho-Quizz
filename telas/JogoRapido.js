import { useCallback, useMemo, useRef, useState } from 'react';
import PressableArcade from '../componentes/PressableArcade';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import CabecalhoRetro from '../componentes/CabecalhoRetro';
import { useQuizData } from '../data/QuizContext';
import { usePreferencias } from '../data/PreferenciasContext';
import compartilhado from '../css/compartilhado';
import estilos from '../css/jogoRapido';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';
import alerta from '../utils/alerta';
import { aoPassarMouse } from '../utils/modoEntrada';
import {
  criarPartidaCategoriaAleatoria,
  criarPartidaPerguntasAleatorias,
  resumirDisponibilidade,
} from '../utils/partidasRapidas';

const OPCOES = [
  {
    id: 'categoria',
    numero: '01',
    titulo: 'CATEGORIA ALEATÓRIA',
    descricao: 'Uma categoria é sorteada. Você recebe 10 perguntas embaralhadas daquele tema.',
  },
  {
    id: 'perguntas',
    numero: '02',
    titulo: 'PERGUNTAS ALEATÓRIAS',
    descricao: 'Uma seleção com 10 perguntas embaralhadas, misturando categorias diferentes.',
  },
];

export default function JogoRapido({ navigation }) {
  const { categorias, obterPerguntas } = useQuizData();
  const { esquemaTeclado } = usePreferencias();
  const [indiceSelecionado, setIndiceSelecionado] = useState(0);
  const navegandoRef = useRef(false);
  const focada = useIsFocused();

  const disponibilidade = useMemo(
    () => resumirDisponibilidade(categorias, obterPerguntas),
    [categorias, obterPerguntas],
  );

  useFocusEffect(useCallback(() => {
    navegandoRef.current = false;
  }, []));

  function iniciarCategoriaAleatoria() {
    if (navegandoRef.current) return;

    const partida = criarPartidaCategoriaAleatoria(categorias, obterPerguntas);
    if (!partida.sucesso) {
      alerta(
        'Nenhuma categoria pronta',
        `Cada partida precisa de 10 perguntas. No momento, nenhuma categoria possui pelo menos ${partida.minimo}. Adicione perguntas na tela CATEGORIAS ou experimente PERGUNTAS ALEATÓRIAS.`,
      );
      return;
    }

    navegandoRef.current = true;
    navigation.navigate('Quiz', {
      titulo: `Categoria aleatória: ${partida.categoria.nome}`,
      perguntas: partida.perguntas,
    });
  }

  function iniciarPerguntasAleatorias() {
    if (navegandoRef.current) return;

    const partida = criarPartidaPerguntasAleatorias(categorias, obterPerguntas);
    if (!partida.sucesso) {
      if (partida.motivo === 'perguntas-insuficientes') {
        const faltam = partida.minimo - partida.disponiveis;
        alerta(
          'Ainda faltam perguntas',
          `Encontramos ${partida.disponiveis} perguntas somando as categorias. Esta modalidade precisa de ${partida.minimo}; adicione mais ${faltam} para começar.`,
        );
      } else {
        const faltam = Math.max(0, partida.minimo - partida.disponiveis);
        const statusCategorias = partida.quantidadeCategorias === 0
          ? 'Nenhuma categoria tem perguntas disponíveis.'
          : 'As perguntas estão concentradas em apenas uma categoria.';
        const avisoQuantidade = faltam === 1
          ? ' Também falta 1 pergunta para completar as 10 da partida.'
          : faltam > 1
            ? ` Também faltam ${faltam} perguntas para completar as 10 da partida.`
            : '';
        alerta(
          'Faltam categorias com conteúdo',
          `${statusCategorias} Para misturar perguntas, é necessário ter conteúdo em pelo menos duas categorias diferentes.${avisoQuantidade} Adicione perguntas em outra categoria e tente novamente.`,
        );
      }
      return;
    }

    navegandoRef.current = true;
    navigation.navigate('Quiz', {
      titulo: 'Perguntas aleatórias',
      perguntas: partida.perguntas,
    });
  }

  function iniciarOpcao(indice) {
    setIndiceSelecionado(indice);
    if (indice === 0) iniciarCategoriaAleatoria();
    else iniciarPerguntasAleatorias();
  }

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';

    if (tecla === 'Escape') {
      navigation.goBack();
      return true;
    }
    if (tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W')) {
      setIndiceSelecionado((atual) => (atual + OPCOES.length - 1) % OPCOES.length);
      return true;
    }
    if (tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S')) {
      setIndiceSelecionado((atual) => (atual + 1) % OPCOES.length);
      return true;
    }
    if (tecla === 'Enter') {
      iniciarOpcao(indiceSelecionado);
      return true;
    }
    return false;
  }

  useAtalhosTeclado(tratarTecla, focada);

  return (
    <ScrollView style={compartilhado.tela} contentContainerStyle={compartilhado.scroll}>
      <CabecalhoRetro
        titulo="Jogo rápido"
        descricao="Escolha como quer jogar. Uma partida começa em poucos segundos."
        onVoltar={() => navigation.goBack()}
      />

      <View style={estilos.lista}>
        {OPCOES.map((opcao, indice) => (
          <PressableArcade
            key={opcao.id}
            onPress={() => iniciarOpcao(indice)}
            onHoverIn={aoPassarMouse(() => setIndiceSelecionado(indice))}
            onFocus={() => setIndiceSelecionado(indice)}
            accessibilityRole="button"
            accessibilityState={{ selected: indiceSelecionado === indice }}
            style={[
              estilos.cartao,
              indiceSelecionado === indice && estilos.cartaoSelecionado,
            ]}
          >
            <View style={estilos.cartaoTopo}>
              <Text style={estilos.numero}>{opcao.numero}</Text>
              <Text style={estilos.indicador}>{indiceSelecionado === indice ? 'SELECIONADO' : 'MODO DE JOGO'}</Text>
              <Text style={estilos.seta}>›</Text>
            </View>
            <Text style={estilos.tituloOpcao}>{opcao.titulo}</Text>
            <Text style={estilos.descricao}>{opcao.descricao}</Text>
            <View style={estilos.cartaoRodape}>
              <Text style={estilos.acaoTexto}>ENTER / ESPAÇO / TOQUE PARA COMEÇAR</Text>
              <Text style={estilos.acaoSeta}>▶</Text>
            </View>
          </PressableArcade>
        ))}
      </View>

      <View style={estilos.disponibilidade}>
        <Text style={estilos.disponibilidadeTitulo}>BANCO DE PERGUNTAS</Text>
        <View style={estilos.estatisticas}>
          <View style={estilos.estatistica}>
            <Text style={estilos.valor}>{disponibilidade.quantidadeCategoriasComPerguntas}</Text>
            <Text style={estilos.rotulo}>CATEGORIAS COM CONTEÚDO</Text>
          </View>
          <View style={estilos.estatistica}>
            <Text style={estilos.valor}>{disponibilidade.totalDisponivel}</Text>
            <Text style={estilos.rotulo}>PERGUNTAS DISPONÍVEIS</Text>
          </View>
        </View>
        <Text style={estilos.notaDisponibilidade}>
          Categoria aleatória: {disponibilidade.quantidadeCategoriasElegiveis} categoria(s) com 10 ou mais perguntas.
        </Text>
      </View>

      <Text style={estilos.dicaTeclado}>
        {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'}  •  ENTER / ESPAÇO CONFIRMA  •  ESC VOLTA
      </Text>
    </ScrollView>
  );
}
