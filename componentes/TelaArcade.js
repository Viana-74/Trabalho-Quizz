import { View } from 'react-native';

import FundoArcade from './FundoArcade';
import cores from '../css/cores';
import { sombraDura } from '../css/fontes';

// Moldura persistente do gabinete: o conteúdo de cada tela muda, mas o cenário
// e a borda do arcade permanecem idênticos durante toda a navegação.
export default function TelaArcade({ children }) {
  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo, alignItems: 'center' }}>
      <FundoArcade />
      <View style={{ flex: 1, width: '100%', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 }}>
        <View style={{ width: '100%', maxWidth: 640, flex: 1 }}>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 6,
              left: 6,
              right: -6,
              bottom: -7,
              backgroundColor: cores.vermelho,
              borderRadius: 3,
            }}
          />
          <View
            style={[
              {
                flex: 1,
                overflow: 'hidden',
                backgroundColor: cores.papel,
                borderWidth: 3,
                borderBottomWidth: 7,
                borderColor: cores.sol,
                borderRadius: 3,
              },
              sombraDura(cores.vermelho, 2),
            ]}
          >
            <View style={{ flex: 1 }}>{children}</View>
          </View>
        </View>
      </View>
    </View>
  );
}
