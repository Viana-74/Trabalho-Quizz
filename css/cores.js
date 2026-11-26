// Paleta arcade (noite de fliperama): fundo azul-noite, painéis escuros,
// contornos claros e destaques em vermelho/amarelo/azul-neon, no clima de
// Street Fighter e Streets of Rage.
// Os NOMES dos tokens foram mantidos para não quebrar as telas existentes:
//   tinta = cor do texto e dos contornos (agora clara)
//   papel = fundo dos painéis (agora escuro)
const cores = {
  fundo: '#0B0B2B', // fundo das telas
  papel: '#17174A', // painéis e cartões
  tinta: '#F4F1FF', // textos e contornos
  suave: '#A9A6E0', // textos secundários
  linha: '#34337A', // divisórias
  placeholder: '#7371B5',

  ceu: '#2F6BFF', // botão principal / seleção (azul neon)
  ceuClaro: '#1E2A7A', // fundo de seleção / botão secundário
  sol: '#FFD400', // amarelo SF
  solClaro: '#3A3300',

  acerto: '#2EE59D',
  acertoClaro: '#0F3D31',
  erro: '#FF3B4E',
  erroClaro: '#4A1220',

  branco: '#FFFFFF',

  // Novos tokens arcade
  vermelho: '#E4202C', // destaque principal (logo, perigo)
  sombra: '#000000', // sombra dura dos painéis/botões
  contorno: '#05051A', // contorno escuro externo
  laranja: '#FF8A1F', // Streets of Rage
};

export default cores;
