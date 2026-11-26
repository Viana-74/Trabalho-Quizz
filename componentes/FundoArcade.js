import { useMemo } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';

import estilos from '../css/fundoArcade';

// Ícones pixel art estáticos e discretos nas laterais da moldura central.
// Só são desenhados quando sobra espaço ao lado da moldura (Web larga / tablets).
const LARGURA_MOLDURA = 640;
const MARGEM_MINIMA = 80;
const COR_DECORACAO = '#07071D';
const PALETA = { Y: COR_DECORACAO, W: COR_DECORACAO, O: COR_DECORACAO, R: COR_DECORACAO, C: COR_DECORACAO, G: COR_DECORACAO, K: COR_DECORACAO, V: COR_DECORACAO };

const SPRITES = {
  estrela: [
    '....Y....',
    '....Y....',
    '...YWY...',
    'YYYYWYYYY',
    '.YYYYYYY.',
    '..YYYYY..',
    '..YYYYY..',
    '.YYY.YYY.',
    '.YY...YY.',
  ],
  moeda: [
    '..OOOO..',
    '.OYYYYO.',
    'OYYWYYYO',
    'OYYWYYYO',
    'OYYWYYYO',
    'OYYYYYYO',
    '.OYYYYO.',
    '..OOOO..',
  ],
  coracao: [
    '.RR...RR.',
    'RRWR.RRRR',
    'RWRRRRRRR',
    'RRRRRRRRR',
    '.RRRRRRR.',
    '..RRRRR..',
    '...RRR...',
    '....R....',
  ],
  interrogacao: [
    '.CCCCC.',
    'CC...CC',
    '.....CC',
    '....CC.',
    '...CC..',
    '...CC..',
    '.......',
    '...CC..',
    '...CC..',
  ],
  trofeu: [
    'YYYYYYYYY',
    'Y.YYWYY.Y',
    'Y.YYWYY.Y',
    '.YYYYYYY.',
    '..YYYYY..',
    '...YYY...',
    '....Y....',
    '...OOO...',
    '..OOOOO..',
  ],
  lampada: [
    '..YYY..',
    '.YYYYY.',
    'YYWYYYY',
    'YWYYYYY',
    'YYYYYYY',
    '.YYYYY.',
    '..KKK..',
    '..KKK..',
    '...K...',
  ],
  controle: [
    '.GGGGGGGGGG.',
    'GGGGGGGGGGGG',
    'GGGWGGGGGRGG',
    'GGWWWGGGRCRG',
    'GGGWGGGGGRGG',
    'GGGGGGGGGGGG',
    'GGG......GGG',
    '.GG......GG.',
  ],
};

// Blocos com as letras das alternativas do quiz.
const BLOCOS = { A: COR_DECORACAO, B: COR_DECORACAO, C: COR_DECORACAO, D: COR_DECORACAO };

// lado: 'e' (esquerda) | 'd' (direita); x e y são frações do espaço disponível.
const ITENS = [
  { tipo: 'estrela', lado: 'e', x: 0.55, y: 0.06, p: 6 },
  { tipo: 'bloco', letra: 'A', lado: 'd', x: 0.35, y: 0.1, p: 1 },
  { tipo: 'interrogacao', lado: 'e', x: 0.2, y: 0.22, p: 7 },
  { tipo: 'moeda', lado: 'd', x: 0.7, y: 0.27, p: 6 },
  { tipo: 'trofeu', lado: 'e', x: 0.6, y: 0.38, p: 7 },
  { tipo: 'bloco', letra: 'B', lado: 'd', x: 0.2, y: 0.46, p: 1 },
  { tipo: 'coracao', lado: 'd', x: 0.75, y: 0.58, p: 6 },
  { tipo: 'bloco', letra: 'C', lado: 'e', x: 0.25, y: 0.55, p: 1 },
  { tipo: 'lampada', lado: 'e', x: 0.65, y: 0.7, p: 6 },
  { tipo: 'controle', lado: 'd', x: 0.3, y: 0.74, p: 6 },
  { tipo: 'estrela', lado: 'd', x: 0.75, y: 0.84, p: 5 },
  { tipo: 'bloco', letra: 'D', lado: 'e', x: 0.3, y: 0.9, p: 1 },
  { tipo: 'moeda', lado: 'e', x: 0.15, y: 0.42, p: 5 },
  { tipo: 'interrogacao', lado: 'd', x: 0.1, y: 0.93, p: 5 },
];

const TAMANHO_BLOCO = 46;

function dimensoes(item) {
  if (item.tipo === 'bloco') return { w: TAMANHO_BLOCO, h: TAMANHO_BLOCO };
  const grade = SPRITES[item.tipo];
  return { w: grade[0].length * item.p, h: grade.length * item.p };
}

// Cada trecho horizontal de pixels da mesma cor vira um único View (poucos elementos na tela).
function Sprite({ grade, p }) {
  const trechos = useMemo(() => {
    const lista = [];
    grade.forEach((linha, y) => {
      let x = 0;
      while (x < linha.length) {
        const letra = linha[x];
        if (letra === '.') { x += 1; continue; }
        let fim = x;
        while (fim + 1 < linha.length && linha[fim + 1] === letra) fim += 1;
        lista.push({ x, y, n: fim - x + 1, cor: PALETA[letra] });
        x = fim + 1;
      }
    });
    return lista;
  }, [grade]);

  return (
    <View style={[estilos.sprite, { width: grade[0].length * p, height: grade.length * p }]}>
      {trechos.map((t, i) => (
        <View
          key={i}
          style={[estilos.pixel, { left: t.x * p, top: t.y * p, width: t.n * p, height: p, backgroundColor: t.cor }]}
        />
      ))}
    </View>
  );
}

function ItemFlutuante({ item, esquerda, topo }) {
  const { w, h } = dimensoes(item);

  return (
    <View style={[estilos.item, { left: esquerda, top: topo, width: w, height: h }]}>
      {item.tipo === 'bloco' ? (
        <View style={[estilos.bloco, { width: w, height: h, backgroundColor: BLOCOS[item.letra] }]}>
          <Text style={[estilos.blocoLetra, { fontSize: 18, color: COR_DECORACAO }]}>{item.letra}</Text>
        </View>
      ) : (
        <Sprite grade={SPRITES[item.tipo]} p={item.p} />
      )}
    </View>
  );
}

export default function FundoArcade() {
  const { width, height } = useWindowDimensions();
  const margem = (width - LARGURA_MOLDURA) / 2;
  if (margem < MARGEM_MINIMA) return null;

  return (
    <View pointerEvents="none" style={estilos.camada} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {ITENS.map((item, i) => {
        const { w, h } = dimensoes(item);
        const livre = Math.max(0, margem - 24 - w);
        const xLocal = 12 + item.x * livre;
        const esquerda = item.lado === 'e' ? xLocal : width - margem + 12 + item.x * livre;
        const topo = 16 + item.y * Math.max(0, height - 32 - h);
        return <ItemFlutuante key={i} item={item} esquerda={esquerda} topo={topo} />;
      })}
    </View>
  );
}
