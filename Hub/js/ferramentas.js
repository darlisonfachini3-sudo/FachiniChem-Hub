// Quadros e ferramentas do Hub.
//
// AREAS: os quadros da página inicial. figura: desenho em SVG, 320 por 150. Um quadro com emBreve
// aparece apagado e não abre. Sem figura, o quadro precisa de um desenho em js/inicio.js. Um quadro com endereco é uma ferramenta só: abre direto, sem árvore; quantas é o texto pequeno sob o nome.
// Uma área com pai não tem quadro: ela é uma janela na árvore do pai e abre a árvore das ferramentas dela. Com emBreve, a janela não abre.
const AREAS = [
  {
    id: 'quimica-fundamental',
    nome: 'Química fundamental',
    frase: 'Moléculas, suas propriedades e as contas do laboratório.',
    figura: `<svg viewBox="0 0 320 150" aria-hidden="true"><path d="M220.0 23.0L220.0 46.7 M210.5 63.2L190.0 75.0 M190.0 75.0L160.0 57.7 M160.0 57.7L130.0 75.0 M158.2 64.5L136.8 76.8 M130.0 75.0L100.0 57.7 M100.0 57.7L100.0 34.0 M105.0 57.7L105.0 34.0 M130.0 75.0L130.0 109.7 M130.0 109.7L160.0 127.0 M136.8 107.8L158.2 120.2 M160.0 127.0L190.0 109.7 M190.0 109.7L210.5 121.5 M190.0 109.7L190.0 75.0 M185.0 104.7L185.0 80.0" fill="none" stroke="#F1F0EE" stroke-width="2.2" stroke-linecap="round"/><text x="220.0" y="63.2" text-anchor="middle" font-size="16" font-weight="600" fill="#FF9B71">O</text><text x="100.0" y="28.5" text-anchor="middle" font-size="16" font-weight="600" fill="#FF9B71">O</text><text x="214.0" y="132.5" text-anchor="start" font-size="16" font-weight="600" fill="#FF9B71">OH</text></svg>`
  },
  {
    id: 'tabela-periodica',
    nome: 'Tabela Periódica',
    frase: 'Propriedades, elétrons, isótopos e núcleos de RMN.',
    endereco: '../Tabela-Periodica/index.html',
    quantas: '118 elementos',
    figura: `<svg viewBox="0 0 320 150" aria-hidden="true"><path d="M26 20h12v12h-12zM281 20h12v12h-12zM26 35h12v12h-12zM41 35h12v12h-12zM206 35h12v12h-12zM236 35h12v12h-12zM251 35h12v12h-12zM266 35h12v12h-12zM281 35h12v12h-12zM26 50h12v12h-12zM41 50h12v12h-12zM206 50h12v12h-12zM221 50h12v12h-12zM236 50h12v12h-12zM251 50h12v12h-12zM266 50h12v12h-12zM281 50h12v12h-12zM26 65h12v12h-12zM41 65h12v12h-12zM206 65h12v12h-12zM221 65h12v12h-12zM236 65h12v12h-12zM251 65h12v12h-12zM266 65h12v12h-12zM281 65h12v12h-12zM26 80h12v12h-12zM41 80h12v12h-12zM206 80h12v12h-12zM221 80h12v12h-12zM236 80h12v12h-12zM251 80h12v12h-12zM266 80h12v12h-12zM281 80h12v12h-12zM26 95h12v12h-12zM41 95h12v12h-12zM206 95h12v12h-12zM221 95h12v12h-12zM236 95h12v12h-12zM251 95h12v12h-12zM266 95h12v12h-12zM281 95h12v12h-12zM26 110h12v12h-12zM41 110h12v12h-12zM206 110h12v12h-12zM221 110h12v12h-12zM236 110h12v12h-12zM251 110h12v12h-12zM266 110h12v12h-12zM281 110h12v12h-12z" fill="none" stroke="#F1F0EE" stroke-width="1.5" stroke-linejoin="round"/><path d="M56 65h12v12h-12zM71 65h12v12h-12zM86 65h12v12h-12zM101 65h12v12h-12zM116 65h12v12h-12zM131 65h12v12h-12zM146 65h12v12h-12zM161 65h12v12h-12zM176 65h12v12h-12zM191 65h12v12h-12zM56 80h12v12h-12zM71 80h12v12h-12zM86 80h12v12h-12zM101 80h12v12h-12zM116 80h12v12h-12zM131 80h12v12h-12zM146 80h12v12h-12zM161 80h12v12h-12zM176 80h12v12h-12zM191 80h12v12h-12zM56 95h12v12h-12zM71 95h12v12h-12zM86 95h12v12h-12zM101 95h12v12h-12zM116 95h12v12h-12zM131 95h12v12h-12zM146 95h12v12h-12zM161 95h12v12h-12zM176 95h12v12h-12zM191 95h12v12h-12zM56 110h12v12h-12zM71 110h12v12h-12zM86 110h12v12h-12zM101 110h12v12h-12zM116 110h12v12h-12zM131 110h12v12h-12zM146 110h12v12h-12zM161 110h12v12h-12zM176 110h12v12h-12zM191 110h12v12h-12z" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linejoin="round"/><path d="M221 35h12v12h-12z" fill="#FF9B71" stroke="#FF9B71" stroke-width="1.5" stroke-linejoin="round"/><path d="M164 41H201" fill="none" stroke="#FF9B71" stroke-width="1.5" stroke-dasharray="3 4" stroke-linecap="round"/><rect x="114" y="14" width="44" height="46" rx="6" fill="#FF9B71"/><text x="120" y="26" font-size="10" font-weight="600" fill="#1D1C1B">6</text><text x="136" y="49" text-anchor="middle" font-size="25" font-weight="600" fill="#1D1C1B">C</text></svg>`
  },
  {
    id: 'rmn',
    nome: 'RMN',
    frase: 'Acoplamentos, espectros e listagens de sinais.',
    figura: `<svg viewBox="0 0 320 150" aria-hidden="true"><path d="M20 122H300" fill="none" stroke="#A3A09B" stroke-width="1"/><text x="300" y="140" text-anchor="end" font-size="12" fill="#A3A09B">ppm</text><text x="160" y="140" text-anchor="middle" font-size="12" fill="#A3A09B">4,12</text><path d="M300.0 117.9L295.3 117.8L290.5 117.8L285.8 117.8L281.0 117.8L276.3 117.8L271.5 117.7L266.8 117.7L262.0 117.7L258.0 117.6L257.3 117.6L254.9 117.6L252.5 117.5L251.7 117.5L248.4 117.5L247.8 117.5L245.2 117.4L243.1 117.3L242.0 117.3L238.9 117.2L238.3 117.1L235.7 117.0L233.6 116.8L232.4 116.7L229.2 116.3L228.8 116.3L226.0 115.7L224.1 115.0L222.9 114.4L222.6 114.2L219.6 111.2L219.4 110.8L219.3 110.7L216.4 102.0L216.2 100.6L214.6 91.3L213.2 86.7L212.9 87.0L210.0 101.8L209.8 102.7L209.7 103.1L206.9 110.6L206.6 111.0L205.1 112.5L203.6 113.3L203.4 113.4L200.4 114.1L200.3 114.1L200.1 114.2L197.2 114.1L196.9 114.1L195.6 113.8L194.0 113.4L193.7 113.3L190.8 111.8L190.6 111.6L187.6 108.4L187.4 108.0L187.1 107.4L186.1 105.4L184.4 100.1L184.1 98.8L183.9 97.5L181.4 77.0L181.2 75.5L180.9 71.4L180.7 67.2L178.0 26.7L177.7 26.0L177.4 26.8L176.6 36.0L174.8 67.1L174.6 71.2L174.2 75.5L171.9 96.0L171.6 97.1L171.4 98.4L171.1 99.7L168.4 106.8L168.1 107.3L167.9 107.7L167.1 108.7L164.9 110.7L164.6 110.8L162.4 111.8L161.7 111.9L161.4 111.9L158.6 111.9L158.2 111.9L157.6 111.8L155.4 110.8L155.1 110.7L152.9 108.7L152.1 107.7L151.9 107.3L151.6 106.8L148.9 99.7L148.6 98.4L148.4 97.1L148.1 96.0L145.7 75.3L145.4 71.2L145.2 67.1L143.4 36.0L142.6 26.8L142.2 26.0L141.9 26.9L139.3 67.2L139.1 71.4L138.8 75.5L138.6 77.0L136.1 97.5L135.9 98.8L135.6 100.1L133.9 105.4L132.9 107.4L132.6 108.0L132.4 108.4L129.4 111.6L129.2 111.8L126.2 113.3L125.9 113.4L124.4 113.8L123.1 114.1L122.8 114.1L119.9 114.2L119.7 114.1L119.6 114.1L116.6 113.4L116.4 113.3L114.9 112.5L113.4 111.0L113.1 110.6L110.2 103.0L110.2 102.7L109.9 101.7L107.1 87.0L106.8 86.7L105.4 91.3L103.8 100.6L103.6 102.0L100.7 110.7L100.6 110.8L100.4 111.2L97.4 114.2L97.1 114.4L95.9 115.0L93.9 115.7L91.2 116.3L90.8 116.3L87.6 116.7L86.4 116.8L84.3 117.0L81.7 117.1L81.1 117.2L77.9 117.3L76.9 117.3L74.8 117.4L72.2 117.5L71.6 117.5L68.3 117.5L67.5 117.5L65.1 117.6L62.7 117.6L61.9 117.6L58.0 117.7L53.2 117.7L48.5 117.7L43.7 117.8L39.0 117.8L34.2 117.8L29.5 117.8L24.7 117.8L20.0 117.9" fill="none" stroke="#F1F0EE" stroke-width="1.8" stroke-linejoin="round"/><path d="M106 20H142M106 16V24M142 16V24" fill="none" stroke="#FF9B71" stroke-width="1.4"/><text x="98" y="24" text-anchor="end" font-size="12" font-weight="600" fill="#FF9B71">J = 7,1 Hz</text></svg>`
  },
  {
    id: 'calculadora-cientifica',
    nome: 'Calculadoras',
    frase: 'Contas científicas, funções, derivadas, integrais, matrizes, equações diferenciais e conversões.',
    figura: `<svg viewBox="0 0 320 150" aria-hidden="true"><rect x="66" y="14" width="186" height="44" rx="8" fill="none" stroke="#F1F0EE" stroke-width="2"/><text x="240" y="43" text-anchor="end" font-size="19" fill="#F1F0EE">6,022 × 10²³</text><rect x="66" y="70" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="87" y="89.5" text-anchor="middle" font-size="14" fill="#F1F0EE">sen</text><rect x="114" y="70" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="135" y="89.5" text-anchor="middle" font-size="14" fill="#F1F0EE">log</text><rect x="162" y="70" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="183" y="89.5" text-anchor="middle" font-size="14" fill="#F1F0EE">√</text><rect x="210" y="70" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="231" y="89.5" text-anchor="middle" font-size="14" fill="#F1F0EE">x<tspan dy="-5" font-size="10">y</tspan></text><rect x="66" y="106" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="87" y="125.5" text-anchor="middle" font-size="14" fill="#F1F0EE">ln</text><rect x="114" y="106" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="135" y="125.5" text-anchor="middle" font-size="14" fill="#F1F0EE">π</text><rect x="162" y="106" width="42" height="29" rx="6" fill="none" stroke="#A3A09B" stroke-width="1.5"/><text x="183" y="125.5" text-anchor="middle" font-size="14" fill="#F1F0EE">e</text><rect x="210" y="106" width="42" height="29" rx="6" fill="#FF9B71" stroke="#FF9B71" stroke-width="1.5"/><text x="231" y="125.5" text-anchor="middle" font-size="14" fill="#1D1C1B">=</text></svg>`
  },
  {
    id: 'fisico-quimica',
    nome: 'Físico-química',
    frase: 'Termoquímica, pilhas, gases, equilíbrio e cinética.'
  },
  {
    id: 'quimica-analitica',
    nome: 'Química analítica',
    frase: 'Titulações, eletroanálise, espectrometria e cromatografia.'
  },
  {
    id: 'fisica',
    nome: 'Física',
    frase: 'Mecânica, ondas, calor e eletromagnetismo.'
  },
  {
    id: 'termoquimica',
    pai: 'fisico-quimica',
    nome: 'Termoquímica',
    frase: 'Calor e energia das reações.'
  },
  {
    id: 'eletroquimica',
    pai: 'fisico-quimica',
    nome: 'Eletroquímica',
    frase: 'Pilhas, eletrólise e corrosão.'
  },
  {
    id: 'termodinamica-e-equilibrio',
    pai: 'fisico-quimica',
    nome: 'Termodinâmica e equilíbrio',
    frase: 'Gases, fases e equilíbrio.'
  },
  {
    id: 'cinetica',
    pai: 'fisico-quimica',
    nome: 'Cinética',
    frase: 'Velocidade das reações.'
  },
  {
    id: 'estrutura-e-quimica-quantica',
    pai: 'fisico-quimica',
    nome: 'Estrutura e química quântica',
    frase: 'Moléculas, orbitais e cristais.'
  },
  {
    id: 'metodos-eletroanaliticos',
    pai: 'quimica-analitica',
    nome: 'Métodos eletroanalíticos',
    frase: 'Corrente, potencial e condutividade.'
  },
  {
    id: 'espectrometria-de-massas',
    pai: 'quimica-analitica',
    nome: 'Espectrometria de massas',
    frase: 'Massa e carga dos íons.',
    emBreve: true
  },
  {
    id: 'outros-metodos-espectroscopicos',
    pai: 'quimica-analitica',
    nome: 'Outros métodos espectroscópicos',
    frase: 'Luz absorvida e emitida.',
    emBreve: true
  },
  {
    id: 'analises-classicas',
    pai: 'quimica-analitica',
    nome: 'Análises clássicas',
    frase: 'Soluções, titulações e tratamento de dados.'
  },
  {
    id: 'fisica-1',
    pai: 'fisica',
    nome: 'Física 1',
    frase: 'Movimento, força e energia.',
    emBreve: true
  },
  {
    id: 'fisica-2',
    pai: 'fisica',
    nome: 'Física 2',
    frase: 'Oscilações, ondas, fluidos e calor.',
    emBreve: true
  },
  {
    id: 'fisica-3',
    pai: 'fisica',
    nome: 'Física 3',
    frase: 'Eletricidade e magnetismo.'
  }
];

// FERRAMENTAS: os blocos que saem de cada quadro, na ordem em que aparecem.
// area: o id do quadro. resumo: até umas 45 letras. tambem: outras palavras que a busca aceita.
// figura: desenho em SVG com traços grossos, porque aparece pequeno. 160 por 75 ou a mesma proporção.
// destaque: borda laranja em volta do bloco.
// endereco: caminho a partir da pasta Hub. Sem ele, o bloco aparece como "Em breve".
// comMolecula: só para a ferramenta que recebe uma molécula de outra (veja js/abrir-com.js). Diz, no
// botão "Abrir com", o que ela mostra da molécula.
// comSinais e comConversao: o mesmo, para quem recebe a listagem de sinais ou o núcleo e a frequência.
// todosOsSinais: a ferramenta quer também os sinais de solvente e de impureza.
const FERRAMENTAS = [
  {
    nome: 'Perfil Molecular',
    tambem: 'fórmula massa molar SMILES InChI CAS logP estrutura isótopos nome IUPAC grau de oxidação',
    area: 'quimica-fundamental',
    resumo: 'Nome, propriedades, estrutura em 3D e sinais',
    endereco: '../Quimica fundamental/Perfil-Molecular/index.html',
    comMolecula: 'Nome, propriedades, 3D e sinais',
    figura: `<svg viewBox="22 14 276 122" aria-hidden="true"><path d="M220.0 23.0L220.0 46.7 M210.5 63.2L190.0 75.0 M190.0 75.0L160.0 57.7 M160.0 57.7L130.0 75.0 M158.2 64.5L136.8 76.8 M130.0 75.0L100.0 57.7 M100.0 57.7L100.0 34.0 M105.0 57.7L105.0 34.0 M130.0 75.0L130.0 109.7 M130.0 109.7L160.0 127.0 M136.8 107.8L158.2 120.2 M160.0 127.0L190.0 109.7 M190.0 109.7L210.5 121.5 M190.0 109.7L190.0 75.0 M185.0 104.7L185.0 80.0" fill="none" stroke="#F1F0EE" stroke-width="2.2" stroke-linecap="round"/><text x="220.0" y="63.2" text-anchor="middle" font-size="16" font-weight="600" fill="#FF9B71">O</text><text x="100.0" y="28.5" text-anchor="middle" font-size="16" font-weight="600" fill="#FF9B71">O</text><text x="214.0" y="132.5" text-anchor="start" font-size="16" font-weight="600" fill="#FF9B71">OH</text></svg>`
  },
  {
    nome: 'Soluções, pH e tampão',
    tambem: 'molaridade concentração mol/L titulação ácido base pKa Henderson-Hasselbalch',
    area: 'analises-classicas',
    resumo: 'Massa a pesar, diluição e receita do tampão',
    endereco: '../Quimica fundamental/Solucoes/index.html',
    comMolecula: 'Massa a pesar e diluição',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M29.5 42H50.5L59.6 59.5a4.6 4.6 0 0 1-4 6.8H24.400a4.6 4.6 0 0 1-4-6.800Z" fill="#FF9B71"/><path d="M32 9h16M34.5 9v22L18 60.500a6 6 0 0 0 5.3 8.500h33.400a6 6 0 0 0 5.3-8.500L45.5 31V9" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="58" r="2.2" fill="#1D1C1B" stroke="none" stroke-width="1.5"/><circle cx="45" cy="52" r="1.7" fill="#1D1C1B" stroke="none" stroke-width="1.5"/><path d="M84 9V66H148" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 59C108 56 114 54 116 37S124 17 146 14" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="116" cy="37" r="4" fill="#FF9B71" stroke="none" stroke-width="1.5"/></svg>`
  },
  {
    nome: 'Reações Químicas',
    tambem: 'balancear equação estequiometria redox excesso semirreação',
    area: 'quimica-fundamental',
    resumo: 'Balanceamento, limitante e rendimento',
    endereco: '../Quimica fundamental/Reacoes-Quimicas/index.html',
    comMolecula: 'Entra como reagente na equação',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><circle cx="11.5" cy="24" r="5.5" fill="#F1F0EE" stroke="none" stroke-width="1.5"/><circle cx="20.5" cy="24" r="5.5" fill="#F1F0EE" stroke="#252423" stroke-width="1.5"/><circle cx="11.5" cy="51" r="5.5" fill="#F1F0EE" stroke="none" stroke-width="1.5"/><circle cx="20.5" cy="51" r="5.5" fill="#F1F0EE" stroke="#252423" stroke-width="1.5"/><path d="M33 37.500h10M38 32.500v10" fill="none" stroke="#A3A09B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="57" cy="37.5" r="8.5" fill="#FF9B71" stroke="none" stroke-width="1.5"/><circle cx="69" cy="37.5" r="8.5" fill="#FF9B71" stroke="#252423" stroke-width="1.5"/><path d="M85 37.500h24M103 31.500l6 6-6 6" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="126" cy="26" r="5.5" fill="#F1F0EE" stroke="none" stroke-width="1.5"/><circle cx="142" cy="26" r="5.5" fill="#F1F0EE" stroke="none" stroke-width="1.5"/><circle cx="134" cy="20" r="8.5" fill="#FF9B71" stroke="#252423" stroke-width="1.5"/><circle cx="126" cy="58" r="5.5" fill="#F1F0EE" stroke="none" stroke-width="1.5"/><circle cx="142" cy="58" r="5.5" fill="#F1F0EE" stroke="none" stroke-width="1.5"/><circle cx="134" cy="52" r="8.5" fill="#FF9B71" stroke="#252423" stroke-width="1.5"/></svg>`
  },
  {
    nome: 'Calculadora de ³J',
    tambem: 'acoplamento constante J diedro conformação',
    area: 'rmn',
    resumo: 'Confôrmeros, curva de Karplus e multipleto',
    endereco: '../RMN/Calculadora-3J/index.html',
    comMolecula: 'Confôrmeros, curva de Karplus e multipleto',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M18 8V66H150" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.0 25.5L24.6 25.7L27.2 26.2L29.8 27.0L32.3 28.1L34.9 29.4L37.5 31.1L40.1 32.9L42.7 35.0L45.2 37.2L47.8 39.5L50.4 41.9L53.0 44.3L55.6 46.7L58.2 49.0L60.8 51.2L63.3 53.3L65.9 55.2L68.5 56.9L71.1 58.4L73.7 59.5L76.2 60.4L78.8 60.9L81.4 61.0L84.0 60.9L86.6 60.4L89.2 59.5L91.8 58.3L94.3 56.8L96.9 55.0L99.5 53.0L102.1 50.6L104.7 48.1L107.2 45.5L109.8 42.7L112.4 39.8L115.0 36.9L117.6 34.0L120.2 31.2L122.8 28.5L125.3 26.0L127.9 23.6L130.5 21.5L133.1 19.6L135.7 18.0L138.2 16.8L140.8 15.9L143.4 15.3L146.0 15.1" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M125.3 66V26.0H18" fill="none" stroke="#FF9B71" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 4"/><circle cx="125.3" cy="26.0" r="4.5" fill="#FF9B71" stroke="none" stroke-width="1.5"/></svg>`
  },
  {
    nome: 'Processador Espectral',
    tambem: 'FID Fourier Bruker JCAMP integração picos processar espectro',
    area: 'rmn',
    resumo: 'Tabela e listagem de sinais de ¹H e ¹³C',
    endereco: '../RMN/Processador-Espectral/index.html',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M10 68H150" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 64.0L12 64.0L14 64.0L16 64.0L18 64.0L20 64.0L22 63.9L24 63.9L26 63.9L28 63.9L30 63.9L32 63.9L34 63.9L36 63.9L38 63.9L40 63.9L42 63.9L44 63.8L46 63.8L48 63.8L50 63.7L52 63.6L54 63.5L56 63.2L58 62.5L59 61.6L60 59.7L60.6 57.1L61.2 52.4L61.6 48.5L62 46.5L62.4 48.4L62.8 52.3L63.4 56.9L64 59.3L65 61.1L66 61.7L68 61.7L70 60.1L71 57.8L72 52.3L72.6 45.1L73.2 32.1L73.6 21.0L74 15.4L74.4 21.0L74.8 32.0L75.4 45.0L76 52.1L77 57.5L78 59.6L80 60.8L82 59.6L83 57.5L84 52.1L84.6 45.0L85.2 32.0L85.6 21.0L86 15.4L86.4 21.0L86.8 32.1L87.4 45.1L88 52.3L89 57.8L90 60.1L92 61.7L94 61.7L95 61.1L96 59.3L96.6 56.9L97.2 52.3L97.6 48.4L98 46.5L98.4 48.5L98.8 52.4L99.4 57.1L100 59.7L101 61.6L102 62.5L104 63.2L106 63.5L108 63.6L110 63.7L112 63.8L114 63.8L116 63.8L118 63.9L120 63.9L122 63.9L124 63.9L126 63.9L128 63.9L130 63.9L132 63.9L134 63.9L136 63.9L138 63.9L140 64.0L142 64.0L144 64.0L146 64.0L148 64.0L150 64.0" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 56C62 56 60 46 72 40S92 22 100 12H114" fill="none" stroke="#FF9B71" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Simulador de ¹H',
    tambem: 'simular próton hidrogênio multiplicidade dubleto tripleto',
    area: 'rmn',
    resumo: 'Espectro a partir da molécula ou de δ e J',
    endereco: '../RMN/Simulador-1H/index.html',
    comMolecula: 'Espectro de ¹H previsto, com δ e J',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M10 68H150" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 64V46M42 64V20M50 64V20M58 64V46M108 64V37M117 64V12M126 64V37" fill="none" stroke="#FF9B71" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="M10 63.9L12 63.8L14 63.8L16 63.8L18 63.7L20 63.7L22 63.6L24 63.5L26 63.3L28 63.0L30 62.2L31 61.2L32 59.1L32.6 56.3L33.2 51.3L33.6 47.1L34 44.9L34.4 46.9L34.8 50.9L35.4 55.6L36 58.1L37 59.5L38 59.2L39 57.4L40 52.6L40.6 46.0L41.2 34.0L41.6 23.9L42 18.7L42.4 23.8L42.8 33.8L43.4 45.6L44 52.0L45 56.4L46 57.5L47 56.4L48 52.0L48.6 45.6L49.2 33.8L49.6 23.8L50 18.7L50.4 23.9L50.8 34.0L51.4 46.0L52 52.6L53 57.4L54 59.2L55 59.4L56 58.0L56.6 55.6L57.2 50.9L57.6 46.9L58 44.9L58.4 47.1L58.8 51.3L59.4 56.3L60 59.1L61 61.2L62 62.2L64 63.0L66 63.3L68 63.5L70 63.6L72 63.6L74 63.7L76 63.7L78 63.7L80 63.7L82 63.8L84 63.8L86 63.7L88 63.7L90 63.7L92 63.7L94 63.6L96 63.5L98 63.4L100 63.2L102 62.7L104 61.6L105 60.2L106 57.1L106.6 53.0L107.2 45.6L107.6 39.3L108 36.1L108.4 39.2L108.8 45.3L109.4 52.5L110 56.3L111 58.9L112 59.5L113 58.9L114 56.7L115 51.0L115.6 43.3L116 34.7L116.2 29.1L116.6 17.2L117 11.2L117.4 17.2L117.8 29.1L118 34.7L118.4 43.3L119 51.0L120 56.7L121 58.9L122 59.5L123 58.9L124 56.3L124.6 52.5L125.2 45.3L125.6 39.2L126 36.1L126.4 39.3L126.8 45.6L127.4 53.0L128 57.1L129 60.3L130 61.6L132 62.8L134 63.2L136 63.4L138 63.6L140 63.7L142 63.7L144 63.8L146 63.8L148 63.8L150 63.9" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Preditor de ¹³C',
    tambem: 'prever carbono deslocamento químico DEPT',
    area: 'rmn',
    resumo: 'Deslocamentos a partir da estrutura',
    endereco: '../RMN/Preditor-13C/index.html',
    comMolecula: 'Deslocamentos de ¹³C previstos e DEPT',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M34.0 16.0L51.3 26.0L51.3 46.0L34.0 56.0L16.7 46.0L16.7 26.0ZM35.5 22.1L45.3 27.7M45.3 44.3L35.5 49.9M21.2 41.6L21.2 30.4" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51.3" cy="26.0" r="4.5" fill="#FF9B71" stroke="none" stroke-width="1.5"/><path d="M59.3 23.0C72 12 88 10 101 15" fill="none" stroke="#FF9B71" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 4"/><path d="M72 66H152" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 65V42M119 65V30M129 65V36M143 65V52" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M107 65V21" fill="none" stroke="#FF9B71" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Verificador de Estrutura',
    tambem: 'conferir elucidação atribuição',
    area: 'rmn',
    resumo: 'A estrutura combina com o espectro?',
    endereco: '../RMN/Verificador-Estrutura/index.html',
    comMolecula: 'Compara a estrutura com os sinais medidos',
    comSinais: 'Leva os sinais; falta escrever a estrutura',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M26.0 19.0L41.6 28.0L41.6 46.0L26.0 55.0L10.4 46.0L10.4 28.0ZM27.4 24.5L36.2 29.5M36.2 44.5L27.4 49.5M14.5 42.1L14.5 31.9" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="37" r="15" fill="#FF9B71" stroke="none" stroke-width="1.5"/><path d="M73 37.500l5 5.5 9.5-11" fill="none" stroke="#1D1C1B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M106 60H154" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M106 56.8L108 56.7L110 56.6L112 56.5L114 56.1L116 55.3L117 54.3L118 52.0L118.6 49.0L119.2 43.5L119.6 38.9L120 36.5L120.4 38.8L120.8 43.3L121.4 48.7L122 51.6L123 53.6L124 54.3L126 53.6L127 51.9L128 47.6L128.6 42.0L129.2 31.7L129.6 23.0L130 18.5L130.4 23.0L130.8 31.7L131.4 42.0L132 47.6L133 51.9L134 53.6L136 54.3L137 53.6L138 51.6L138.6 48.7L139.2 43.3L139.6 38.8L140 36.5L140.4 38.9L140.8 43.5L141.4 49.0L142 52.0L143 54.3L144 55.3L146 56.1L148 56.5L150 56.6L152 56.7L154 56.8" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Busca de Espectros',
    tambem: 'banco de dados identificar composto NMRexp nmrshiftdb',
    area: 'rmn',
    resumo: 'Encontra espectros parecidos',
    endereco: '../RMN/Busca-Espectros/index.html',
    comSinais: 'Moléculas com espectro parecido',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M8 66H152" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 61.9L10 61.8L12 61.8L14 61.7L16 61.7L18 61.5L20 61.1L22 60.2L23 59.0L24 56.3L24.6 52.7L25.2 46.2L25.6 40.6L26 37.8L26.4 40.6L26.8 46.1L27.4 52.6L28 56.2L29 58.8L30 59.9L32 60.3L33 60.0L34 58.7L34.6 57.0L35.2 53.8L35.6 51.0L36 49.7L36.4 51.1L36.8 53.9L37.4 57.2L38 59.0L39 60.4L40 61.0L42 61.4L44 61.6L46 61.7L48 61.8L50 61.8L52 61.8L54 61.8L56 61.8L58 61.8L60 61.8L62 61.8L64 61.8L66 61.7L68 61.6L70 61.5L72 61.4L74 61.0L76 60.1L77 59.0L78 56.4L78.6 53.1L79.2 47.0L79.6 41.9L80 39.3L80.4 41.8L80.8 46.8L81.4 52.7L82 55.8L83 57.9L84 58.4L85 58.0L86 56.3L87 51.9L87.6 46.0L88 39.4L88.2 35.1L88.6 26.0L89 21.3L89.4 26.0L89.8 35.1L90 39.4L90.4 46.0L91 51.9L92 56.3L93 58.0L94 58.4L95 57.9L96 55.8L96.6 52.7L97.2 46.8L97.6 41.8L98 39.3L98.4 41.9L98.8 47.0L99.4 53.1L100 56.4L101 59.0L102 60.1L104 61.0L106 61.3L108 61.5L110 61.6L112 61.7L114 61.7L116 61.7L118 61.7L120 61.7L122 61.7L124 61.7L126 61.6L128 61.4L130 61.0L132 59.8L133 58.4L134 55.0L134.6 50.5L135.2 42.3L135.6 35.5L136 31.9L136.4 35.5L136.8 42.3L137.4 50.5L138 55.0L139 58.4L140 59.8L142 61.0L144 61.4L146 61.6L148 61.7L150 61.8L152 61.8" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="89" cy="34" r="24" fill="#FF9B71" fill-opacity=".14" stroke="#FF9B71" stroke-width="2.5"/><path d="M106.5 51.500L120 65" fill="none" stroke="#FF9B71" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Visualizador de RMN 2D',
    tambem: 'bidimensional NOESY TOCSY correlação mapa de contorno',
    area: 'rmn',
    resumo: 'COSY, HSQC e HMBC',
    endereco: '../RMN/Visualizador-2D/index.html',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M44 20H124V70H44Z" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 70L124 20" fill="none" stroke="#A3A09B" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 4"/><path d="M44 16.0L46 15.9L48 15.9L50 15.9L52 15.9L54 15.8L56 15.5L57 15.2L58 14.3L58.6 13.1L59.2 10.4L59.6 7.6L60 6.0L60.4 7.6L60.8 10.4L61.4 13.1L62 14.3L63 15.1L64 15.5L66 15.7L68 15.8L70 15.9L72 15.9L74 15.8L76 15.8L78 15.7L80 15.3L81 14.9L82 13.8L82.6 12.2L83.2 8.7L83.6 5.1L84 3.0L84.4 5.1L84.8 8.7L85.4 12.2L86 13.8L87 14.9L88 15.3L90 15.7L92 15.8L94 15.9L96 15.9L98 15.9L100 15.8L102 15.8L104 15.5L105 15.2L106 14.5L106.6 13.3L107.2 10.9L107.6 8.5L108 7.0L108.4 8.5L108.8 11.0L109.4 13.3L110 14.5L111 15.2L112 15.5L114 15.8L116 15.9L118 15.9L120 15.9L122 16.0L124 16.0" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="60" cy="60" rx="5.5" ry="4" fill="none" stroke="#F1F0EE" stroke-width="1.6"/><ellipse cx="60" cy="60" rx="2.2" ry="1.6" fill="#F1F0EE"/><ellipse cx="84" cy="45" rx="5.5" ry="4" fill="none" stroke="#F1F0EE" stroke-width="1.6"/><ellipse cx="84" cy="45" rx="2.2" ry="1.6" fill="#F1F0EE"/><ellipse cx="108" cy="30" rx="5.5" ry="4" fill="none" stroke="#F1F0EE" stroke-width="1.6"/><ellipse cx="108" cy="30" rx="2.2" ry="1.6" fill="#F1F0EE"/><ellipse cx="84" cy="60" rx="5.5" ry="4" fill="none" stroke="#FF9B71" stroke-width="1.6"/><ellipse cx="84" cy="60" rx="2.2" ry="1.6" fill="#FF9B71"/><ellipse cx="60" cy="45" rx="5.5" ry="4" fill="none" stroke="#FF9B71" stroke-width="1.6"/><ellipse cx="60" cy="45" rx="2.2" ry="1.6" fill="#FF9B71"/><ellipse cx="108" cy="45" rx="5.5" ry="4" fill="none" stroke="#FF9B71" stroke-width="1.6"/><ellipse cx="108" cy="45" rx="2.2" ry="1.6" fill="#FF9B71"/><ellipse cx="84" cy="30" rx="5.5" ry="4" fill="none" stroke="#FF9B71" stroke-width="1.6"/><ellipse cx="84" cy="30" rx="2.2" ry="1.6" fill="#FF9B71"/></svg>`
  },
  {
    nome: 'Solventes e impurezas',
    tambem: 'CDCl3 DMSO clorofórmio contaminante água residual',
    area: 'rmn',
    resumo: 'De onde vem um sinal a mais no espectro',
    endereco: '../RMN/Solventes-Impurezas/index.html',
    comSinais: 'De onde pode vir cada sinal',
    todosOsSinais: true,
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><path d="M34 12C44 26 50 34 50 44a16 16 0 0 1-32 0C18 34 24 26 34 12Z" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 45a9 9 0 0 0 9 9" fill="none" stroke="#FF9B71" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 66H152" fill="none" stroke="#A3A09B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 61.9L66 61.9L68 61.9L70 61.9L72 61.9L74 61.9L76 61.9L78 61.9L80 61.9L82 61.8L84 61.8L86 61.8L88 61.7L90 61.7L92 61.5L94 61.3L96 60.8L97 60.3L98 58.9L98.6 57.1L99.2 53.3L99.6 49.3L100 46.9L100.4 49.0L100.8 52.8L101.4 56.2L102 57.5L103 57.4L104 54.8L104.6 50.6L105.2 41.5L105.6 32.1L106 26.4L106.4 31.8L106.8 41.1L107.4 49.7L108 53.4L109 54.5L110 51.3L110.6 45.5L111.2 32.3L111.6 18.6L112 10.3L112.4 18.6L112.8 32.3L113.4 45.5L114 51.3L115 54.5L116 53.4L116.6 49.7L117.2 41.1L117.6 31.8L118 26.4L118.4 32.1L118.8 41.5L119.4 50.6L120 54.8L121 57.4L122 57.5L122.6 56.2L123.2 52.8L123.6 49.0L124 46.9L124.4 49.3L124.8 53.3L125.4 57.1L126 58.9L127 60.3L128 60.8L130 61.3L132 61.5L134 61.7L136 61.7L138 61.8L140 61.8L142 61.8L144 61.9L146 61.9L148 61.9L150 61.9L152 61.9" fill="none" stroke="#F1F0EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 62V51M140 62V48" fill="none" stroke="#FF9B71" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Conversor de RMN',
    tambem: 'MHz tesla frequência',
    area: 'rmn',
    resumo: 'ppm, Hz e campo',
    endereco: '../RMN/Conversor-RMN/index.html',
    comConversao: 'ppm e Hz neste aparelho',
    figura: `<svg viewBox="0 0 160 75" aria-hidden="true"><text x="34" y="44" text-anchor="middle" font-size="23" font-weight="600" fill="#F1F0EE">ppm</text><text x="128" y="44" text-anchor="middle" font-size="23" font-weight="600" fill="#F1F0EE">Hz</text><path d="M68 30H100M94 24l6 6-6 6" fill="none" stroke="#FF9B71" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M102 46H70M76 40l-6 6 6 6" fill="none" stroke="#FF9B71" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    nome: 'Calculadora Científica',
    tambem: 'Avogadro seno logaritmo raiz função plotar',
    area: 'calculadora-cientifica',
    resumo: 'Constantes físicas e gráfico de funções',
    endereco: '../Calculadoras/Calculadora-Cientifica/index.html',
    destaque: true,
    figura: `<svg viewBox="28 4 266 140" fill="none" stroke-width="3" aria-hidden="true"><path stroke="#A3A09B" d="M35 90H290"/><path stroke="#FF9B71" stroke-dasharray="6 6" d="M193 12V140"/><path stroke="#FF9B71" d="M37 99Q178 102 183 140M203 10Q210 73 286 78"/><rect x="76" y="27" width="93" height="86" rx="12" stroke="#F1F0EE" fill="#1D1C1B"/><path stroke="#F1F0EE" d="M91 51l12 38M119 54q-9 0-9 16t9 16 9-16-9-16M137 62l10-8v32"/></svg>`
  },
  {
    nome: 'Calculadora de Cálculo Diferencial e Integral',
    tambem: 'derivar integrar limite primitiva',
    area: 'calculadora-cientifica',
    resumo: 'Derivadas e integrais passo a passo',
    endereco: '../Calculadoras/Calculo-Diferencial-Integral/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M45 110H275M100 140V10"/><path stroke="#F1F0EE" d="M50 130Q150 -80 270 110"/><path stroke="#FF9B71" d="M120 10L270 75"/></svg>`
  },
  {
    nome: 'Calculadora de Álgebra Linear',
    tambem: 'determinante autovalor inversa vetor sistema linear',
    area: 'calculadora-cientifica',
    resumo: 'Matrizes e sistemas passo a passo',
    endereco: '../Calculadoras/Algebra-Linear/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#F1F0EE" d="M100 14H78V136H100M220 14H242V136H220"/><path stroke="#A3A09B" stroke-width="7" d="M149 40h22m18 0h22M109 75h22m58 0h22M109 110h22m18 0h22"/><path stroke="#FF9B71" stroke-width="9" d="M109 40h22m18 35h22m18 35h22"/></svg>`
  },
  {
    nome: 'Calculadora de Conversões',
    tambem: 'converter pressão energia temperatura comprimento de onda eV joule',
    area: 'calculadora-cientifica',
    resumo: 'Unidades, massa e mol, fótons e gases',
    endereco: '../Calculadoras/Conversoes/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#F1F0EE" d="M30 30H290V120H30Z"/><path stroke="#A3A09B" d="M55 30v22m25-22v12m25-12v22m25-22v12m25-12v22m25-22v12m25-12v22m25-22v12m25-12v22"/><path stroke="#FF9B71" d="M70 84h180l-16-16m16 16-16 16M70 84l16-16M70 84l16 16"/></svg>`
  },
  {
    nome: 'Calculadora de Equações Diferenciais',
    tambem: 'cinética condição inicial Laplace EDO',
    area: 'calculadora-cientifica',
    resumo: 'EDOs e sistemas passo a passo',
    endereco: '../Calculadoras/EDO/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" stroke-linecap="round" d="M40 22l18 14M40 52l18 8M40 98l18 -8M40 128l18 -14M80 22l18 14M80 52l18 8M80 98l18 -8M80 128l18 -14M120 22l18 14M120 52l18 8M120 98l18 -8M120 128l18 -14M160 22l18 14M160 52l18 8M160 98l18 -8M160 128l18 -14M200 22l18 14M200 52l18 8M200 98l18 -8M200 128l18 -14M240 22l18 14M240 52l18 8M240 98l18 -8M240 128l18 -14M280 22l18 14M280 52l18 8M280 98l18 -8M280 128l18 -14"/><path stroke="#F1F0EE" d="M30 75H290"/><path stroke="#FF9B71" stroke-width="5" d="M30 8Q95 75 290 73"/></svg>`
  },
  {
    nome: 'Precipitação e Kps',
    tambem: 'solubilidade íon comum produto de solubilidade precipitado sulfeto hidróxido',
    area: 'analises-classicas',
    resumo: 'Solubilidade e precipitação seletiva',
    endereco: '../Quimica fundamental/Precipitacao-Kps/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#F1F0EE" d="M95 20V125Q95 138 108 138H212Q225 138 225 125V20"/><path stroke="#A3A09B" d="M95 52H225"/><g stroke="#FF9B71"><rect x="118" y="108" width="28" height="28"/><rect x="146" y="108" width="28" height="28"/><rect x="174" y="108" width="28" height="28"/><rect x="146" y="80" width="28" height="28"/></g></svg>`
  },
  {
    nome: 'Curva de calibração e Lambert-Beer',
    tambem: 'absorbância regressão reta LOD LOQ adição de padrão espectrofotometria transmitância',
    area: 'analises-classicas',
    resumo: 'Concentração da amostra, com incerteza',
    endereco: '../Quimica fundamental/Curva-Calibracao/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M60 15V130H285"/><path stroke="#F1F0EE" d="M62 122L272 28"/><g fill="#FF9B71" stroke="none"><circle cx="92" cy="106" r="7"/><circle cx="135" cy="92" r="7"/><circle cx="178" cy="68" r="7"/><circle cx="221" cy="53" r="7"/><circle cx="264" cy="30" r="7"/></g></svg>`
  },
  {
    nome: 'Complexos e titulação com EDTA',
    tambem: 'complexometria dureza da água cálcio magnésio constante condicional quelato',
    area: 'analises-classicas',
    resumo: 'Constante condicional e curva',
    endereco: '../Quimica fundamental/Complexos-EDTA/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M50 15V130H290"/><path stroke="#FF9B71" stroke-width="5" d="M54 116C120 110 160 108 166 78C172 40 210 32 286 28"/><path stroke="#F1F0EE" stroke-dasharray="5 7" d="M167 20V130"/></svg>`
  },
  {
    nome: 'Cromatografia',
    tambem: 'HPLC CG resolução pratos teóricos retenção Kováts van Deemter',
    area: 'analises-classicas',
    resumo: 'Resolução, pratos e van Deemter',
    endereco: '../Quimica fundamental/Cromatografia/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M25 128H300"/><path stroke="#F1F0EE" d="M30 126C74 126 78 24 92 24S110 126 140 126"/><path stroke="#FF9B71" d="M126 126C160 126 166 46 182 46S204 126 236 126"/><path stroke="#F1F0EE" d="M206 126C244 126 250 80 264 80S284 126 300 126"/></svg>`
  },
  {
    nome: 'Propagação de incertezas',
    tambem: 'erro incerteza GUM Monte Carlo desvio padrão vidraria',
    area: 'analises-classicas',
    resumo: 'O resultado com ± e a parte de cada medida',
    endereco: '../Quimica fundamental/Propagacao-Incertezas/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M25 128H300"/><path stroke="#F1F0EE" d="M40 126C110 126 120 26 160 26S210 126 280 126"/><path stroke="#FF9B71" d="M118 136V80M202 136V80M118 108H202"/></svg>`
  },
  {
    nome: 'Estatística para laboratório',
    tambem: 'média desvio padrão Student t F Q Dixon Grubbs ANOVA Tukey Welch variância intervalo de confiança outlier',
    area: 'quimica-fundamental',
    resumo: 'Testes t, F e Q, ANOVA e intervalos',
    endereco: '../Quimica fundamental/Estatistica-Laboratorio/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M25 128H300"/><path stroke="#F1F0EE" d="M34 126C90 126 96 30 128 30S170 126 222 126"/><path stroke="#FF9B71" d="M98 126C154 126 160 30 192 30S234 126 290 126"/><path stroke="#A3A09B" stroke-dasharray="5 7" d="M128 30V128M192 30V128"/></svg>`
  },
  {
    nome: 'Termoquímica de reações',
    tambem: 'entalpia entropia Gibbs equilíbrio constante formação NBS',
    area: 'termoquimica',
    resumo: 'ΔH, ΔS, ΔG e K a partir da equação',
    endereco: '../Fisico-quimica/Termoquimica-Reacoes/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4"><path stroke="#A3A09B" d="M24 12V135H300M130 30H260M75 110H190" stroke-dasharray="5 7" stroke-width="2"/><path stroke="#F1F0EE" d="M42 30H130M190 110H280"/><path stroke="#FF9B71" d="M158 30V108M148 96L158 108L168 96"/><text x="175" y="78" fill="#FF9B71" font-size="25">ΔH°</text></svg>`
  },
  {
    nome: 'Lei de Hess',
    tambem: 'Hess entalpia calor soma inversão ciclo termoquímica',
    area: 'termoquimica',
    resumo: 'A combinação de reações, passo a passo',
    endereco: '../Fisico-quimica/Lei-Hess/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linejoin="round"><path stroke="#A3A09B" d="M39 31H260V117M250 107L260 117L270 107" stroke-dasharray="7 5"/><path stroke="#F1F0EE" d="M39 31V73H151V117H260M248 106L260 117L248 128"/><path stroke="#FF9B71" d="M39 31L260 117L249 99M260 117L239 122"/><circle cx="39" cy="31" r="6" fill="#FF9B71"/></svg>`
  },
  {
    nome: 'Calorimetria e curva de aquecimento',
    tambem: 'calor específico calor latente equilíbrio térmico calorímetro fusão vaporização condensação solidificação',
    area: 'termoquimica',
    resumo: 'Misturas e mudanças de fase',
    endereco: '../Fisico-quimica/Calorimetria/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4"><path stroke="#A3A09B" d="M20 10V136H304"/><path stroke="#F1F0EE" d="M36 123L75 97H118L181 51H248L287 15"/><path stroke="#FF9B71" d="M75 97H118M181 51H248" stroke-width="7"/></svg>`
  },
  {
    nome: 'Combustão e combustíveis',
    tambem: 'PCS PCI energia combustão metano etanol hidrogênio emissões propano butano GLP gasolina octano CO2',
    area: 'termoquimica',
    resumo: 'Poder calorífico e CO₂ emitido',
    endereco: '../Fisico-quimica/Combustao/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4"><g stroke="#A3A09B"><circle cx="36" cy="75" r="18"/><path d="M65 75h22m-11-11v22M118 69h26m-26 12h26"/></g><g stroke="#F1F0EE"><circle cx="107" cy="75" r="12"/><circle cx="155" cy="75" r="12"/><circle cx="224" cy="75" r="12"/><circle cx="260" cy="75" r="18"/><circle cx="296" cy="75" r="12"/><path d="M236 70h7m-7 10h7m34-10h7m-7 10h7"/></g><path stroke="#FF9B71" d="M175 75h28m-11-11 11 11-11 11"/></svg>`
  },
  {
    nome: 'Ciclo de Born-Haber',
    tambem: 'energia de rede entalpia reticular afinidade eletrônica ionização atomização Hess NaCl óxido sulfeto haleto hidreto',
    area: 'termoquimica',
    resumo: 'Energia de rede de sais',
    endereco: '../Fisico-quimica/Ciclo-Born-Haber/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4"><path stroke="#A3A09B" d="M30 96H90V66H147V20H213V48H277"/><path stroke="#F1F0EE" d="M30 96V130H277M20 120L30 130L40 120"/><path stroke="#FF9B71" d="M277 48V130M265 118L277 130L289 118"/></svg>`
  },
  {
    nome: 'ΔH por energias de ligação',
    tambem: 'entalpia ligação dissociação atomização exotérmica endotérmica ressonância',
    area: 'termoquimica',
    resumo: 'Ligações quebradas e formadas',
    endereco: '../Fisico-quimica/Energias-Ligacao/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4"><g stroke="#A3A09B"><path d="M64 43H115M207 43H259" stroke-dasharray="7 6"/><path d="M149 43h22m-11-11v22"/></g><g stroke="#F1F0EE"><circle cx="51" cy="43" r="13"/><circle cx="128" cy="43" r="13"/><circle cx="187" cy="43" r="20"/><circle cx="279" cy="43" r="20"/><circle cx="51" cy="111" r="13"/><circle cx="128" cy="111" r="20"/><circle cx="191" cy="111" r="13"/><circle cx="279" cy="111" r="20"/></g><path stroke="#FF9B71" d="M64 111H108M204 111H259"/></svg>`
  },
  {
    nome: 'Pilhas e equação de Nernst',
    area: 'eletroquimica',
    resumo: 'Potencial, ΔG, K e o desenho da pilha',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="23.8" font-weight="500" fill="#FF9B71">E = E° − (RT/nF) ln Q</text></svg>`
  },
  {
    nome: 'Eletrólise e leis de Faraday',
    area: 'eletroquimica',
    resumo: 'Corrente, tempo e massa depositada',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">m = MIt / nF</text></svg>`
  },
  {
    nome: 'Diagramas de Latimer e de Frost',
    area: 'eletroquimica',
    resumo: 'Estados de oxidação estáveis',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">ΔG° = −nFE°</text></svg>`
  },
  {
    nome: 'Diagrama de Pourbaix',
    area: 'eletroquimica',
    resumo: 'Corrosão e passivação: E em função do pH',
    tambem: 'corrosão passivação imunidade metal alumínio cádmio chumbo cobalto cobre cromo estanho ferro magnésio manganês níquel ouro prata titânio zinco óxido hidróxido potencial',
    endereco: '../Fisico-quimica/Diagrama-Pourbaix/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linejoin="round"><path stroke="#A3A09B" d="M40 12V136H300"/><path stroke="#A3A09B" d="M40 34L300 76M40 78L300 120" stroke-dasharray="7 6" stroke-width="2"/><path stroke="#F1F0EE" d="M112 14V58L192 92V104H40M192 104L300 124"/><circle cx="226" cy="74" r="8" fill="#FF9B71"/></svg>`
  },
  {
    nome: 'Simulador de voltametria cíclica',
    area: 'metodos-eletroanaliticos',
    resumo: 'Voltamograma reversível e irreversível',
    tambem: 'voltamograma eletroquímica Randles Sevcik Nicholson reversível irreversível pico varredura k0 corrente potencial LaTeX',
    endereco: '../Fisico-quimica/Voltametria-Ciclica/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linejoin="round"><path stroke="#A3A09B" d="M24 75H300" stroke-dasharray="7 6" stroke-width="2"/><path stroke="#F1F0EE" d="M36 75C110 75 128 74 150 40C162 20 172 18 184 34C202 56 236 60 288 62"/><path stroke="#FF9B71" d="M288 62C226 70 196 78 172 112C160 132 150 134 138 118C118 92 86 82 36 75"/></svg>`
  },
  {
    nome: 'Butler-Volmer e Tafel',
    area: 'eletroquimica',
    resumo: 'Corrente por sobrepotencial',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">η = a + b log i</text></svg>`
  },
  {
    nome: 'Condutividade de soluções',
    tambem: 'condutivímetro condutância resistência célula constante da célula Kohlrausch Ostwald Onsager Λ ácido fraco grau de dissociação íons',
    area: 'metodos-eletroanaliticos',
    resumo: 'Kohlrausch e Ka de ácido fraco',
    endereco: '../Fisico-quimica/Condutividade-Solucoes/index.html',
    figura: `<svg viewBox="0 0 320 150" fill="none" stroke-width="4" aria-hidden="true"><path stroke="#A3A09B" d="M60 15V130H285"/><path stroke="#F1F0EE" d="M62 30L272 104"/><g fill="#FF9B71" stroke="none"><circle cx="62" cy="30" r="8"/><circle cx="100" cy="43" r="7"/><circle cx="145" cy="60" r="7"/><circle cx="195" cy="76" r="7"/><circle cx="255" cy="92" r="7"/></g></svg>`
  },
  {
    nome: 'Gases ideais e reais',
    area: 'termodinamica-e-equilibrio',
    resumo: 'Isotermas e fator Z',
    tambem: 'gás ideal van der Waals pressão isotermas fator Z compressibilidade ponto crítico',
    endereco: '../Fisico-quimica/Gases-Ideais-Reais/index.html',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">PV = nRT</text></svg>`
  },
  {
    nome: 'Equilíbrio químico',
    area: 'termodinamica-e-equilibrio',
    resumo: 'Composição e Le Chatelier',
    tambem: 'Le Chatelier K Q pressão parcial avanço van ’t Hoff gases',
    endereco: '../Fisico-quimica/Equilibrio-Quimico/index.html',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">A + B ⇌ C + D</text></svg>`
  },
  {
    nome: 'Mudança de fase e pressão de vapor',
    area: 'termodinamica-e-equilibrio',
    resumo: 'Ebulição em qualquer pressão',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">ln(P₂/P₁)</text></svg>`
  },
  {
    nome: 'Processos e ciclos termodinâmicos',
    area: 'termodinamica-e-equilibrio',
    resumo: 'q, w, ΔU e ΔS; Carnot, Otto e Diesel',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">ΔU = q + w</text></svg>`
  },
  {
    nome: 'Propriedades coligativas',
    area: 'termodinamica-e-equilibrio',
    resumo: 'Congelamento, ebulição e osmose',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">ΔT = iKm</text></svg>`
  },
  {
    nome: 'Misturas líquido-vapor e destilação',
    area: 'termodinamica-e-equilibrio',
    resumo: 'Raoult, azeótropos e pratos',
    tambem: 'azeótropo McCabe Thiele Raoult NRTL bolha orvalho refluxo pratos estágios etanol equilíbrio líquido vapor coluna destilar',
    endereco: '../Fisico-quimica/Destilacao/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linejoin="round"><path stroke="#A3A09B" d="M86 12V136H234M86 136L234 14" stroke-width="3"/><path stroke="#F1F0EE" d="M86 136C96 70 140 36 234 14"/><path stroke="#FF9B71" d="M214 30V20H172V48H136V76H112V106H96V126"/></svg>`
  },
  {
    nome: 'Propriedades da água, do CO₂ e de outros fluidos',
    area: 'termodinamica-e-equilibrio',
    resumo: 'Densidade, entalpia e diagrama de fases',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">H₂O, CO₂</text></svg>`
  },
  {
    nome: 'Ordem de reação e Arrhenius',
    area: 'cinetica',
    resumo: 'k, meia-vida e energia de ativação',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">k = A exp(−Ea/RT)</text></svg>`
  },
  {
    nome: 'Simulador de mecanismos',
    area: 'cinetica',
    resumo: 'Você escreve as etapas; saem as curvas',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">A → B → C</text></svg>`
  },
  {
    nome: 'Cinética enzimática',
    area: 'cinetica',
    resumo: 'Michaelis-Menten e inibição',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="22.7" font-weight="500" fill="#FF9B71">v = Vm[S] / (Km + [S])</text></svg>`
  },
  {
    nome: 'Decaimento radioativo',
    area: 'cinetica',
    resumo: 'Atividade, séries e datação por ¹⁴C',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">N = N₀ exp(−λt)</text></svg>`
  },
  {
    nome: 'Geometria molecular',
    area: 'estrutura-e-quimica-quantica',
    resumo: 'Lewis, VSEPR e modelo 3D',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">AX₂E₂</text></svg>`
  },
  {
    nome: 'Orbitais do hidrogênio em 3D',
    area: 'estrutura-e-quimica-quantica',
    resumo: 's, p, d e f, nós e função radial',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">1s 2p 3d</text></svg>`
  },
  {
    nome: 'Método de Hückel',
    area: 'estrutura-e-quimica-quantica',
    resumo: 'Orbitais π, HOMO e LUMO',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">E = α + 2β cos θ</text></svg>`
  },
  {
    nome: 'Orbitais moleculares no navegador',
    area: 'estrutura-e-quimica-quantica',
    resumo: 'HOMO, LUMO e energias por HF e DFT',
    tambem: 'orbital HOMO LUMO Hartree-Fock HF DFT B3LYP base STO-3G 6-31G def2-SVP química quântica níveis de energia SMILES XYZ desenhar molécula íon',
    comMolecula: 'Calcular os orbitais',
    endereco: '../Fisico-quimica/Orbitais-Moleculares/index.html',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">Hψ = Eψ</text></svg>`
  },
  {
    nome: 'Estruturas cristalinas',
    area: 'estrutura-e-quimica-quantica',
    resumo: 'Célula em 3D e raios X, a partir do CIF',
    figura: `<svg viewBox="0 0 320 130" aria-hidden="true"><text x="160" y="74" text-anchor="middle" font-size="26.0" font-weight="500" fill="#FF9B71">nλ = 2d sen θ</text></svg>`
  },
  {
    nome: 'Cargas, Campo e Potencial',
    tambem: 'Coulomb campo elétrico potencial dipolo equipotencial força anel disco fio esfera energia',
    area: 'fisica-3',
    resumo: 'Linhas de campo, potencial e força entre cargas',
    endereco: '../Fisica/Cargas-Campo-Potencial/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#A3A09B" d="M108 75H212M104 60C140 10 180 10 216 60M104 90C140 140 180 140 216 90"/><circle cx="90" cy="75" r="18" fill="#FF9B71"/><circle stroke="#A3A09B" cx="230" cy="75" r="16"/><path stroke="#A3A09B" d="M222 75h16"/></svg>`
  },
  {
    nome: 'Lei de Gauss',
    tambem: 'fluxo elétrico superfície gaussiana campo esfera cilindro plano condutor casca simetria',
    area: 'fisica-3',
    resumo: 'Fluxo em 3D e campo de corpos simétricos',
    endereco: '../Fisica/Lei-Gauss/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle stroke="#A3A09B" cx="160" cy="75" r="50"/><path stroke="#A3A09B" d="M110 75a50 16 0 0 0 100 0"/><circle cx="160" cy="70" r="9" fill="#FF9B71"/><path stroke="#FF9B71" d="M214 75h34M106 75H72M160 21V4M160 129v17"/></svg>`
  },
  {
    nome: 'Capacitores e Dielétricos',
    tambem: 'capacitor capacitância dielétrico energia bateria série paralelo permissividade rigidez solvente íons Bjerrum Física 3',
    area: 'fisica-3',
    resumo: 'Capacitância, energia, dielétrico e associação',
    endereco: '../Fisica/Capacitores-Dieletricos/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#A3A09B" d="M160 8V34M160 116V142M90 116H230"/><path stroke="#FF9B71" d="M90 34H230"/><rect stroke="#A3A09B" x="104" y="50" width="112" height="50" rx="4"/><path stroke="#FF9B71" d="M124 75h16M132 67v16M180 75h16"/></svg>`
  },
  {
    nome: 'Circuitos Elétricos',
    tambem: 'resistor capacitor indutor Kirchhoff resistência equivalente simetria infinito ponte Wheatstone RC RL RLC corrente alternada fasor impedância ressonância',
    area: 'fisica-3',
    resumo: 'Desenhe, reconheça e resolva o circuito',
    endereco: '../Fisica/Circuitos-Eletricos/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#A3A09B" d="M50 35H80M130 35H190M240 35H270V115H50V35M160 35V52M160 98V115"/><path stroke="#FF9B71" d="M80 35l5 -10l10 20l10 -20l10 20l10 -20l5 10M190 35l5 -10l10 20l10 -20l10 20l10 -20l5 10M160 52l-10 4l20 8l-20 9l20 8l-20 9l10 8"/></svg>`
  },
  {
    nome: 'Cargas em Campos Elétricos e Magnéticos',
    tambem: 'força magnética Lorentz trajetória hélice seletor de velocidades espectrometria de massas isótopos cíclotron efeito Hall espira torque motor',
    area: 'fisica-3',
    resumo: 'Lorentz, espectrômetro, cíclotron e Hall',
    endereco: '../Fisica/Cargas-em-Campos/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#A3A09B" d="M50 125H280"/><path stroke="#FF9B71" stroke-dasharray="1 10" d="M80 125A75 90 0 0 1 230 125"/><path stroke="#A3A09B" stroke-dasharray="1 10" d="M80 125A88 104 0 0 1 256 125"/></svg>`
  },
  {
    nome: 'Campo Magnético de Correntes',
    tambem: 'campo magnético corrente fio espira solenoide toroide Helmholtz Biot Savart Ampère circulação força entre fios RMN Física 3',
    area: 'fisica-3',
    resumo: 'Biot-Savart, Ampère, solenoide e força entre fios',
    endereco: '../Fisica/Campo-Magnetico-Correntes/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><ellipse stroke="#A3A09B" cx="160" cy="80" rx="42" ry="16"/><ellipse stroke="#A3A09B" cx="160" cy="80" rx="84" ry="34"/><path stroke="#FF9B71" d="M160 142V12M150 24l10 -12l10 12"/></svg>`
  },
  {
    nome: 'Indução e Indutância',
    tambem: 'indução Faraday Lenz fluxo magnético força eletromotriz ímã espira barra trilhos gerador indutância mútua transformador FID RMN Física 3',
    area: 'fisica-3',
    resumo: 'Faraday, Lenz, gerador, bobinas e o sinal de RMN',
    endereco: '../Fisica/Inducao-Indutancia/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect stroke="#A3A09B" x="50" y="56" width="76" height="38" rx="4"/><path stroke="#A3A09B" d="M88 56v38M136 75h22M150 67l8 8l-8 8"/><path stroke="#FF9B71" d="M184 125V75a12 34 0 0 1 24 0a12 34 0 0 1 24 0a12 34 0 0 1 24 0V125"/></svg>`
  },
  {
    nome: 'Materiais Magnéticos',
    tambem: 'diamagnético paramagnético ferromagnético histerese domínios susceptibilidade Curie Brillouin elétrons desemparelhados Evans Larmor RMN Física 3',
    area: 'fisica-3',
    resumo: 'Histerese, íons, Curie e os spins da RMN',
    endereco: '../Fisica/Materiais-Magneticos/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#A3A09B" d="M70 75H250M160 10V140"/><path stroke="#FF9B71" d="M232 24C170 26 132 34 128 78C124 116 112 124 88 126C150 124 188 116 192 72C196 34 208 26 232 24"/></svg>`
  },
  {
    nome: 'Equações de Maxwell e Ondas',
    tambem: 'Maxwell equações corrente de deslocamento onda eletromagnética luz polarizador Malus intensidade pressão de radiação espectro Física 3',
    area: 'fisica-3',
    resumo: 'As quatro equações, deslocamento e ondas em 3D',
    endereco: '../Fisica/Maxwell-Ondas/index.html',
    figura: `<svg aria-hidden="true" viewBox="0 0 320 150" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#A3A09B" d="M40 75H284M274 66l10 9l-10 9"/><path stroke="#FF9B71" d="M48 75C66 5 86 5 104 75S142 145 160 75S198 5 216 75S244 130 262 92"/><path stroke="#A3A09B" stroke-dasharray="1 9" d="M48 75C66 110 86 110 104 75S142 40 160 75S198 110 216 75"/></svg>`
  }
];
