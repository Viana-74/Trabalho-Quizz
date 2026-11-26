import { Text, View } from 'react-native';
import PressableArcade from './PressableArcade';
import estilos from '../css/componentes';
import compartilhado from '../css/compartilhado';

export default function CabecalhoRetro({ etiqueta = 'QUIZ RETRÔ', titulo, descricao, onVoltar }) {
  return (
    <View style={estilos.topo}>
      <View style={estilos.topoLinha}>
        {onVoltar ? (
          <PressableArcade onPress={onVoltar} accessibilityRole="button">
            <Text style={estilos.voltar}>‹ VOLTAR</Text>
          </PressableArcade>
        ) : <Text style={compartilhado.marca}>{etiqueta}</Text>}
        <Text style={estilos.tagTexto}>EDIÇÃO 001</Text>
      </View>
      <Text style={compartilhado.titulo}>{titulo}</Text>
      {descricao ? <Text style={compartilhado.subtitulo}>{descricao}</Text> : null}
    </View>
  );
}
