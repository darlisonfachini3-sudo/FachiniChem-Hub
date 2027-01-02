// Distribuição t de Student e normal, sem tabela: valem para qualquer grau de liberdade.
const Estatistica = (() => {
  const COEF = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lnGama(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGama(1 - x);
    const y = x - 1;
    const soma = COEF.reduce((total, c, i) => total + c / (y + i + 1), 0.99999999999980993);
    const t = y + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(soma);
  }
  // Beta incompleta regularizada, por fração contínua (método de Lentz).
  function beta(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - beta(b, a, 1 - x);
    const minimo = 1e-300;
    const frente = Math.exp(lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log1p(-x)) / a;
    let c = 1;
    let d = 1 / (1 - (a + b) * x / (a + 1) || minimo);
    let h = d;
    for (let m = 1; m < 500; m++) {
      for (const k of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) {
        d = 1 / (1 + k * d || minimo);
        c = 1 + k / c || minimo;
        h *= c * d;
      }
      if (Math.abs(c * d - 1) < 1e-15) break;
    }
    return frente * h;
  }
  // Probabilidade de |t| passar deste valor.
  const caudas = (t, gl) => beta(gl / 2, 0.5, gl / (gl + t * t));
  // t para um intervalo bilateral: tDe(0,95, 4) = 2,776.
  function tDe(confianca, gl) {
    if (!(gl > 0)) return NaN;
    let [menor, maior] = [0, 1];
    while (caudas(maior, gl) > 1 - confianca) maior *= 2;
    for (let i = 0; i < 80; i++) {
      const meio = (menor + maior) / 2;
      if (caudas(meio, gl) > 1 - confianca) menor = meio;
      else maior = meio;
    }
    return (menor + maior) / 2;
  }
  const media = lista => lista.reduce((s, v) => s + v, 0) / lista.length;
  const desvio = lista => { const m = media(lista); return Math.sqrt(lista.reduce((s, v) => s + (v - m) ** 2, 0) / (lista.length - 1)); };
  return { tDe, caudas, media, desvio, beta, lnGama };
})();
