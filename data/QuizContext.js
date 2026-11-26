import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import perguntasArte from './arte';
import perguntasHistoria from './historia';
import perguntasInformatica from './informatica';
import perguntasRevisaoAv2 from './revisaoAv2';
import categoriasPadrao from './categorias';
import { CHAVE_ARMAZENAMENTO } from './configuracao';
import { normalizarNomeCategoria, perguntasPorCategoria } from './perguntasEfetivas';
import cores from '../css/cores';
import { calcularEstrelas } from '../utils/estrelas';

const bancosPadrao = {
  arte: perguntasArte,
  historia: perguntasHistoria,
  informatica: perguntasInformatica,
  'revisao-av2': perguntasRevisaoAv2,
};

const estadoInicial = {
  categoriasPersonalizadas: [],
  perguntasAdicionadas: {},
  perguntasRemovidas: [],
  perguntasEditadas: {},
  progressoPersonalizado: {},
};

const QuizContext = createContext(null);

export function QuizProvider({ children }) {
  const [dados, setDados] = useState(estadoInicial);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const salvo = await AsyncStorage.getItem(CHAVE_ARMAZENAMENTO);
        if (salvo && ativo) {
          const convertido = JSON.parse(salvo);
          setDados({
            ...estadoInicial,
            ...convertido,
            categoriasPersonalizadas: convertido.categoriasPersonalizadas || [],
            perguntasAdicionadas: convertido.perguntasAdicionadas || {},
            perguntasRemovidas: convertido.perguntasRemovidas || [],
            perguntasEditadas: convertido.perguntasEditadas || {},
            progressoPersonalizado: convertido.progressoPersonalizado || {},
          });
        }
      } catch (erro) {
        console.warn('Não foi possível carregar os dados personalizados:', erro);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDados();
    return () => { ativo = false; };
  }, []);

  const salvar = useCallback(async (novosDados) => {
    try {
      await AsyncStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(novosDados));
      setDados(novosDados);
      return true;
    } catch (erro) {
      console.warn('Não foi possível salvar os dados personalizados:', erro);
      throw new Error('Não foi possível salvar as alterações neste dispositivo. Tente novamente.');
    }
  }, []);

  const categorias = useMemo(() => {
    const padrao = categoriasPadrao.map((categoria) => ({
      ...categoria,
      personalizada: false,
      quantidade: perguntasPorCategoria(categoria.id, dados, bancosPadrao).length,
    }));
    const personalizadas = dados.categoriasPersonalizadas.map((categoria) => ({
      ...categoria,
      personalizada: true,
      quantidade: perguntasPorCategoria(categoria.id, dados, bancosPadrao).length,
    }));
    return [...padrao, ...personalizadas];
  }, [dados]);

  const obterPerguntas = useCallback((categoriaId) => {
    return perguntasPorCategoria(categoriaId, dados, bancosPadrao);
  }, [dados]);

  const criarCategoria = useCallback(async (nome, descricao = '') => {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) throw new Error('Digite um nome para a categoria.');

    const nomeNormalizado = normalizarNomeCategoria(nomeLimpo);
    const nomeExiste = [...categoriasPadrao, ...dados.categoriasPersonalizadas]
      .some((categoria) => normalizarNomeCategoria(categoria.nome) === nomeNormalizado);
    if (nomeExiste) throw new Error('Já existe uma categoria com esse nome. Escolha outro nome.');

    const categoria = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      nome: nomeLimpo,
      descricao: descricao.trim() || 'Categoria criada por você.',
      cor: '#0E9AA7',
    };
    const novosDados = {
      ...dados,
      categoriasPersonalizadas: [...dados.categoriasPersonalizadas, categoria],
    };
    await salvar(novosDados);
    return categoria;
  }, [dados, salvar]);

  const adicionarPergunta = useCallback(async (categoriaId, pergunta) => {
    const categoriaExiste = [...categoriasPadrao, ...dados.categoriasPersonalizadas]
      .some((categoria) => categoria.id === categoriaId);
    if (!categoriaExiste) throw new Error('A categoria selecionada não existe mais.');

    const perguntaNova = {
      ...pergunta,
      id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    };
    const novasAdicoes = {
      ...dados.perguntasAdicionadas,
      [categoriaId]: [...(dados.perguntasAdicionadas[categoriaId] || []), perguntaNova],
    };
    await salvar({ ...dados, perguntasAdicionadas: novasAdicoes });
    return perguntaNova;
  }, [dados, salvar]);

  const editarPergunta = useCallback(async (categoriaId, perguntaId, alteracoes) => {
    const perguntaExiste = perguntasPorCategoria(categoriaId, dados, bancosPadrao)
      .some((pergunta) => pergunta.id === perguntaId);
    if (!perguntaExiste) throw new Error('Essa pergunta não foi encontrada. Atualize a biblioteca e tente novamente.');

    const perguntasEditadas = {
      ...dados.perguntasEditadas,
      [perguntaId]: {
        ...dados.perguntasEditadas[perguntaId],
        ...alteracoes,
        id: perguntaId,
      },
    };
    await salvar({ ...dados, perguntasEditadas });
    return perguntasPorCategoria(categoriaId, { ...dados, perguntasEditadas }, bancosPadrao)
      .find((pergunta) => pergunta.id === perguntaId);
  }, [dados, salvar]);

  const removerPergunta = useCallback(async (categoriaId, perguntaId) => {
    const perguntasAtuais = perguntasPorCategoria(categoriaId, dados, bancosPadrao);
    if (!perguntasAtuais.some((pergunta) => pergunta.id === perguntaId)) return false;

    const pertenceAoBanco = (bancosPadrao[categoriaId] || [])
      .some((pergunta) => pergunta.id === perguntaId);

    const perguntasEditadas = { ...dados.perguntasEditadas };
    delete perguntasEditadas[perguntaId];

    if (pertenceAoBanco) {
      const removidas = dados.perguntasRemovidas.includes(perguntaId)
        ? dados.perguntasRemovidas
        : [...dados.perguntasRemovidas, perguntaId];
      await salvar({ ...dados, perguntasRemovidas: removidas, perguntasEditadas });
      return true;
    }

    const novasAdicoes = {
      ...dados.perguntasAdicionadas,
      [categoriaId]: (dados.perguntasAdicionadas[categoriaId] || []).filter((item) => item.id !== perguntaId),
    };
    await salvar({ ...dados, perguntasAdicionadas: novasAdicoes, perguntasEditadas });
    return true;
  }, [dados, salvar]);

  const removerCategoria = useCallback(async (categoriaId) => {
    const categoriaPersonalizada = dados.categoriasPersonalizadas
      .some((categoria) => categoria.id === categoriaId);
    if (!categoriaPersonalizada) return false;

    const idsPerguntas = new Set((dados.perguntasAdicionadas[categoriaId] || []).map((pergunta) => pergunta.id));
    const novasCategorias = dados.categoriasPersonalizadas.filter((item) => item.id !== categoriaId);
    const novasAdicoes = { ...dados.perguntasAdicionadas };
    delete novasAdicoes[categoriaId];
    const perguntasEditadas = { ...dados.perguntasEditadas };
    idsPerguntas.forEach((id) => { delete perguntasEditadas[id]; });

    await salvar({
      ...dados,
      categoriasPersonalizadas: novasCategorias,
      perguntasAdicionadas: novasAdicoes,
      perguntasEditadas,
    });
    return true;
  }, [dados, salvar]);

  const registrarResultadoCategoria = useCallback(async (categoriaId, dificuldade, precisao) => {
    const estrelas = calcularEstrelas(precisao);
    const progressoAtual = dados.progressoPersonalizado || {};
    const progressoDificuldade = progressoAtual[dificuldade] || {};
    const anterior = progressoDificuldade[categoriaId] || {};
    const novoRegistro = {
      concluida: true,
      estrelas: Math.max(Number(anterior.estrelas) || 0, estrelas),
      melhorPrecisao: Math.max(Number(anterior.melhorPrecisao) || 0, precisao),
      ultimaPrecisao: precisao,
      tentativas: (Number(anterior.tentativas) || 0) + 1,
    };
    const progressoPersonalizado = {
      ...progressoAtual,
      [dificuldade]: {
        ...progressoDificuldade,
        [categoriaId]: novoRegistro,
      },
    };

    await salvar({ ...dados, progressoPersonalizado });
    return novoRegistro;
  }, [dados, salvar]);

  const valor = useMemo(() => ({
    carregando,
    categorias,
    obterPerguntas,
    criarCategoria,
    adicionarPergunta,
    editarPergunta,
    removerPergunta,
    removerCategoria,
    progressoPersonalizado: dados.progressoPersonalizado || {},
    registrarResultadoCategoria,
  }), [carregando, categorias, obterPerguntas, criarCategoria, adicionarPergunta, editarPergunta, removerPergunta, removerCategoria, dados.progressoPersonalizado, registrarResultadoCategoria]);

  return (
    <QuizContext.Provider value={valor}>
      {carregando ? (
        <View style={{ flex: 1, backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={cores.ceu} size="large" />
          <Text style={{ color: cores.tinta, fontSize: 14, fontWeight: '800', marginTop: 14 }}>CARREGANDO O QUIZ...</Text>
        </View>
      ) : children}
    </QuizContext.Provider>
  );
}


export function useQuizData() {
  const contexto = useContext(QuizContext);
  if (!contexto) throw new Error('useQuizData deve ser usado dentro de QuizProvider.');
  return contexto;
}
