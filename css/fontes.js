import { Platform } from 'react-native';

// Nome registrado em App.js com useFonts (pacote @expo-google-fonts/press-start-2p).
export const FONTE_PIXEL = 'PressStart2P_400Regular';

// Textos longos e perguntas continuam na fonte padrão do sistema, mais legível.
export const fontes = {
  pixel: {
    fontFamily: FONTE_PIXEL,
    fontWeight: 'normal',
  },
  texto: {
    fontFamily: Platform.select({
      web: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      default: undefined,
    }),
  },
};

// Raios pequenos dão o aspecto "quadradão" de pixel art.
export const raio = {
  pequeno: 2,
  medio: 4,
};

// Sombra dura (sem blur), válida em Web e nativo.
export const sombraDura = (cor = '#000000', deslocamento = 4) =>
  Platform.OS === 'web'
    ? {
        boxShadow: `${deslocamento}px ${deslocamento}px 0 ${cor}`,
      }
    : {
        shadowColor: cor,
        shadowOffset: {
          width: deslocamento,
          height: deslocamento,
        },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: deslocamento,
      };
