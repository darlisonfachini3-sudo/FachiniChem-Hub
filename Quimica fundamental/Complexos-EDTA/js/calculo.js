// Complexos de metal com EDTA em pH fixo. Concentrações em mol/L, 25 °C. Não toca na tela.
const Calculo = (() => {
  const A = 0.509; // Davies, água a 25 °C
  const davies = I => Math.sqrt(I) / (1 + Math.sqrt(I)) - 0.3 * I;
  const logGama = (z, I) => -A * z * z * davies(I);
  const p10 = x => 10 ** x;
  const logSoma = logs => { const maior = Math.max(...logs); return maior + Math.log10(logs.reduce((s, l) => s + p10(l - maior), 0)); };

  /* metal: código de Dados.metais ou { z, logK } digitado, com log K na força iônica da solução. */
  const cargaDe = metal => typeof metal === "string" ? Dados.metais[metal][1] : metal.z;

  // Formas do EDTA livre em um pH. Devolve [{ h, nome, z, fracao }], de Y⁴⁻ a H₅Y⁺, e log αY = log([Y⁴⁻]/[EDTA livre]).
  function formasEDTA(pH, I) {
    const lista = [{ h: 0, log: 0, nome: "Y" }, ...Dados.edta.filter(e => !e[0]).map(e => ({ h: e[4], log: e[5] + logGama(-4, I) - logGama(e[4] - 4, I) - e[4] * pH, nome: e[6] }))];
    const total = logSoma(lista.map(e => e.log));
    return { logAlfa: -total, formas: lista.map(e => ({ ...e, z: e.h - 4, fracao: p10(e.log - total) })) };
  }
  // NH₃ livre a partir do total do tampão.
  const amoniaLivre = (total, pH, I) => total / (1 + p10(Dados.pKaAmonio - pH - logGama(1, I)));

  // Formas do metal sem EDTA: livre, com OH⁻ e com NH₃.
  function formasMetal(metal, pH, I, nh3 = 0) {
    const z = cargaDe(metal);
    const lista = [{ log: 0, nome: typeof metal === "string" ? Dados.metais[metal][0] : "M", z, tipo: "livre" }];
    if (typeof metal === "string") {
      for (const [m, , , , h, log, nome] of Dados.hidroxo) if (m === metal) lista.push({ log: log + logGama(z, I) - logGama(z + h, I) - h * pH, nome, z: z + h, tipo: "OH" });
      if (nh3 > 0 && Dados.amonia[metal]) {
        let beta = 0;
        Dados.amonia[metal].forEach((k, i) => { beta += k; lista.push({ log: beta + (i + 1) * Math.log10(nh3), nome: `${Dados.metais[metal][0]}(NH3)${i ? i + 1 : ""}`.replace(/\(NH3\)$/, "NH3"), z, tipo: "NH3" }); });
      }
    }
    const total = logSoma(lista.map(e => e.log));
    return { logAlfa: -total, formas: lista.map(e => ({ ...e, fracao: p10(e.log - total) })) };
  }

  // log Kf em concentração, e o acréscimo das formas MHY e MOHY.
  function formacao(metal, pH, I) {
    if (typeof metal !== "string") return { logK: metal.logK, extra: 0, formas: [{ nome: "MY", z: metal.z - 4, fracao: 1 }] };
    const z = cargaDe(metal);
    const lista = Dados.edta.filter(e => e[0] === metal).map(([, , , , h, log, nome]) => ({ h, nome, z: z - 4 + h, log: log + logGama(z, I) + logGama(-4, I) - logGama(z - 4 + h, I) - h * pH }));
    const principal = lista.find(e => e.h === 0).log;
    const total = logSoma(lista.map(e => e.log));
    return { logK: principal, extra: total - principal, formas: lista.map(e => ({ ...e, fracao: p10(e.log - total) })) };
  }

  // Constante condicional: tudo o que é complexo sobre todo o metal e todo o EDTA fora do complexo.
  function condicional(metal, { pH, I, nh3 = 0 }) {
    const [Y, M, K] = [formasEDTA(pH, I), formasMetal(metal, pH, I, nh3), formacao(metal, pH, I)];
    return { logKc: K.logK + K.extra + Y.logAlfa + M.logAlfa, logK: K.logK, extra: K.extra, logAlfaY: Y.logAlfa, logAlfaM: M.logAlfa, Y, M, K };
  }

  // Metal fora do complexo para totais cm e cy. A forma escolhida da raiz não subtrai números quase iguais.
  function metalSolto(Kc, cm, cy) {
    const b = 1 + Kc * (cy - cm);
    const raiz = Math.sqrt(b * b + 4 * Kc * cm);
    return b > 0 ? 2 * cm / (b + raiz) : (raiz - b) / (2 * Kc);
  }
  // pM = −log do íon metálico livre, depois de v mL de EDTA.
  function pM({ logKc, logAlfaM }, { cm, vm, cy }, v) {
    return -Math.log10(metalSolto(p10(logKc), cm * vm / (vm + v), cy * v / (vm + v))) - logAlfaM;
  }
  const equivalencia = ({ cm, vm, cy }) => cm * vm / cy;
  // Volume em que a solução chega a um pM. O pM só cresce com o volume.
  function volumeEm(cond, dados, alvo) {
    const ve = equivalencia(dados);
    let [menor, maior] = [0, ve * 20];
    if (pM(cond, dados, 0) >= alvo || pM(cond, dados, maior) <= alvo) return null;
    for (let i = 0; i < 100; i++) { const meio = (menor + maior) / 2; if (pM(cond, dados, meio) < alvo) menor = meio; else maior = meio; }
    return (menor + maior) / 2;
  }

  // pH a partir do qual o hidróxido do metal precipita, com c de metal livre de complexos.
  function pHdoHidroxido(metal, c, I) {
    const solido = typeof metal === "string" && Dados.solidos[metal];
    if (!solido) return null;
    const [, log, n] = solido;
    return Dados.pKw + (log - Math.log10(c) - logGama(cargaDe(metal), I)) / n;
  }
  // O metal sem EDTA, neste pH e com esta NH₃, passa do Kps do hidróxido?
  function precipita(metal, cond, { cm, pH, I }) {
    const limite = pHdoHidroxido(metal, cm * p10(cond.logAlfaM), I);
    return limite !== null && pH > limite + 1e-9 ? Dados.solidos[metal][0] : null;
  }

  // Menor e maior pH em que log K′ chega ao mínimo pedido.
  function faixaPH(metal, { I, minimo, nh3 = 0 }) {
    const bons = [];
    for (let i = 0; i <= 1400; i++) if (condicional(metal, { pH: i / 100, I, nh3 }).logKc >= minimo) bons.push(i / 100);
    return bons.length ? { de: bons[0], ate: bons[bons.length - 1] } : null;
  }

  // mg/L de CaCO₃ para uma concentração de Ca²⁺ + Mg²⁺ em mol/L. M(CaCO₃) = 100,086 g/mol.
  const M_CACO3 = 100.086;
  const dureza = c => c * M_CACO3 * 1000;

  return { logGama, formasEDTA, formasMetal, formacao, condicional, amoniaLivre, metalSolto, pM, equivalencia, volumeEm, pHdoHidroxido, precipita, faixaPH, dureza, cargaDe };
})();
