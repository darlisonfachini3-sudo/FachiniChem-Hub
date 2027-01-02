// Testes de hipótese e intervalos para medidas de laboratório. Não toca na tela.
// Cada amostra é { n, media, s }, tirada das medidas ou digitada.
const Calculo = (() => {
  const { tDe, caudas } = Estatistica;
  const D = Distribuicoes;
  const soma = (lista, f = x => x) => lista.reduce((total, item, i) => total + f(item, i), 0);
  const resumo = valores => ({ n: valores.length, media: Estatistica.media(valores), s: Estatistica.desvio(valores), valores });
  const mediana = valores => { const v = [...valores].sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };

  function intervalo({ n, media, s }, confianca) {
    const gl = n - 1;
    const t = tDe(confianca, gl);
    const erro = s / Math.sqrt(n);
    return { gl, t, erro, ic: t * erro };
  }
  // Quantas medidas dão um intervalo de ± alvo, se o desvio padrão continuar igual.
  function quantas(s, alvo, confianca) {
    for (let n = 2; n <= 10000; n++) if (tDe(confianca, n - 1) * s / Math.sqrt(n) <= alvo) return n;
    return null;
  }

  /* p e valor crítico de um t. lado: "dois" (diferente), "maior" (a primeira é maior) ou "menor". */
  function decidir(t, gl, alfa, lado) {
    const duas = caudas(t, gl);
    const p = lado === "dois" ? duas : (lado === "maior") === (t > 0) ? duas / 2 : 1 - duas / 2;
    return { t, gl, p, critico: tDe(1 - (lado === "dois" ? alfa : 2 * alfa), gl), lado, rejeita: p < alfa };
  }
  // Uma média contra um valor de referência sem incerteza.
  function contraValor(a, valor, alfa, lado = "dois") {
    const erro = a.s / Math.sqrt(a.n);
    return { dif: a.media - valor, erro, ...decidir((a.media - valor) / erro, a.n - 1, alfa, lado) };
  }
  // F das variâncias, a maior em cima. Dos dois lados, cada cauda fica com α/2.
  function testeF(a, b, alfa) {
    const trocou = b.s > a.s;
    const [g, p] = trocou ? [b, a] : [a, b];
    const F = (g.s / p.s) ** 2;
    const [g1, g2] = [g.n - 1, p.n - 1];
    const valor = Math.min(1, 2 * D.caudaF(F, g1, g2));
    return { F, g1, g2, trocou, p: valor, critico: D.fDe(alfa / 2, g1, g2), rejeita: valor < alfa };
  }
  /* Duas médias independentes. modo: "juntas" (variância combinada), "welch" ou "f" (o teste F escolhe). */
  function duasMedias(a, b, alfa, lado, modo) {
    const f = a.s > 0 && b.s > 0 ? testeF(a, b, alfa) : null;
    const juntas = modo === "juntas" || (modo === "f" && f && !f.rejeita);
    const dif = a.media - b.media;
    let erro, gl, sp = null;
    if (juntas) {
      gl = a.n + b.n - 2;
      sp = Math.sqrt(((a.n - 1) * a.s ** 2 + (b.n - 1) * b.s ** 2) / gl);
      erro = sp * Math.sqrt(1 / a.n + 1 / b.n);
    } else {
      const [u, v] = [a.s ** 2 / a.n, b.s ** 2 / b.n];
      erro = Math.sqrt(u + v);
      gl = (u + v) ** 2 / (u ** 2 / (a.n - 1) + v ** 2 / (b.n - 1));
    }
    return { dif, erro, sp, juntas, f, ic: tDe(1 - alfa, gl) * erro, ...decidir(dif / erro, gl, alfa, lado) };
  }
  function pareado(a, b, alfa, lado) {
    const d = resumo(a.map((x, i) => x - b[i]));
    return { ...contraValor(d, 0, alfa, lado), d, ic: tDe(1 - alfa, d.n - 1) * d.s / Math.sqrt(d.n) };
  }

  // O suspeito é a ponta mais afastada da vizinha (Q) e a mais afastada da média (G). Nem sempre é a mesma.
  function suspeito(valores, alfa) {
    const v = [...valores].sort((a, b) => a - b);
    const n = v.length;
    const faixa = v[n - 1] - v[0];
    const r = resumo(v);
    const alto = v[n - 1] - v[n - 2] >= v[1] - v[0];
    const [valorQ, vizinho] = alto ? [v[n - 1], v[n - 2]] : [v[0], v[1]];
    const Q = Math.abs(valorQ - vizinho) / faixa;
    const valorG = v[n - 1] - r.media >= r.media - v[0] ? v[n - 1] : v[0];
    const G = Math.abs(valorG - r.media) / r.s;
    const pQ = n <= 30 ? D.pQ(Q, n) : NaN;
    const pG = D.pG(G, n);
    const sem = valores.slice();
    sem.splice(sem.indexOf(valorG), 1);
    return { n, r, faixa, q: { valor: valorQ, vizinho, Q, p: pQ, critico: n <= 30 ? D.qDe(alfa, n) : NaN, rejeita: pQ < alfa }, g: { valor: valorG, G, p: pG, critico: D.gDe(alfa, n), rejeita: pG < alfa }, sem: resumo(sem) };
  }

  // ANOVA de um fator. grupos: [{ nome, valores }].
  function anova(grupos, alfa) {
    const g = grupos.map(grupo => ({ nome: grupo.nome, ...resumo(grupo.valores) }));
    const N = soma(g, x => x.n);
    const geral = soma(g, x => x.n * x.media) / N;
    const entre = soma(g, x => x.n * (x.media - geral) ** 2);
    const dentro = soma(g, x => soma(x.valores, v => (v - x.media) ** 2));
    const [g1, g2] = [g.length - 1, N - g.length];
    const [qe, qd] = [entre / g1, dentro / g2];
    const F = qe / qd;
    const p = D.caudaF(F, g1, g2);
    return { g, N, geral, entre, dentro, total: entre + dentro, g1, g2, qe, qd, F, p, critico: D.fDe(alfa, g1, g2), rejeita: p < alfa, s: Math.sqrt(qd), sEntre: qe > qd ? Math.sqrt((qe - qd) / ((N - soma(g, x => x.n ** 2) / N) / g1)) : 0 };
  }
  // Tukey-Kramer: compara todos os pares sem aumentar o risco total de falso alarme.
  function tukey(a, alfa) {
    const k = a.g.length;
    const critico = D.tukeyDe(alfa, k, a.g2);
    const pares = [];
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const erro = Math.sqrt(a.qd / 2 * (1 / a.g[i].n + 1 / a.g[j].n));
      const dif = a.g[i].media - a.g[j].media;
      const q = Math.abs(dif) / erro;
      const p = D.caudaTukey(q, k, a.g2);
      pares.push({ a: a.g[i].nome, b: a.g[j].nome, dif, q, p, ic: critico * erro, rejeita: q > critico });
    }
    return { critico, pares };
  }
  // Brown-Forsythe: ANOVA das distâncias até a mediana de cada grupo. Avisa quando as dispersões são diferentes.
  function dispersoes(grupos, alfa) {
    const longe = grupos.map(({ nome, valores }) => { const m = mediana(valores); return { nome, valores: valores.map(v => Math.abs(v - m)) }; });
    const r = anova(longe, alfa);
    return Number.isFinite(r.F) ? { F: r.F, p: r.p, rejeita: r.rejeita } : null;
  }
  return { resumo, intervalo, quantas, contraValor, testeF, duasMedias, pareado, suspeito, anova, tukey, dispersoes };
})();
