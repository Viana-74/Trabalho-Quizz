import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_PREFERENCIAS = '@quiz-retro/preferencias-v1';
const ESQUEMAS_VALIDOS = ['wasd', 'setas'];
const PREFERENCIAS_PADRAO = {
  esquemaTeclado: 'setas',
  telaCheiaPreferida: false,
};

const PreferenciasContext = createContext(null);

export function normalizarPreferencias(valorSalvo) {
  // Compatibilidade com as versões anteriores, que gravavam apenas "wasd" ou "setas".
  if (ESQUEMAS_VALIDOS.includes(valorSalvo)) {
    return { ...PREFERENCIAS_PADRAO, esquemaTeclado: valorSalvo };
  }

  try {
    const dados = JSON.parse(valorSalvo);
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
      return PREFERENCIAS_PADRAO;
    }

    return {
      esquemaTeclado: ESQUEMAS_VALIDOS.includes(dados.esquemaTeclado)
        ? dados.esquemaTeclado
        : PREFERENCIAS_PADRAO.esquemaTeclado,
      telaCheiaPreferida: dados.telaCheiaPreferida === true,
    };
  } catch {
    return PREFERENCIAS_PADRAO;
  }
}

export function PreferenciasProvider({ children }) {
  const [preferencias, setPreferencias] = useState(PREFERENCIAS_PADRAO);
  const preferenciasRef = useRef(PREFERENCIAS_PADRAO);
  const carregamentoRef = useRef(Promise.resolve());
  const filaGravacaoRef = useRef(Promise.resolve());

  useEffect(() => {
    let ativo = true;

    carregamentoRef.current = (async () => {
      try {
        const salvo = await AsyncStorage.getItem(CHAVE_PREFERENCIAS);
        if (!ativo || salvo == null) return;

        const carregadas = normalizarPreferencias(salvo);
        preferenciasRef.current = carregadas;
        setPreferencias(carregadas);

        // Migra automaticamente o formato antigo para o novo objeto JSON.
        if (ESQUEMAS_VALIDOS.includes(salvo)) {
          await AsyncStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(carregadas));
        }
      } catch (erro) {
        console.warn('Não foi possível carregar as preferências:', erro);
      }
    })();

    return () => { ativo = false; };
  }, []);

  const atualizarPreferencia = useCallback((alteracoes) => {
    // Serializa as gravações para que mudanças rápidas não sobrescrevam umas às outras.
    const operacao = filaGravacaoRef.current
      .catch(() => false)
      .then(async () => {
        await carregamentoRef.current;
        const novasPreferencias = { ...preferenciasRef.current, ...alteracoes };

        if (!ESQUEMAS_VALIDOS.includes(novasPreferencias.esquemaTeclado)) return false;
        novasPreferencias.telaCheiaPreferida = novasPreferencias.telaCheiaPreferida === true;

        await AsyncStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(novasPreferencias));
        preferenciasRef.current = novasPreferencias;
        setPreferencias(novasPreferencias);
        return true;
      })
      .catch((erro) => {
        console.warn('Não foi possível salvar as preferências:', erro);
        return false;
      });

    filaGravacaoRef.current = operacao;
    return operacao;
  }, []);

  const alterarEsquemaTeclado = useCallback(
    (novoEsquema) => {
      if (!ESQUEMAS_VALIDOS.includes(novoEsquema)) return Promise.resolve(false);
      return atualizarPreferencia({ esquemaTeclado: novoEsquema });
    },
    [atualizarPreferencia],
  );

  const alterarPreferenciaTelaCheia = useCallback(
    (preferida) => atualizarPreferencia({ telaCheiaPreferida: preferida === true }),
    [atualizarPreferencia],
  );

  const valor = useMemo(() => ({
    esquemaTeclado: preferencias.esquemaTeclado,
    telaCheiaPreferida: preferencias.telaCheiaPreferida,
    alterarEsquemaTeclado,
    alterarPreferenciaTelaCheia,
  }), [preferencias, alterarEsquemaTeclado, alterarPreferenciaTelaCheia]);

  return (
    <PreferenciasContext.Provider value={valor}>
      {children}
    </PreferenciasContext.Provider>
  );
}

export function usePreferencias() {
  const contexto = useContext(PreferenciasContext);
  if (!contexto) throw new Error('usePreferencias deve ser usado dentro de PreferenciasProvider.');
  return contexto;
}
