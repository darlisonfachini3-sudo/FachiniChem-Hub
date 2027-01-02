// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Condutividade de soluções"; // o nome exato da ferramenta em Hub/js/ferramentas.js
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

  // Duas placas ligadas a uma lâmpada e íons andando entre elas. O mouse para a direita aumenta a concentração:
  // mais íons, mais luz; mas cada um anda um pouco mais devagar, e Λm cai com √c, como no KCl.
  let quanto = .5;
  const IONS = Array.from({ length: 26 }, (_, i) => ({ f: (i * .618) % 1, y: ((i * .382 + .07) % 1), sinal: i % 2 ? 1 : -1 }));
  function cena({ t, dt, X, manda }) {
    quanto = segue(quanto, manda ? limita((X + 120) / 240) : .5 + .45 * Math.sin(t * .5), dt, manda);
    const c = .1 * quanto ** 2 + 2e-4;
    const L = 149.8 - 94 * Math.sqrt(c) + 95 * c;
    const luz = .12 + .88 * quanto;
    const [e, d, topo, fundo] = [-92, 92, -22, 112];
    // Fio e lâmpada.
    risco([[-58, topo - 4], [-58, -92], [-20, -92]], APOIO, 2);
    risco([[58, topo - 4], [58, -92], [20, -92]], APOIO, 2);
    g.globalAlpha = .25 * luz;
    ponto(0, -92, 20 + 24 * luz, SINAL);
    g.globalAlpha = .2 + .8 * luz;
    ponto(0, -92, 13, SINAL);
    g.globalAlpha = 1;
    g.strokeStyle = TEXTO;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, -92, 20, 0, 7);
    g.stroke();
    // Béquer e solução.
    g.globalAlpha = .1;
    g.fillStyle = TEXTO;
    g.fillRect(e, topo + 18, d - e, fundo - topo - 18);
    g.globalAlpha = 1;
    risco([[e, topo], [e, fundo], [d, fundo], [d, topo]], TEXTO, 2.4);
    risco([[-58, topo - 4], [-58, fundo - 20]], CINZA, 7);
    risco([[58, topo - 4], [58, fundo - 20]], CINZA, 7);
    letra("+", -76, topo + 42, APOIO, 17);
    letra("−", 76, topo + 42, APOIO, 17);
    // Íons: os positivos vão para o polo negativo.
    const visiveis = Math.round(4 + 22 * quanto);
    IONS.slice(0, visiveis).forEach((i, k) => {
      const f = (i.f + t * .16 * L / 149.8 * (1 + .15 * Math.sin(k))) % 1;
      const x = i.sinal * (-50 + 100 * f);
      const y = topo + 32 + i.y * (fundo - topo - 48) + 3 * Math.sin(t * 2 + k);
      ponto(x, y, 7.5, i.sinal > 0 ? SINAL : APOIO);
      letra(i.sinal > 0 ? "+" : "−", x, y + 4.5, "#141312", 13);
    });
    return [`c = ${num(c, 3)} mol/L`, `Λm = ${num(L, 0)} S cm²/mol`];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
