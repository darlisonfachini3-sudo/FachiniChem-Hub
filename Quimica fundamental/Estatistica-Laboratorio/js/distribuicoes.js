// Distribuições F, normal, de Dixon (Q) e da amplitude de Student (Tukey), calculadas por integração, sem tabela.
// Completa a t de Student de estatistica.js. Não toca na tela.
const Distribuicoes = (() => {
  const { beta, lnGama, caudas } = Estatistica;
  const RAIZ2PI = Math.sqrt(2 * Math.PI);
  const densidade = z => Math.exp(-z * z / 2) / RAIZ2PI;
  // Normal acumulada, pelo algoritmo de Hart na forma de West (2005).
  function normal(x) {
    const m = Math.abs(x);
    if (m > 37) return x > 0 ? 1 : 0;
    const e = Math.exp(-m * m / 2);
    let c;
    if (m < 7.07106781186547) {
      const cima = [3.52624965998911e-2, .700383064443688, 6.37396220353165, 33.912866078383, 112.079291497871, 221.213596169931, 220.206867912376];
      const baixo = [8.83883476483184e-2, 1.75566716318264, 16.064177579207, 86.7807322029461, 296.564248779674, 637.333633378831, 793.826512519948, 440.413735824752];
      c = e * cima.reduce((s, k) => s * m + k, 0) / baixo.reduce((s, k) => s * m + k, 0);
    } else c = e / (m + 1 / (m + 2 / (m + 3 / (m + 4 / (m + .65))))) / RAIZ2PI;
    return x > 0 ? 1 - c : c;
  }
  // Integral de Simpson com n intervalos (n par).
  function integra(f, de, ate, n) {
    const h = (ate - de) / n;
    let total = f(de) + f(ate);
    for (let i = 1; i < n; i++) total += f(de + i * h) * (i % 2 ? 4 : 2);
    return total * h / 3;
  }
  // Acha x em que uma função decrescente vale o alvo.
  function inverte(f, alvo, maior = 1, voltas = 60) {
    let menor = 0;
    while (f(maior) > alvo && maior < 1e12) { menor = maior; maior *= 2; }
    for (let i = 0; i < voltas && maior - menor > 1e-10 * maior; i++) {
      const meio = (menor + maior) / 2;
      if (f(meio) > alvo) menor = meio;
      else maior = meio;
    }
    return (menor + maior) / 2;
  }

  // F: probabilidade de passar de f, valor crítico e densidade (para o desenho).
  const caudaF = (f, a, b) => f <= 0 ? 1 : beta(b / 2, a / 2, b / (b + a * f));
  const fDe = (alfa, a, b) => inverte(f => caudaF(f, a, b), alfa);
  const densidadeF = (f, a, b) => f <= 0 ? (a === 2 ? 1 : a < 2 ? NaN : 0) : Math.exp(lnGama((a + b) / 2) - lnGama(a / 2) - lnGama(b / 2) + a / 2 * Math.log(a / b) + (a / 2 - 1) * Math.log(f) - (a + b) / 2 * Math.log1p(a * f / b));
  const densidadeT = (t, gl) => Math.exp(lnGama((gl + 1) / 2) - lnGama(gl / 2) - .5 * Math.log(gl * Math.PI) - (gl + 1) / 2 * Math.log1p(t * t / gl));

  /* Q de Dixon (r10) com n medidas normais: probabilidade de a ponta de cima se afastar tanto.
     Integra a menor (a) e a maior (b = a + u); as outras n − 2 ficam entre a e b − q(b − a). */
  const caudaQ = (q, n) => q <= 0 ? 1 : q >= 1 ? 0 : n * (n - 1) * integra(a => {
    const base = normal(a);
    return densidade(a) * integra(u => densidade(a + u) * Math.max(0, normal(a + u * (1 - q)) - base) ** (n - 2), 0, 14, 140);
  }, -8, 8, 80);
  // Dos dois lados, dobra: o suspeito podia estar em qualquer ponta.
  const pQ = (q, n) => Math.min(1, 2 * caudaQ(q, n));
  const qDe = (alfa, n) => inverte(q => pQ(q, n), alfa, 1, 30);

  // Grubbs: exato a partir da t. Dos dois lados.
  const gDe = (alfa, n) => { const t = Estatistica.tDe(1 - alfa / n, n - 2); return (n - 1) / Math.sqrt(n) * Math.sqrt(t * t / (n - 2 + t * t)); };
  function pG(G, n) {
    const resto = (n - 1) ** 2 - n * G * G;
    return resto <= 0 ? 0 : Math.min(1, n * caudas(Math.sqrt(n * (n - 2) * G * G / resto), n - 2));
  }

  // Amplitude de Student: k médias e gl graus de liberdade.
  function caudaTukey(q, k, gl) {
    if (q <= 0) return 1;
    const faixa = w => k * integra(z => densidade(z) * Math.max(0, normal(z) - normal(z - w)) ** (k - 1), -8, 8, 80);
    const largura = 8 / Math.sqrt(2 * gl);
    const ln = Math.log(2) + gl / 2 * Math.log(gl / 2) - lnGama(gl / 2);
    const f = s => s <= 0 ? 0 : Math.exp(ln + (gl - 1) * Math.log(s) - gl * s * s / 2) * (1 - faixa(q * s));
    return Math.min(1, Math.max(0, integra(f, Math.max(0, 1 - largura), 1 + largura, gl < 6 ? 400 : 90)));
  }
  const tukeyDe = (alfa, k, gl) => inverte(q => caudaTukey(q, k, gl), alfa, 4, 24);

  return { normal, caudaF, fDe, densidadeF, densidadeT, caudaQ, pQ, qDe, gDe, pG, caudaTukey, tukeyDe };
})();
