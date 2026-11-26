import { useCallback, useMemo, useRef, useState } from 'react';
import PressableArcade from '../componentes/PressableArcade';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { Checkbox } from 'react-native-paper';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import { useQuizData } from '../data/QuizContext';
import { CONFIGURACAO_QUIZ } from '../data/configuracao';
import embaralhar from '../utils/embaralhar';
import CabecalhoRetro from '../componentes/CabecalhoRetro';
import BotaoRetro from '../componentes/BotaoRetro';
import cores from '../css/cores';
import compartilhado from '../css/compartilhado';
import estilos from '../css/temas';
import { usePreferencias } from '../data/PreferenciasContext';
import useAtalhosTeclado, { normalizarTecla } from '../utils/teclado';
import alerta from '../utils/alerta';
import { aoPassarMouse } from '../utils/modoEntrada';

const simbolos = { arte: 'AR', historia: 'HI', informatica: 'TI', 'revisao-av2': 'AV' };

export default function Temas({ navigation }) {
  const { categorias, obterPerguntas } = useQuizData();
  const [modoPersonalizado, setModoPersonalizado] = useState(false);
  const [selecionadas, setSelecionadas] = useState([]);
  const [quantidade, setQuantidade] = useState(String(CONFIGURACAO_QUIZ.perguntasPadrao));
  const [indiceTeclado, setIndiceTeclado] = useState(0);
  const quantidadeRef = useRef(null);
  const navegandoRef = useRef(false);
  const focada = useIsFocused();
  const { esquemaTeclado } = usePreferencias();

  useFocusEffect(useCallback(() => {
    navegandoRef.current = false;
  }, []));

  const totalDisponivel = useMemo(() => selecionadas.reduce(
    (total, id) => total + obterPerguntas(id).length,
    0,
  ), [selecionadas, obterPerguntas]);

  function iniciarCategoria(categoria) {
    if (navegandoRef.current) return;
    const banco = obterPerguntas(categoria.id);
    if (banco.length < CONFIGURACAO_QUIZ.perguntasPadrao) {
      const faltam = CONFIGURACAO_QUIZ.perguntasPadrao - banco.length;
      alerta(
        'Faltam perguntas nesta categoria',
        `Esta partida precisa de 10 perguntas. A categoria tem ${banco.length} e precisa de mais ${faltam}. Você pode adicioná-las na Biblioteca ou montar um quiz personalizado.`,
      );
      return;
    }
    const perguntas = embaralhar(banco).slice(0, CONFIGURACAO_QUIZ.perguntasPadrao);
    navegandoRef.current = true;
    navigation.navigate('Quiz', { titulo: categoria.nome, perguntas });
  }

  function alternarModoPersonalizado() {
    setModoPersonalizado((valor) => !valor);
    setIndiceTeclado(0);
  }

  function alternarCategoria(id) {
    setSelecionadas((atuais) => atuais.includes(id)
      ? atuais.filter((item) => item !== id)
      : [...atuais, id]);
  }

  function iniciarPersonalizado() {
    if (navegandoRef.current) return;
    if (selecionadas.length === 0) {
      alerta('Escolha os temas', 'Marque pelo menos uma categoria para montar seu quiz.');
      return;
    }
    const numero = Number.parseInt(quantidade, 10);
    if (!Number.isInteger(numero) || numero < 1) {
      alerta('Quantidade inválida', 'Informe pelo menos uma pergunta.');
      return;
    }
    const banco = selecionadas.flatMap((id) => obterPerguntas(id));
    if (!banco.length) {
      alerta('Sem perguntas', 'As categorias escolhidas ainda não possuem perguntas.');
      return;
    }
    const limite = Math.min(numero, banco.length);
    const perguntas = embaralhar(banco).slice(0, limite);
    navegandoRef.current = true;
    navigation.navigate('Quiz', { titulo: 'Quiz personalizado', perguntas });
  }

  function tratarTecla(evento) {
    const tecla = normalizarTecla(evento);
    if (tecla === 'Escape') {
      navigation.goBack();
      return true;
    }
    const anterior = esquemaTeclado === 'wasd' ? 'w' : 'ArrowUp';
    const proxima = esquemaTeclado === 'wasd' ? 's' : 'ArrowDown';
    const totalOpcoes = modoPersonalizado ? categorias.length + 4 : categorias.length + 2;

    if (tecla === anterior || (esquemaTeclado === 'wasd' && tecla === 'W')) {
      setIndiceTeclado((atual) => (atual + totalOpcoes - 1) % totalOpcoes);
      return true;
    }
    if (tecla === proxima || (esquemaTeclado === 'wasd' && tecla === 'S')) {
      setIndiceTeclado((atual) => (atual + 1) % totalOpcoes);
      return true;
    }
    if (tecla !== 'Enter') return false;

    if (!modoPersonalizado) {
      if (indiceTeclado === categorias.length) {
        alternarModoPersonalizado();
      } else if (indiceTeclado === categorias.length + 1) {
        abrirBiblioteca();
      } else if (categorias[indiceTeclado]) {
        iniciarCategoria(categorias[indiceTeclado]);
      }
      return true;
    }

    if (indiceTeclado < categorias.length) {
      alternarCategoria(categorias[indiceTeclado].id);
    } else if (indiceTeclado === categorias.length) {
      quantidadeRef.current?.focus?.();
    } else if (indiceTeclado === categorias.length + 1) {
      iniciarPersonalizado();
    } else if (indiceTeclado === categorias.length + 2) {
      alternarModoPersonalizado();
    } else {
      abrirBiblioteca();
    }
    return true;
  }

  function abrirBiblioteca() {
    if (navegandoRef.current) return;
    navegandoRef.current = true;
    navigation.navigate('Biblioteca');
  }

  useAtalhosTeclado(tratarTecla, focada);

  return (
    <ScrollView style={compartilhado.tela} contentContainerStyle={compartilhado.scroll} keyboardShouldPersistTaps="handled">
      <CabecalhoRetro
        titulo="Escolha seu tema"
        descricao="Selecione uma categoria e prepare-se. Cada acerto vale pontos extras para quem responde rápido."
        onVoltar={() => navigation.goBack()}
      />

      <View style={estilos.lista}>
        {categorias.map((categoria, posicao) => (
          <PressableArcade
            key={categoria.id}
            onPress={() => { setIndiceTeclado(posicao); iniciarCategoria(categoria); }}
            onHoverIn={aoPassarMouse(() => setIndiceTeclado(posicao))}
            onFocus={() => setIndiceTeclado(posicao)}
            style={[estilos.tema, indiceTeclado === posicao && !modoPersonalizado && estilos.temaSelecionado]}
            accessibilityRole="button"
          >
            <View style={[estilos.icone, { backgroundColor: categoria.cor }]}>
              <Text style={estilos.iconeTexto}>{simbolos[categoria.id] || categoria.nome.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.temaTitulo}>{categoria.nome}</Text>
              <Text style={estilos.temaDescricao}>{categoria.descricao}</Text>
              <Text style={estilos.temaContagem}>{categoria.quantidade} QUESTÕES DISPONÍVEIS</Text>
            </View>
            <Text style={estilos.seta}>›</Text>
          </PressableArcade>
        ))}
      </View>

      <View style={estilos.rodape}>
        <View style={[estilos.personalizar, ((indiceTeclado === categorias.length && !modoPersonalizado) || (indiceTeclado === categorias.length + 2 && modoPersonalizado)) && estilos.personalizarSelecionado]}>
          <Text style={compartilhado.etiqueta}>MONTE SUA PARTIDA</Text>
          <Text style={{ color: cores.tinta, fontSize: 17, fontWeight: '900', marginTop: 5 }}>Modo personalizado</Text>
          <Text style={compartilhado.subtitulo}>Misture categorias e escolha quantas perguntas quer responder.</Text>
          <BotaoRetro
            titulo={modoPersonalizado ? 'Fechar personalização' : 'Escolher categorias'}
            variante="secundario"
            onPress={alternarModoPersonalizado}
            onFocus={() => setIndiceTeclado(modoPersonalizado ? categorias.length + 2 : categorias.length)}
            style={{ marginTop: 13 }}
          />
        </View>

        {modoPersonalizado ? (
          <View style={estilos.painel}>
            <Text style={compartilhado.etiqueta}>1. MARQUE OS TEMAS</Text>
            {categorias.map((categoria, posicao) => (
              <Checkbox.Item
                key={categoria.id}
                label={`${categoria.nome} (${categoria.quantidade})`}
                status={selecionadas.includes(categoria.id) ? 'checked' : 'unchecked'}
                onPress={() => { setIndiceTeclado(posicao); alternarCategoria(categoria.id); }}
                color={cores.ceu}
                uncheckedColor={cores.suave}
                labelStyle={{ color: cores.tinta, fontSize: 13, fontWeight: '700' }}
                style={[estilos.checklist, indiceTeclado === posicao && estilos.checklistSelecionado]}
                position="leading"
              />
            ))}
            <View style={compartilhado.divisor} />
            <Text style={compartilhado.etiqueta}>2. QUANTAS PERGUNTAS?</Text>
            <View style={[estilos.linhaNumero, indiceTeclado === categorias.length && estilos.linhaNumeroSelecionada]}>
              <TextInput
                ref={quantidadeRef}
                value={quantidade}
                onChangeText={(valor) => setQuantidade(valor.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                maxLength={3}
                style={[compartilhado.campo, estilos.numero]}
                accessibilityLabel="Quantidade de perguntas"
              />
              <Text style={{ color: cores.suave, fontSize: 12 }}>perguntas</Text>
            </View>
            <Text style={estilos.aviso}>Banco selecionado: {totalDisponivel} perguntas. A partida usará no máximo essa quantidade.</Text>
            <BotaoRetro
              titulo="Começar quiz"
              onPress={iniciarPersonalizado}
              onFocus={() => setIndiceTeclado(categorias.length + 1)}
              style={[{ marginTop: 15 }, indiceTeclado === categorias.length + 1 && estilos.botaoTecladoSelecionado]}
            />
          </View>
        ) : null}

        <BotaoRetro
          titulo="Criar e organizar perguntas"
          variante="neutro"
          onPress={abrirBiblioteca}
          onFocus={() => setIndiceTeclado(modoPersonalizado ? categorias.length + 3 : categorias.length + 1)}
          style={indiceTeclado === (modoPersonalizado ? categorias.length + 3 : categorias.length + 1) && estilos.botaoTecladoSelecionado}
        />
        <Text style={estilos.dicaTeclado}>
          {esquemaTeclado === 'wasd' ? 'W / S' : '↑ / ↓'}  •  ENTER / ESPAÇO SELECIONA
        </Text>
      </View>
    </ScrollView>
  );
}
