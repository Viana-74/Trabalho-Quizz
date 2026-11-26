import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { useQuizData } from '../data/QuizContext';
import BotaoRetro from '../componentes/BotaoRetro';
import CabecalhoRetro from '../componentes/CabecalhoRetro';
import compartilhado from '../css/compartilhado';
import cores from '../css/cores';
import formularios from '../css/formularios';
import alerta from '../utils/alerta';

export default function NovaCategoria({ navigation }) {
  const { criarCategoria } = useQuizData();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (salvando) return;
    if (!nome.trim()) {
      alerta('Nome obrigatório', 'Digite um nome para a nova categoria.');
      return;
    }

    setSalvando(true);
    try {
      const categoria = await criarCategoria(nome, descricao);
      navigation.replace('EditorQuestao', { categoriaId: categoria.id, categoriaNome: categoria.nome });
    } catch (erro) {
      alerta('Não foi possível criar a categoria', erro?.message || 'Confira o nome e tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView style={compartilhado.tela} contentContainerStyle={compartilhado.scroll} keyboardShouldPersistTaps="handled">
      <CabecalhoRetro titulo="Nova categoria" descricao="Dê um nome para seu novo tema. Depois você já poderá cadastrar a primeira questão." onVoltar={() => navigation.goBack()} />

      <View style={formularios.grupo}>
        <Text style={formularios.rotulo}>Nome da categoria</Text>
        <TextInput
          value={nome}
          onChangeText={setNome}
          placeholder="Ex.: Cinema brasileiro"
          placeholderTextColor={cores.placeholder}
          maxLength={35}
          style={compartilhado.campo}
          returnKeyType="next"
        />
      </View>
      <View style={formularios.grupo}>
        <Text style={formularios.rotulo}>Descrição (opcional)</Text>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          placeholder="Sobre o que serão as perguntas?"
          placeholderTextColor={cores.placeholder}
          maxLength={100}
          style={[compartilhado.campo, { minHeight: 90, textAlignVertical: 'top' }]}
          multiline
        />
      </View>
      <BotaoRetro
        titulo={salvando ? 'Criando...' : 'Criar categoria e adicionar questão'}
        onPress={salvar}
        desabilitado={salvando}
      />
    </ScrollView>
  );
}
