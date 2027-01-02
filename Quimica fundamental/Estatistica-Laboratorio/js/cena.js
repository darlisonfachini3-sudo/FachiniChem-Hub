// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Estatística para laboratório"; // o nome exato da ferramenta em Hub/js/ferramentas.js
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

  // Duas séries de medidas e as curvas delas. O mouse afasta ou aproxima as médias: quando a faixa comum some,
  // a diferença passa a ser significativa. Seis medidas por série, com s fixo.
  const DESVIOS = [-1.25, -.72, -.2, .24, .68, 1.25];
  const S = Math.sqrt(DESVIOS.reduce((s, d) => s + d * d, 0) / 5);
  let longe = 1.2;
  function cena({ t, dt, X, manda }) {
    longe = segue(longe, manda ? 3.2 * limita((X + 120) / 240) : 1.6 + 1.5 * Math.sin(t * .55), dt, manda);
    const escala = 30;
    const base = 40;
    const [a, b] = [-longe * escala / 2, longe * escala / 2];
    const T = longe / (S * Math.sqrt(2 / 6));
    const diferente = T > 2.228;
    const sino = m => x => base - 118 * Math.exp(-(((x - m) / escala) ** 2) / 2);
    risco([[-140, base], [140, base]], APOIO, 1.8);
    for (const [m, cor] of [[a, TEXTO], [b, SINAL]]) {
      const pontos = curva(-138, 138, sino(m));
      g.globalAlpha = .13;
      g.fillStyle = cor;
      g.beginPath();
      for (const [x, y] of pontos) g.lineTo(x, y);
      g.fill();
      g.globalAlpha = 1;
      risco(pontos, cor, 2.6);
      risco([[m, base], [m, base - 118]], cor, 1.3, [4, 5]);
    }
    // As medidas, embaixo, cada série na sua linha.
    DESVIOS.forEach((d, i) => {
      const treme = 1.2 * Math.sin(t * 1.7 + i * 2);
      ponto(a + d * escala, base + 26 + treme, 5, TEXTO);
      ponto(b + d * escala, base + 52 - treme, 5, SINAL);
    });
    letra("A", -134, base + 31, TEXTO, 14);
    letra("B", -134, base + 57, SINAL, 14);
    return [`t = ${num(T, 2)}; crítico 2,23`, diferente ? "diferença significativa" : "cabe no acaso"];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
