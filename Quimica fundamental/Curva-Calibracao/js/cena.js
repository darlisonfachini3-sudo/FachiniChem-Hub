// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Curva de calibração e Lambert-Beer"; // o nome exato da ferramenta em Hub/js/ferramentas.js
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

  // Cinco cubetas, da mais clara à mais escura, e a amostra. O mouse escolhe a concentração da amostra: o feixe enfraquece
  // ao passar por ela e o ponto corre pela reta. A cor segue a lei de Beer: luz que passa = 10^(−A).
  const A_MAX = 1.2;
  let amostra = .5;
  function cena({ t, dt, X, manda }) {
    amostra = segue(amostra, manda ? limita((X + 120) / 240) : .5 + .42 * Math.sin(t * .6), dt, manda);
    const A = A_MAX * amostra;
    const passa = 10 ** -A;
    // O gráfico, em cima.
    const [x0, x1, y0, y1] = [-112, 124, 22, -118];
    risco([[x0, y1], [x0, y0], [x1, y0]], APOIO, 1.8);
    risco([[x0, y0], [x1 - 6, y1 + 10]], TEXTO, 2.2);
    const noGrafico = f => [x0 + f * (x1 - 6 - x0), y0 + f * (y1 + 10 - y0)];
    [.1, .3, .5, .7, .9].forEach((f, i) => { const [x, y] = noGrafico(f); ponto(x, y + [3, -3, 2, -2, 3][i], 4.4, CINZA); });
    const [px, py] = noGrafico(amostra);
    risco([[x0, py], [px, py], [px, y0]], SINAL, 1.4, [4, 5]);
    ponto(px, py, 7, SINAL);
    letra("A", x0 - 12, y1 + 12, APOIO, 15);
    letra("c", x1 - 2, y0 + 18, APOIO, 15);
    // O feixe e a cubeta, embaixo.
    const [cy, alto, largo] = [84, 62, 46];
    g.globalAlpha = .9;
    risco([[-140, cy], [-largo / 2, cy]], SINAL, 7);
    g.globalAlpha = .12 + .88 * passa;
    risco([[largo / 2, cy], [128, cy]], SINAL, 7 * (.25 + .75 * passa));
    g.globalAlpha = .12 + .62 * amostra;
    g.fillStyle = SINAL;
    g.fillRect(-largo / 2 + 2, cy - alto / 2 + 12, largo - 4, alto - 14);
    g.globalAlpha = 1;
    risco([[-largo / 2, cy - alto / 2], [-largo / 2, cy + alto / 2], [largo / 2, cy + alto / 2], [largo / 2, cy - alto / 2]], TEXTO, 2.4);
    // Fótons andando no feixe; do outro lado só passam alguns.
    for (let i = 0; i < 9; i++) {
      const f = (i / 9 + t * .22) % 1;
      const x = -138 + f * 266;
      if (x > largo / 2 && (i * .618 + .1) % 1 > passa) continue;
      if (Math.abs(x) > largo / 2) ponto(x, cy, 2.4, TEXTO);
    }
    return [`A = ${num(A, 2)}`, `${num(100 * passa, 0)}% da luz passa`];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
