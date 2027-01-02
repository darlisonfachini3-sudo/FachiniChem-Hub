// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Propagação de incertezas"; // o nome exato da ferramenta em Hub/js/ferramentas.js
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

  // Duas medidas, a e b, cada uma com a sua curva, são sorteadas e somadas. As bolinhas caem e formam a curva do resultado.
  // O mouse para a direita aumenta a incerteza de a: o resultado alarga, mas menos que a soma das duas.
  const FAIXAS = 31;
  const pilha = new Array(FAIXAS).fill(0);
  const caindo = [];
  let ua = 10;
  let espera = 0;
  const UB = 9;
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  function cena({ t, dt, X, manda }) {
    ua = segue(ua, manda ? 4 + 24 * limita((X + 130) / 260) : 14 + 9 * Math.sin(t * .35), dt, manda);
    const u = Math.hypot(ua, UB);
    const [ya, base] = [-42, 104];
    const sino = (cx, s, y, alto, cor) => risco(curva(cx - 58, cx + 58, x => y - alto * Math.exp(-((x - cx) ** 2) / (2 * s * s)), 2), cor, 2.4);
    sino(-72, ua, ya, 620 / (ua + 9), SINAL);
    sino(72, UB, ya, 620 / (UB + 9), TEXTO);
    letra("a", -124, ya - 10, SINAL, 16);
    letra("+", 0, ya - 8, APOIO, 22);
    letra("b", 124, ya - 10, TEXTO, 16);
    // Sorteios: um ponto de cada curva, que se juntam no meio e caem na soma.
    espera -= dt;
    if (dt && espera <= 0) {
      espera = .07;
      const [da, db] = [normal() * ua, normal() * UB];
      if (Math.abs(da + db) < 115) caindo.push({ da, db, f: 0 });
    }
    for (let i = caindo.length - 1; i >= 0; i--) {
      const p = caindo[i];
      p.f += dt * 1.1;
      if (p.f >= 1) { const k = Math.round((p.da + p.db) / 7.6) + (FAIXAS - 1) / 2; if (k >= 0 && k < FAIXAS) pilha[k] += 1; caindo.splice(i, 1); continue; }
      const k = suave(limita(p.f));
      const y = mistura(ya - 4, base - 20, k);
      ponto(mistura(-72 + p.da, p.da + p.db, k), y, 3.2, SINAL);
      ponto(mistura(72 + p.db, p.da + p.db, k), y, 3.2, TEXTO);
    }
    // A pilha esquece devagar, para acompanhar a incerteza de agora.
    const some = Math.exp(-dt * .32);
    let soma = 0;
    for (let k = 0; k < FAIXAS; k++) { pilha[k] *= some; soma += pilha[k]; }
    const altura = 78 * 12 / Math.max(u, 9);
    const pico = 7.6 / (u * 2.5066) * soma;
    for (let k = 0; k < FAIXAS; k++) {
      const h = pico ? Math.min(100, altura * pilha[k] / Math.max(pico, .6)) : 0;
      if (h < .5) continue;
      g.fillStyle = CINZA;
      g.fillRect((k - (FAIXAS - 1) / 2) * 7.6 - 3.3, base - h, 6.6, h);
    }
    risco(curva(-124, 124, x => base - altura * Math.exp(-(x * x) / (2 * u * u)), 2), SINAL, 2.6);
    risco([[-126, base], [126, base]], APOIO, 1.8);
    letra("a + b", 0, base + 20, APOIO, 15);
    return [`u(a) = ${num(ua / 10, 1)}   u(b) = ${num(UB / 10, 1)}`, `u(a + b) = ${num(u / 10, 1)}`];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
