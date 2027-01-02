// Condutividade de soluções a 25 °C. Não toca na tela.
// Dentro daqui: κ em S/cm, c em mol/L, Λ em S cm² mol⁻¹, constante da célula em cm⁻¹.
const Calculo = (() => {
  // Debye-Hückel-Onsager para eletrólito 1:1 em água a 25 °C: Λ = Λ° − (A + B Λ°)√c.
  const ONSAGER = { A: 60.65, B: .2300 };
  const DEBYE = .5091;
  const KAPPA = { "S/cm": 1, "mS/cm": 1e-3, "µS/cm": 1e-6, "S/m": 1e-2, "mS/m": 1e-5 };
  const media = lista => lista.reduce((s, v) => s + v, 0) / lista.length;

  const molar = (kappa, c) => 1000 * kappa / c;
  const daMolar = (lambda, c) => lambda * c / 1000;
  // A leitura, na unidade escolhida, vira κ. "ohm" e as unidades de condutância precisam da constante da célula.
  function paraKappa(valor, unidade, celula) {
    if (KAPPA[unidade]) return valor * KAPPA[unidade];
    if (unidade === "ohm") return celula / valor;
    return celula * valor * { S: 1, mS: 1e-3, "µS": 1e-6 }[unidade];
  }

  // Reta por mínimos quadrados, com os erros dos dois coeficientes.
  function reta(pontos) {
    const n = pontos.length;
    const [xm, ym] = [media(pontos.map(p => p[0])), media(pontos.map(p => p[1]))];
    const Sxx = pontos.reduce((s, [x]) => s + (x - xm) ** 2, 0);
    if (n < 2 || !(Sxx > 0)) return null;
    const a = pontos.reduce((s, [x, y]) => s + (x - xm) * (y - ym), 0) / Sxx;
    const b = ym - a * xm;
    const gl = n - 2;
    const sy = gl > 0 ? Math.sqrt(pontos.reduce((s, [x, y]) => s + (y - a * x - b) ** 2, 0) / gl) : NaN;
    return { a, b, n, gl, sy, sa: sy / Math.sqrt(Sxx), sb: sy * Math.sqrt(1 / n + xm ** 2 / Sxx), t: gl > 0 ? Estatistica.tDe(.95, gl) : NaN };
  }
  // Λ = Λ° − K√c com os pontos até cMax. pontos: [[c, Λ]].
  function kohlrausch(pontos, cMax = Infinity) {
    const usados = pontos.filter(([c]) => c <= cMax * (1 + 1e-9));
    const r = reta(usados.map(([c, L]) => [Math.sqrt(c), L]));
    return r && { ...r, L0: r.b, K: -r.a, usados };
  }
  const inclinacao = L0 => ONSAGER.A + ONSAGER.B * L0;
  const onsager = (L0, c) => L0 - inclinacao(L0) * Math.sqrt(c);

  // Sal formado por um cátion e um ânion: [símbolo, carga, λ°].
  function sal(cation, anion) {
    const mdc = (a, b) => b ? mdc(b, a % b) : a;
    const [p, m] = [cation[1], -anion[1]];
    const d = mdc(p, m);
    const [a, b] = [m / d, p / d];
    const [parteC, parteA] = [a * cation[2], b * anion[2]];
    return { a, b, L0: parteC + parteA, parteC, parteA, tC: parteC / (parteC + parteA), equivalentes: a * p, simples: p === 1 && m === 1 };
  }

  /* Um ponto de ácido fraco HA ⇌ H⁺ + A⁻. Sem correção: α = Λ/Λ°.
     Com correção: α = Λ/Λe, onde Λe é a dos íons livres na concentração deles (Onsager), e Ka usa atividades. */
  function pontoKa(c, L, L0, corrigir) {
    let alfa = L / L0;
    if (corrigir) for (let i = 0; i < 100; i++) {
      const novo = L / onsager(L0, alfa * c);
      const parou = Math.abs(novo - alfa) < 1e-13;
      alfa = novo;
      if (parou || !(alfa > 0) || alfa > 1.5) break;
    }
    if (!(alfa > 0) || alfa >= 1) return { c, L, alfa, Ka: NaN, h: NaN, gama: NaN };
    const h = alfa * c;
    const gama = corrigir ? 10 ** (-DEBYE * Math.sqrt(h) / (1 + Math.sqrt(h))) : 1;
    return { c, L, alfa, h, gama, Le: corrigir ? onsager(L0, h) : L0, Ka: c * alfa * alfa / (1 - alfa) * gama * gama };
  }
  function acido(pontos, L0, corrigir) {
    const linhas = pontos.map(([c, L]) => pontoKa(c, L, L0, corrigir));
    const bons = linhas.filter(p => Number.isFinite(p.Ka));
    if (!bons.length) return { linhas, bons };
    const Ka = media(bons.map(p => p.Ka));
    const s = bons.length > 1 ? Estatistica.desvio(bons.map(p => p.Ka)) : NaN;
    // Lei de diluição de Ostwald: 1/Λ = 1/Λ° + cΛ/(Ka Λ°²). Aqui a reta acha os dois sozinha.
    const o = reta(pontos.map(([c, L]) => [c * L / 1000, 1 / L]));
    const ostwald = o && o.a > 0 && o.b > 0 ? { ...o, L0: 1 / o.b, Ka: 1000 * o.b ** 2 / o.a } : null;
    return { linhas, bons, Ka, s, ostwald };
  }
  return { ONSAGER, DEBYE, KAPPA, molar, daMolar, paraKappa, reta, kohlrausch, inclinacao, onsager, sal, pontoKa, acido };
})();
