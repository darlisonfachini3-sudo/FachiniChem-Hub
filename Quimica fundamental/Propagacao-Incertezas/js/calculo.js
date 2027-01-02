// Propagação de incertezas pelo método do GUM e por Monte Carlo. Não toca na tela.
const Calculo = (() => {
  const { tDe, media, desvio } = Estatistica;
  // Como a incerteza digitada vira incerteza padrão.
  const TIPOS = {
    padrao: { nome: "desvio padrão", fator: 1 },
    ret: { nome: "±a, retangular", fator: 1 / Math.sqrt(3) },
    tri: { nome: "±a, triangular", fator: 1 / Math.sqrt(6) },
    k2: { nome: "expandida, k = 2", fator: 1 / 2 },
    pct: { nome: "desvio padrão, em %", fator: 1 / 100 }
  };

  /* Uma medida: { leituras: [..], inc, tipo, gl }. Com duas ou mais leituras, o valor é a média e s/√n entra na incerteza,
     somada em quadratura à incerteza digitada. gl vazio é infinito. */
  function medida({ leituras, inc, tipo, gl = Infinity }) {
    const valor = media(leituras);
    const ub = tipo === "pct" ? Math.abs(valor) * inc / 100 : inc * TIPOS[tipo].fator;
    const n = leituras.length;
    const ua = n > 1 ? desvio(leituras) / Math.sqrt(n) : 0;
    const u = Math.hypot(ua, ub);
    const soma = (ua ? ua ** 4 / (n - 1) : 0) + (ub && Number.isFinite(gl) ? ub ** 4 / gl : 0);
    return { valor, u, ua, ub, n, tipo, gl: soma ? u ** 4 / soma : Infinity };
  }

  /* no: a fórmula lida. medidas: { nome: medida }. correlacoes: [[nome, nome, r]].
     confianca: 0,95 ou 0,99 para usar t, ou null para k = 2. Lança um texto quando a conta não existe nestes valores. */
  function propagar(no, medidas, correlacoes = [], confianca = null) {
    const nomes = Object.keys(medidas);
    const valores = Object.fromEntries(nomes.map(n => [n, medidas[n].valor]));
    const y = Expressao.avaliar(no, valores);
    if (!Number.isFinite(y)) throw "Com estes valores, a fórmula não tem resultado: há divisão por zero, ou raiz ou log de um número que não pode.";
    const partes = nomes.map(nome => {
      const derivada = Expressao.derivar(no, nome);
      const c = Expressao.avaliar(derivada, valores);
      if (!Number.isFinite(c)) throw `A derivada em relação a ${Expressao.nomeTexto(nome)} não existe nestes valores.`;
      return { nome, derivada, c, u: medidas[nome].u, gl: medidas[nome].gl, parcela: c * medidas[nome].u };
    });
    const parcela = nome => partes.find(p => p.nome === nome).parcela;
    const cruzado = correlacoes.reduce((s, [a, b, r]) => s + 2 * r * parcela(a) * parcela(b), 0);
    const quadrados = partes.reduce((s, p) => s + p.parcela ** 2, 0);
    const variancia = quadrados + cruzado;
    const u = Math.sqrt(Math.max(0, variancia < 1e-14 * quadrados ? 0 : variancia));
    partes.forEach(p => { p.fracao = u ? p.parcela ** 2 / u ** 2 : 0; });
    const soma = partes.reduce((s, p) => s + (Number.isFinite(p.gl) ? p.parcela ** 4 / p.gl : 0), 0);
    const gl = soma && u ? u ** 4 / soma : Infinity; // Welch e Satterthwaite
    // O GUM arredonda os graus de liberdade para baixo.
    const k = confianca === null ? 2 : tDe(confianca, Math.min(1e7, Math.max(1, Math.floor(gl + 1e-9))));
    return { y, u, partes, cruzado: u ? cruzado / u ** 2 : 0, gl, k, U: k * u };
  }

  // Sorteio que se repete igual para a mesma semente, para o resultado não dançar na tela.
  function sorteio(semente) {
    let a = semente >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  // Raiz da matriz de correlação (Cholesky). null quando as correlações não podem existir juntas.
  function raizDe(nomes, correlacoes) {
    const n = nomes.length;
    const R = nomes.map((_, i) => nomes.map((__, j) => i === j ? 1 : 0));
    for (const [a, b, r] of correlacoes) { const [i, j] = [nomes.indexOf(a), nomes.indexOf(b)]; R[i][j] = R[j][i] = r; }
    const L = R.map(linha => linha.map(() => 0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = R[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      if (i === j) { if (s < -1e-9) return null; L[i][i] = Math.sqrt(Math.max(0, s)); }
      else if (L[j][j] > 1e-7) L[i][j] = s / L[j][j];
      else if (Math.abs(s) > 1e-7) return null;
    }
    return L;
  }

  /* Sorteia cada medida da sua distribuição e refaz a conta. Tolerância: retangular ou triangular. O resto: normal.
     Medidas correlacionadas são sorteadas como normais. */
  function monteCarlo(no, medidas, correlacoes = [], confianca = 0.95, vezes = 100000) {
    const nomes = Object.keys(medidas);
    const conta = Expressao.compilar(no, nomes);
    const acaso = sorteio(20270102);
    let guardado = null;
    const normal = () => {
      if (guardado !== null) { const g = guardado; guardado = null; return g; }
      const r = Math.sqrt(-2 * Math.log(1 - acaso()));
      const a = 2 * Math.PI * acaso();
      guardado = r * Math.sin(a);
      return r * Math.cos(a);
    };
    const ligadas = new Set(correlacoes.flatMap(([a, b]) => [a, b]));
    const L = correlacoes.length ? raizDe(nomes, correlacoes) : null;
    const lista = nomes.map(nome => medidas[nome]);
    const ub = lista.map(m => m.ub);
    const x = nomes.map(() => 0);
    const z = nomes.map(() => 0);
    const saida = new Float64Array(vezes);
    let boas = 0;
    for (let v = 0; v < vezes; v++) {
      if (L) for (let i = 0; i < z.length; i++) z[i] = normal();
      for (let i = 0; i < lista.length; i++) {
        const m = lista[i];
        if (ligadas.has(nomes[i])) { let s = 0; for (let k = 0; k <= i; k++) s += L[i][k] * z[k]; x[i] = m.valor + m.u * s; continue; }
        let d = m.ua ? m.ua * normal() : 0;
        if (ub[i]) d += m.tipo === "ret" ? ub[i] * Math.sqrt(3) * (2 * acaso() - 1) : m.tipo === "tri" ? ub[i] * Math.sqrt(6) * (acaso() + acaso() - 1) : ub[i] * normal();
        x[i] = m.valor + d;
      }
      const y = conta(x);
      if (Number.isFinite(y)) saida[boas++] = y;
    }
    const ys = saida.subarray(0, boas).sort();
    if (boas < 1000) return { boas, vezes };
    let soma = 0;
    for (const y of ys) soma += y;
    const m = soma / boas;
    let q = 0;
    for (const y of ys) q += (y - m) ** 2;
    const em = p => ys[Math.min(boas - 1, Math.max(0, Math.round(p * (boas - 1))))];
    return { media: m, u: Math.sqrt(q / (boas - 1)), de: em((1 - confianca) / 2), ate: em((1 + confianca) / 2), boas, vezes, ys, em };
  }
  // Histograma entre os percentis 0,1 e 99,9, com a altura em densidade.
  function histograma({ ys, em, boas }, faixas = 50) {
    const [a, b] = [em(0.001), em(0.999)];
    if (!(b > a)) return null;
    const passo = (b - a) / faixas;
    const conta = new Array(faixas).fill(0);
    for (const y of ys) { const i = Math.floor((y - a) / passo); if (i >= 0 && i < faixas) conta[i]++; }
    return { a, b, passo, alturas: conta.map(c => c / boas / passo) };
  }

  return { TIPOS, medida, propagar, monteCarlo, histograma, raizDe };
})();
