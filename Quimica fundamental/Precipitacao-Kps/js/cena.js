// A cena viva desta ferramenta, para a janela do Hub e para o topo da página. Usa as peças de ../../Hub/js/cenas.js
// e entra na mesma lista, sem mexer naquele arquivo. Sem a pasta Hub ao lado, não faz nada e fica a figura parada.
// Recebe t e dt em segundos, X e Y do mouse (espaço de 340 por 280, centro em 0) e manda, quando o mouse comanda.
// Com dt = 0 fica parada. Devolve as duas linhas de leitura.
if (typeof CENAS !== "undefined" && typeof DESENHO !== "undefined") (() => {
  const NOME = "Precipitação e Kps"; // o nome exato da ferramenta em Hub/js/ferramentas.js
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

  // Ag⁺ e Cl⁻ em água. O mouse para a direita acrescenta Cl⁻: passado o Kps, os íons se juntam em cristal no fundo.
  const pK = 9.75; // AgCl, como em js/dados.js
  const LADO = 17;
  const COLUNAS = 10;
  const PARES = 20;
  const SOLTOS = Array.from({ length: PARES * 2 }, (_, i) => ({
    casa: i, prata: (i % COLUNAS + Math.floor(i / COLUNAS)) % 2 === 0, x: (i * .7549 + .17) % 1, y: (i * .5698 + .31) % 1, preso: 0
  }));
  let pCl = 6.5;
  function cena({ t, dt, X, manda }) {
    pCl = segue(pCl, manda ? 6.8 - 4.8 * limita((X + 130) / 260) : 4.6 + 2 * Math.cos(t * .45), dt, manda);
    const pAg = 4.5; // Ag⁺ total de 3 × 10⁻⁵ mol/L
    const logQ = -pAg - pCl;
    const fracao = logQ > -pK ? 1 - 10 ** (-pK - logQ) : 0;
    const [esq, dir, topo, fundo] = [-118, 118, -92, 96];
    risco([[esq, topo], [esq, fundo - 12], [esq + 12, fundo], [dir - 12, fundo], [dir, fundo - 12], [dir, topo]], CINZA, 2.6);
    risco(curva(esq + 4, dir - 4, x => topo + 22 + Math.sin(x * .05 + t) * 1.6, 4), APOIO, 1.6);
    const quantos = Math.round(fracao * PARES) * 2;
    for (const p of SOLTOS) {
      p.preso = segue(p.preso, p.casa < quantos ? 1 : 0, dt * .45, false);
      const k = suave(p.preso);
      const sx = mistura(esq + 16, dir - 16, .5 + .5 * Math.sin(p.x * 6.28 + t * .33 * (.6 + p.y)) * (.7 + .3 * p.y));
      const sy = mistura(topo + 38, fundo - 48, .5 + .5 * Math.sin(p.y * 6.28 + t * .41 * (.6 + p.x)));
      const cx = (p.casa % COLUNAS - (COLUNAS - 1) / 2) * LADO;
      const cy = fundo - 11 - Math.floor(p.casa / COLUNAS) * LADO;
      const x = mistura(sx, cx, k);
      const y = mistura(sy, cy, k);
      const raio = p.prata ? 6.2 : 8.2;
      ponto(x, y, raio, p.prata ? SINAL : TEXTO);
      letra(p.prata ? "+" : "−", x, y + 4, "#141312", 12);
    }
    letra("Ag⁺ + Cl⁻ ⇌ AgCl", 0, 124, APOIO, 16);
    return [`Q ${logQ > -pK ? ">" : "<"} Kps`, `${num(100 * fracao, 0)}% do Ag⁺ no sólido`];
  }

  const { tem, desenha } = CENAS;
  CENAS.tem = nome => nome === NOME || tem(nome);
  CENAS.desenha = (nome, tela, estado) => {
    if (nome !== NOME) return desenha(nome, tela, estado);
    g = tela;
    return cena(estado);
  };
})();
