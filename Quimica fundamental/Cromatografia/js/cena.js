// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Cromatografia"; // o nome exato da ferramenta em Hub/js/ferramentas.js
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

  // Três substâncias descem a coluna e saem uma a uma; embaixo, o detector desenha os picos.
  // O mouse para a direita aumenta a retenção: as bandas se separam mais e demoram mais.
  const BANDAS = [[.28, TEXTO], [.62, SINAL], [1, APOIO]];
  let forca = .6;
  let fase = 0;
  const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  function cena({ t, dt, X, manda }) {
    forca = segue(forca, manda ? .08 + .92 * limita((X + 130) / 260) : .55 + .35 * Math.sin(t * .23), dt, manda);
    fase = (fase + dt * .17) % 1;
    const tempos = BANDAS.map(([k]) => 1 + 3.2 * k * forca);
    const FIM = 5.2;
    const agora = fase * FIM;
    // A coluna, deitada.
    const [x0, x1, yc, h] = [-128, 104, -74, 27];
    g.fillStyle = "rgba(163,160,155,.10)";
    g.fillRect(x0, yc - h, x1 - x0, 2 * h);
    for (let i = 0; i < 60; i++) ponto(x0 + 6 + (i * .7549 % 1) * (x1 - x0 - 12), yc - h + 6 + (i * .5698 % 1) * (2 * h - 12), 2.6, CINZA);
    BANDAS.forEach(([, cor], i) => {
      const onde = agora / tempos[i];
      if (onde > 1.12) return;
      const centro = x0 + (x1 - x0) * onde;
      const largura = 3.4 + 7 * Math.sqrt(onde);
      g.fillStyle = cor;
      for (let x = Math.max(x0, centro - 3 * largura); x < Math.min(x1, centro + 3 * largura); x += 2) {
        g.globalAlpha = .9 * gauss(x, centro, largura);
        g.fillRect(x, yc - h + 1, 2.2, 2 * h - 2);
      }
      g.globalAlpha = 1;
    });
    risco([[x0, yc - h], [x1, yc - h]], TEXTO, 2.4);
    risco([[x0, yc + h], [x1, yc + h]], TEXTO, 2.4);
    risco([[x0, yc - h], [x0, yc + h]], TEXTO, 2.4);
    risco([[x1, yc - h], [x1 + 14, yc - 4]], TEXTO, 2.4);
    risco([[x1, yc + h], [x1 + 14, yc + 4]], TEXTO, 2.4);
    // O detector: só o que já saiu.
    const [g0, g1, base] = [-128, 128, 112];
    risco([[g0, base], [g1, base]], CINZA, 1.6);
    const sinal = s => BANDAS.reduce((soma, _, i) => soma + gauss(s, tempos[i], .05 + .042 * tempos[i]) / (.6 + .42 * tempos[i]), 0);
    const X_ = s => g0 + (g1 - g0) * s / FIM;
    const traco = [];
    for (let s = 0; s <= agora; s += .025) traco.push([X_(s), base - 92 * sinal(s)]);
    traco.push([X_(agora), base - 92 * sinal(agora)]);
    risco(traco, SINAL, 2.6);
    ponto(X_(agora), base - 92 * sinal(agora), 5, TEXTO);
    const Rs = (tempos[1] - tempos[0]) / (2 * (.1 + .042 * (tempos[0] + tempos[1])));
    return [`Rs = ${num(Rs, 1)}`, Rs >= 1.5 ? "separados até a base" : "picos sobrepostos"];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
