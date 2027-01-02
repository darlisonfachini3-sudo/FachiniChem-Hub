const testes = [];
const teste = (nome, funcao) => testes.push({ nome, funcao });
function igual(valor, esperado) {
  const [v, e] = [JSON.stringify(valor), JSON.stringify(esperado)];
  if (v !== e) throw new Error(`esperado ${e}, veio ${v}`);
}
// Tolerância relativa: 1e-3 é 0,1 %.
function perto(valor, esperado, relativa = 1e-6) {
  if (!(Math.abs(valor - esperado) <= relativa * Math.abs(esperado) + 1e-300)) throw new Error(`esperado ${esperado}, veio ${valor}`);
}

// Curva de Harvey, Analytical Chemistry 2.1, seção 9.3: 50,0 mL de Cd²⁺ 5,00 × 10⁻³ mol/L com EDTA 0,0100 mol/L, pH 10, NH₃ 0,0100 mol/L.
const HARVEY = { logKc: Math.log10(2.9e16 * .367 * .0881), logAlfaM: Math.log10(.0881) };
const TITULACAO = { cm: 5e-3, vm: 50, cy: .01 };
teste("curva do cádmio contra o livro", () => {
  for (const [v, pCd] of [[0, 3.36], [5, 3.49], [20, 4.20], [23, 4.62], [25, 9.78], [27, 14.95], [30, 15.33]]) {
    const valor = Calculo.pM(HARVEY, TITULACAO, v);
    if (Math.abs(valor - pCd) > .025) throw new Error(`${v} mL: esperado ${pCd}, veio ${valor}`);
  }
});
teste("no dobro do volume de equivalência, pM = log(Kf αY)", () => perto(Calculo.pM(HARVEY, TITULACAO, 50), Math.log10(2.9e16 * .367), 1e-9));
teste("αY⁴⁻ igual ao livro em I = 0,1", () => {
  for (const [pH, alfa] of [[10, .367], [5, 3.73e-7]]) perto(10 ** Calculo.formasEDTA(pH, .1).logAlfa, alfa, .02);
});
teste("as frações somam 1", () => {
  for (const pH of [0, 5, 10, 14]) {
    perto(Calculo.formasEDTA(pH, .1).formas.reduce((s, f) => s + f.fracao, 0), 1);
    for (const m of Object.keys(Dados.metais)) perto(Calculo.formasMetal(m, pH, .1, .1).formas.reduce((s, f) => s + f.fracao, 0), 1);
  }
});
teste("metal solto fecha o equilíbrio e os balanços", () => {
  for (const [K, cm, cy] of [[1e16, .01, .01], [1e3, .01, .02], [1e20, .01, .009], [1e20, .001, .01]]) {
    const m = Calculo.metalSolto(K, cm, cy);
    const y = Calculo.metalSolto(K, cy, cm); // o mesmo problema, visto pelo EDTA
    perto((cm - m) / (m * y), K, 1e-9);
    perto(cm - m, cy - y, 1e-9);
  }
});
teste("cada metal tem constante condicional finita em todo pH", () => {
  for (const m of Object.keys(Dados.metais)) for (let pH = 0; pH <= 14; pH++) if (!Number.isFinite(Calculo.condicional(m, { pH, I: .1, nh3: .1 }).logKc)) throw new Error(m);
});
teste("log Kf em I = 0,1 perto dos valores do livro", () => {
  // Bancos diferentes, e Davies é grosseira para Y⁴⁻: aceita uma unidade de log. Cr³⁺ e os de carga 3 podem passar disso.
  for (const [m, log] of Object.entries(Dados.livro)) if (Dados.metais[m][1] < 3 && Math.abs(Calculo.formacao(m, 7, .1).logK - log) > 1) throw new Error(`${m}: ${Calculo.formacao(m, 7, .1).logK} e ${log}`);
});
teste("volume em que se chega a um pM", () => {
  const v = Calculo.volumeEm(HARVEY, TITULACAO, 9.78);
  perto(v, 25, 1e-3);
  igual(Calculo.volumeEm(HARVEY, TITULACAO, 1), null);
});
teste("Ca²⁺ precisa de pH mais alto que Zn²⁺, e Fe³⁺ de pH mais baixo", () => {
  const f = m => Calculo.faixaPH(m, { I: .1, minimo: 8 }).de;
  igual(f("Fe3") < f("Zn") && f("Zn") < f("Ca") && f("Ca") < f("Mg"), true);
});
teste("dureza de 1 mmol/L", () => perto(Calculo.dureza(1e-3), 100.086));

(() => {
  let falhas = 0;
  for (const { nome, funcao } of testes) {
    const item = document.createElement("li");
    try {
      funcao();
      item.textContent = `passou: ${nome}`;
    } catch (erro) {
      falhas += 1;
      item.textContent = `FALHOU: ${nome}: ${erro.message}`;
    }
    document.getElementById("lista").append(item);
  }
  document.getElementById("resumo").textContent = `${testes.length} testes, ${falhas} falhas`;
})();
