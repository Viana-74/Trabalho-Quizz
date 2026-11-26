import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PaperProvider, MD3DarkTheme } from 'react-native-paper';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from '@expo-google-fonts/press-start-2p/useFonts';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p/400Regular';

import { QuizProvider } from './data/QuizContext';
import { PreferenciasProvider, usePreferencias } from './data/PreferenciasContext';
import cores from './css/cores';
import { FONTE_PIXEL } from './css/fontes';
import TelaArcade from './componentes/TelaArcade';
import Inicio from './telas/Inicio';
import Menu from './telas/Menu';
import JogoRapido from './telas/JogoRapido';
import Personalizado from './telas/Personalizado';
import Temas from './telas/Temas';
import Quiz from './telas/Quiz';
import Resultado from './telas/Resultado';
import Biblioteca from './telas/Biblioteca';
import NovaCategoria from './telas/NovaCategoria';
import EditorQuestao from './telas/EditorQuestao';

const Stack = createNativeStackNavigator();

function comMolduraArcade(Componente) {
  return function TelaComMoldura(props) {
    return (
      <TelaArcade>
        <Componente {...props} />
      </TelaArcade>
    );
  };
}

const InicioArcade = comMolduraArcade(Inicio);
const MenuArcade = comMolduraArcade(Menu);
const JogoRapidoArcade = comMolduraArcade(JogoRapido);
const PersonalizadoArcade = comMolduraArcade(Personalizado);
const TemasArcade = comMolduraArcade(Temas);
const QuizArcade = comMolduraArcade(Quiz);
const ResultadoArcade = comMolduraArcade(Resultado);
const BibliotecaArcade = comMolduraArcade(Biblioteca);
const NovaCategoriaArcade = comMolduraArcade(NovaCategoria);
const EditorQuestaoArcade = comMolduraArcade(EditorQuestao);

function StatusBarPreferencias() {
  const { telaCheiaPreferida } = usePreferencias();
  if (Platform.OS === 'web') return null;
  return <StatusBar style="light" hidden={telaCheiaPreferida} />;
}

const temaPaper = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: cores.sol,
    secondary: cores.sol,
    background: cores.fundo,
    surface: cores.papel,
    onSurface: cores.tinta,
  },
};

export default function App() {
  const [fontesCarregadas] = useFonts({ [FONTE_PIXEL]: PressStart2P_400Regular });
  // Espera a fonte pixel para evitar o "pulo" visual dos títulos.
  if (!fontesCarregadas) return null;

  return (
    <PaperProvider theme={temaPaper}>
      <QuizProvider>
        <PreferenciasProvider>
          <>
            <StatusBarPreferencias />
            <NavigationContainer>
              <Stack.Navigator
                initialRouteName="Inicio"
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: cores.fundo },
                  animation: 'slide_from_right',
                }}
              >
                <Stack.Screen name="Inicio" component={InicioArcade} />
                <Stack.Screen name="Menu" component={MenuArcade} />
                <Stack.Screen name="JogoRapido" component={JogoRapidoArcade} />
                <Stack.Screen name="Personalizado" component={PersonalizadoArcade} />
                <Stack.Screen name="Temas" component={TemasArcade} />
                <Stack.Screen name="Quiz" component={QuizArcade} />
                <Stack.Screen name="Resultado" component={ResultadoArcade} />
                <Stack.Screen name="Biblioteca" component={BibliotecaArcade} />
                <Stack.Screen name="NovaCategoria" component={NovaCategoriaArcade} />
                <Stack.Screen name="EditorQuestao" component={EditorQuestaoArcade} />
              </Stack.Navigator>
            </NavigationContainer>
          </>
        </PreferenciasProvider>
      </QuizProvider>
    </PaperProvider>
  );
}
