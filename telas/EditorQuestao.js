import { useEffect, useRef, useState } from 'react';
import PressableArcade from '../componentes/PressableArcade';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { CONFIGURACAO_QUIZ } from '../data/configuracao';
import { useQuizData } from '../data/QuizContext';
import BotaoRetro from '../componentes/BotaoRetro';
import CabecalhoRetro from '../componentes/CabecalhoRetro';
import RadioRetro from '../componentes/RadioRetro';
import compartilhado from '../css/compartilhado';
import cores from '../css/cores';
import formularios from '../css/formularios';
import alerta from '../utils/alerta';

const { alternativasPadrao, alternativasMinimas, alternativasMaximas } = CONFIGURACAO_QUIZ;

export default function EditorQuestao({ navigation, route }) {
  const { categoriaId, categoriaNome, perguntaId } = route.params;
  const { obterPerguntas, adicionarPergunta, editarPergunta } = useQuizData();
  const perguntaExistente = perguntaId
    ? obterPerguntas(categoriaId).find((item) => item.id === perguntaId)
    : null;
  const editando = Boolean(perguntaId);

  // A chave é local à tela; os ids persistidos das alternativas são regenerados ao salvar.
  const contador = useRef(0);
  const novaOpcao = (texto = '') => ({ chave: `opcao-${contador.current++}`, texto });

  const [pergunta, setPergunta] = useState('');
  const [opcoes, setOpcoes] = useState([]);
  const [corretaChave, setCorretaChave] = useState('');
  const [explicacao, setExplicacao] = useState('');
  const [focoChave, setFocoChave] = useState(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    contador.current = 0;
    if (perguntaExistente) {
      const existentes = perguntaExistente.alternativas.map((alternativa) => novaOpcao(alternativa.texto));
      const indiceCorreto = perguntaExistente.alternativas.findIndex(
        (alternativa) => alternativa.id === perguntaExistente.correta,
      );
      setPergunta(perguntaExistente.pergunta || '');
      setOpcoes(existentes);
      setCorretaChave(existentes[Math.max(0, indiceCorreto)]?.chave || existentes[0]?.chave || '');
      setExplicacao(perguntaExistente.explicacao || '');
      setFocoChave(null);
      return;
    }

    const iniciais = Array.from({ length: alternativasPadrao }, () => novaOpcao());
    setPergunta('');
    setOpcoes(iniciais);
    setCorretaChave(iniciais[0].chave);
    setExplicacao('');
    setFocoChave(null);
  }, [categoriaId, perguntaId, perguntaExistente?.id]);

  function atualizarOpcao(chave, texto) {
    setOpcoes((atuais) => atuais.map((item) => item.chave === chave ? { ...item, texto } : item));
  }

  function adicionarOpcao() {
    if (opcoes.length >= alternativasMaximas) return;
    const opcao = novaOpcao();
    setOpcoes((atuais) => [...atuais, opcao]);
    setFocoChave(opcao.chave);
  }

  function removerOpcao(chave) {
    if (opcoes.length <= alternativasMinimas) return;
    const restantes = opcoes.filter((item) => item.chave !== chave);
    setOpcoes(restantes);
    if (corretaChave === chave) setCorretaChave(restantes[0].chave);
  }

  async function salvar() {
    if (salvando) return;
    if (!pergunta.trim()) {
      alerta('Pergunta vazia', 'Escreva o enunciado da pergunta.');
      return;
    }
    if (opcoes.length < alternativasMinimas || opcoes.some((item) => !item.texto.trim())) {
      alerta('Alternativas incompletas', `Preencha as alternativas. São necessárias pelo menos ${alternativasMinimas}.`);
      return;
    }

    const posicaoCorreta = opcoes.findIndex((item) => item.chave === corretaChave);
    if (posicaoCorreta < 0) {
      alerta('Resposta correta não selecionada', 'Marque qual alternativa é a resposta correta.');
      return;
    }

    const alternativas = opcoes.map((item, indice) => ({
      id: String.fromCharCode(97 + indice),
      texto: item.texto.trim(),
    }));
    const dadosPergunta = {
      pergunta: pergunta.trim(),
      alternativas,
      correta: alternativas[posicaoCorreta].id,
      explicacao: explicacao.trim(),
    };

    setSalvando(true);
    try {
      if (editando) {
        await editarPergunta(categoriaId, perguntaId, dadosPergunta);
      } else {
        await adicionarPergunta(categoriaId, dadosPergunta);
      }
      alerta(
        editando ? 'Alterações salvas!' : 'Questão salva!',
        editando
          ? `A pergunta foi atualizada na categoria ${categoriaNome}.`
          : `A pergunta foi adicionada à categoria ${categoriaNome}.`,
        [{ text: 'Continuar', onPress: () => navigation.navigate('Biblioteca') }],
      );
    } catch (erro) {
      alerta('Não foi possível salvar', erro?.message || 'Confira os dados e tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  const podeRemover = opcoes.length > alternativasMinimas;
  const podeAdicionar = opcoes.length < alternativasMaximas;

  return (
    <ScrollView style={compartilhado.tela} contentContainerStyle={compartilhado.scroll} keyboardShouldPersistTaps="handled">
      <CabecalhoRetro
        titulo={editando ? 'Editar pergunta' : 'Criar pergunta'}
        descricao={editando
          ? `Altere o enunciado, as alternativas e a resposta correta da categoria ${categoriaNome}.`
          : `Nova questão para a categoria ${categoriaNome}.`}
        onVoltar={() => navigation.goBack()}
      />

      {editando && !perguntaExistente ? (
        <View style={formularios.cartao}>
          <Text style={formularios.dica}>Esta pergunta não está mais disponível. Volte à biblioteca e selecione outra.</Text>
          <BotaoRetro titulo="Voltar para categorias" onPress={() => navigation.navigate('Biblioteca')} />
        </View>
      ) : (
        <>
          <View style={[formularios.cartao, formularios.grupo]}>
            <Text style={formularios.rotulo}>Pergunta</Text>
            <TextInput
              value={pergunta}
              onChangeText={setPergunta}
              placeholder="Digite sua pergunta..."
              placeholderTextColor={cores.placeholder}
              style={[compartilhado.campo, { minHeight: 90, textAlignVertical: 'top' }]}
              multiline
              maxLength={240}
            />

            <Text style={[formularios.rotulo, { marginTop: 18 }]}>Alternativas</Text>
            {opcoes.map((opcao, indice) => {
              const ehCorreta = opcao.chave === corretaChave;
              return (
                <View key={opcao.chave} style={[formularios.opcaoLinha, ehCorreta && formularios.opcaoLinhaCerta]}>
                  <PressableArcade
                    onPress={() => setCorretaChave(opcao.chave)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: ehCorreta }}
                    accessibilityLabel={`Marcar alternativa ${indice + 1} como correta`}
                    style={formularios.opcaoRadio}
                  >
                    <RadioRetro selecionado={ehCorreta} cor={cores.acerto} />
                  </PressableArcade>
                  <TextInput
                    value={opcao.texto}
                    onChangeText={(valor) => atualizarOpcao(opcao.chave, valor)}
                    placeholder={`Opção ${indice + 1}`}
                    placeholderTextColor={cores.placeholder}
                    maxLength={90}
                    autoFocus={opcao.chave === focoChave}
                    style={[compartilhado.campo, formularios.opcaoCampo, ehCorreta && formularios.opcaoCampoCerto]}
                  />
                  <PressableArcade
                    onPress={() => removerOpcao(opcao.chave)}
                    disabled={!podeRemover}
                    accessibilityRole="button"
                    accessibilityLabel={`Remover alternativa ${indice + 1}`}
                    style={[formularios.opcaoRemover, !podeRemover && formularios.opcaoDesabilitada]}
                  >
                    <Text style={formularios.opcaoRemoverTexto}>✕</Text>
                  </PressableArcade>
                </View>
              );
            })}

            {podeAdicionar ? (
              <PressableArcade onPress={adicionarOpcao} accessibilityRole="button" style={formularios.opcaoAdicionar}>
                <View style={formularios.opcaoRadio}><RadioRetro selecionado={false} cor={cores.suave} /></View>
                <Text style={formularios.opcaoAdicionarTexto}>Adicionar alternativa</Text>
              </PressableArcade>
            ) : (
              <Text style={formularios.dica}>Limite de {alternativasMaximas} alternativas atingido.</Text>
            )}

            <Text style={formularios.dica}>Toque no círculo ao lado de uma alternativa para marcá-la como a resposta correta (em verde).</Text>
          </View>

          <View style={formularios.grupo}>
            <Text style={formularios.rotulo}>Explicação da resposta (opcional)</Text>
            <TextInput
              value={explicacao}
              onChangeText={setExplicacao}
              placeholder="Aparece depois que o jogador confirmar a resposta."
              placeholderTextColor={cores.placeholder}
              style={[compartilhado.campo, { minHeight: 70, textAlignVertical: 'top' }]}
              multiline
              maxLength={200}
            />
            <Text style={formularios.dica}>A questão será embaralhada junto com as outras da categoria durante o quiz.</Text>
          </View>

          <BotaoRetro
            titulo={salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Salvar pergunta'}
            onPress={salvar}
            desabilitado={salvando}
          />
        </>
      )}
    </ScrollView>
  );
}
