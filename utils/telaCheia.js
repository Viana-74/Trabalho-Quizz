import { Platform } from 'react-native';

function obterElementoAtivo() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return null;
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

export function estaEmTelaCheiaNoNavegador() {
  return Boolean(obterElementoAtivo());
}

export function navegadorSuportaTelaCheia() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return false;
  const raiz = document.documentElement;
  return Boolean(raiz?.requestFullscreen || raiz?.webkitRequestFullscreen);
}

export async function entrarEmTelaCheia() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return { sucesso: false, motivo: 'indisponivel' };
  }

  const raiz = document.documentElement;
  const solicitar = raiz?.requestFullscreen || raiz?.webkitRequestFullscreen;
  if (typeof solicitar !== 'function') {
    return { sucesso: false, motivo: 'nao-suportado' };
  }

  try {
    const resultado = solicitar.call(raiz);
    if (resultado && typeof resultado.then === 'function') await resultado;
    return { sucesso: true };
  } catch (erro) {
    return {
      sucesso: false,
      motivo: erro?.name === 'NotAllowedError' ? 'permissao-negada' : 'falha',
    };
  }
}

export async function sairDaTelaCheia() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return { sucesso: false, motivo: 'indisponivel' };
  }

  const sair = document.exitFullscreen || document.webkitExitFullscreen;
  if (typeof sair !== 'function') {
    return { sucesso: false, motivo: 'nao-suportado' };
  }

  try {
    const resultado = sair.call(document);
    if (resultado && typeof resultado.then === 'function') await resultado;
    return { sucesso: true };
  } catch {
    return { sucesso: false, motivo: 'falha' };
  }
}
