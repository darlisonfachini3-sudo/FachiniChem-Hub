// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Complexos e titulação com EDTA"; // o nome exato da ferramenta em Hub/js/ferramentas.js
  const { SINAL, TEXTO, APOIO, CINZA, limita, mistura, suave, num } = DESENHO;
  let g; // a tela da vez
  const ponto = (x, y, raio, cor) => {
    g.fillStyle = cor;
    g.beginPath();
    g.arc(x, y, Math.max(0, raio), 0, 7);
    g.fill();
  };
  const risco = (pontos, cor, largura = 2, tracejado = []) => {
    g.strokeStyle = cor;
    g.lineWidth = largura;
    g.lineJoin = g.lineCap = "round";
    g.setLineDash(tracejado);
    g.beginPath();
    for (const [x, y] of pontos) g.lineTo(x, y);
    g.stroke();
    g.setLineDash([]);
  };
  const letra = (texto, x, y, cor = APOIO, tamanho = 13, lado = "center") => {
    g.font = `500 ${tamanho}px "IBM Plex Sans", sans-serif`;
    g.textAlign = lado;
    g.fillStyle = cor;
    g.fillText(texto, x, y);
  };
  const curva = (de, ate, f, passo = 2) => {
    const pontos = [];
    for (let x = de; x <= ate; x += passo) pontos.push([x, f(x)]);
    return pontos;
  };
  // Aproxima do alvo: quase na hora sob o mouse, devagar sozinha.
  const segue = (valor, alvo, dt, manda) => valor + (alvo - valor) * (1 - Math.exp(-dt * (manda ? 45 : 7)));

  // O EDTA fecha os seis braços em volta do metal. O mouse para a direita sobe o pH: o EDTA perde H⁺ e agarra o metal.
  const BRACOS = [0, 1, 2, 3, 4, 5].map(i => ({ angulo: -Math.PI / 2 + i * Math.PI / 3, nitrogenio: i === 1 || i === 2 }));
  // Fração de Ca²⁺ no complexo para 0,01 mol/L de cada um, com log Kf 10,7 e os pKa do EDTA em I = 0,1.
  const PKAS = [10.24, 6.16, 2.66, 2];
  function preso(pH) {
    let [soma, termo] = [1, 1];
    for (const pKa of PKAS) { termo *= 10 ** (pKa - pH); soma += termo; }
    const b = 10 ** 10.7 / soma * .01;
    return 1 - 2 / (1 + Math.sqrt(1 + 4 * b));
  }
  let pH = 4;
  function cena({ t, dt, X, manda }) {
    pH = segue(pH, manda ? 1 + 10 * limita((X + 130) / 260) : 5.6 - 4 * Math.cos(t * .5), dt, manda);
    const f = preso(pH);
    const k = suave(f);
    const giro = t * .25;
    const cy = -6;
    // O metal chega do lado e fica no centro.
    const mx = mistura(96 + 6 * Math.sin(t * 1.3), 0, k);
    const my = mistura(cy - 62 + 8 * Math.cos(t), cy, k);
    const pontas = BRACOS.map(({ angulo, nitrogenio }, i) => {
      const a = angulo + giro * .6;
      const raio = mistura(88 + 5 * Math.sin(t * 1.7 + i * 2), 50, k);
      return { x: Math.cos(a) * raio - 18 * (1 - k), y: cy + Math.sin(a) * raio * .92, a, nitrogenio };
    });
    // Os carbonos: dois ligam um N ao outro, e de cada N saem dois braços até um O. Os braços longos passam por fora.
    const meio = -18 * (1 - k);
    const fora = (a, raio) => [meio + Math.cos(a) * raio, cy + Math.sin(a) * raio * .92];
    const raio = mistura(88, 50, k);
    for (const [de, ate, quantos, folga] of [[1, 2, 2, 1.2], [1, 0, 2, 1.2], [2, 3, 2, 1.2], [1, -1, 4, 1.5], [2, 4, 4, 1.5]]) {
      const [p, q] = [pontas[de], pontas[(ate + 6) % 6]];
      const final = p.a + (ate - de) * Math.PI / 3;
      risco([[p.x, p.y], ...Array.from({ length: quantos }, (_, i) => fora(mistura(p.a, final, (i + 1) / (quantos + 1)), raio * (folga + (i % 2 ? .1 : 0)))), [q.x, q.y]], APOIO, 2.4);
    }
    if (k > .02) {
      g.globalAlpha = k;
      for (const p of pontas) risco([[mx, my], [p.x, p.y]], SINAL, 2.2, [5, 5]);
      g.globalAlpha = 1;
    }
    for (const [i, p] of pontas.entries()) {
      ponto(p.x, p.y, 11, p.nitrogenio ? APOIO : TEXTO);
      letra(p.nitrogenio ? "N" : "O", p.x, p.y + 4.5, "#141312", 13);
      // O H⁺ sai à medida que o pH sobe.
      const solta = limita((pH - 2 - i * 1.3) / 1.6);
      if (solta < 1) {
        g.globalAlpha = 1 - solta;
        const d = 19 + 26 * solta;
        ponto(p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d, 7, CINZA);
        letra("H", p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d + 4, TEXTO, 10);
        g.globalAlpha = 1;
      }
    }
    ponto(mx, my, 17, SINAL);
    letra("Ca²⁺", mx, my + 5, "#141312", 13);
    return [`pH ${num(pH, 1)}`, `${num(100 * f, 0)}% do Ca²⁺ com EDTA`];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
