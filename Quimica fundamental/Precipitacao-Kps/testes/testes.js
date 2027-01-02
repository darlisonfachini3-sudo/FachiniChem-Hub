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

const indice = formula => Dados.solidos.findIndex(linha => linha[0] === formula);
const sal = formula => Calculo.daLista(indice(formula));
const so = (formula, dados = {}) => Calculo.solubilidade(sal(formula), { completa: false, ativ: false, ...dados });
const tudo = (formula, pH, dados = {}) => Calculo.solubilidade(sal(formula), { completa: true, ativ: true, pH, inerte: 0, ...dados });

teste("todo sólido da lista é neutro e tem fonte", () => {
  for (const [f, , metal, m, anion, x, log, massa, fonte] of Dados.solidos) {
    if (m * Dados.metais[metal][1] + x * Dados.anions[anion][1] !== 0) throw new Error(f);
    if (!Number.isFinite(log) || !(massa > 0) || !["M", "H"].includes(fonte)) throw new Error(f);
  }
});
teste("AgCl: s é a raiz do Kps", () => perto(so("AgCl").s, Math.sqrt(10 ** sal("AgCl").log)));
teste("CaF2: 4s³ = Kps", () => perto(4 * so("CaF2").s ** 3, 10 ** sal("CaF2").log));
teste("sólido digitado 3+ com 2−: 108 s⁵ = Kps", () => {
  const s = Calculo.solubilidade(Calculo.proprio({ log: -30, zM: 3, zX: -2, massa: 0 }), { completa: false, ativ: false }).s;
  perto(108 * s ** 5, 1e-30);
});
teste("íon comum: (0,1 + s)s = Kps", () => { const s = so("AgCl", { b: 0.1 }).s; perto((0.1 + s) * s, 10 ** sal("AgCl").log); });
teste("Fe(OH)3 em água pura fica em pH 7", () => perto(so(Dados.solidos.find(l => l[2] === "Fe3" && l[4] === "OH")[0]).pH, 7, 1e-3));
// PHREEQC com o mesmo banco (minteq.v4): as duas contas têm que concordar.
for (const [f, pH, dados, valor, folga] of [
  ["CaF2", 3, {}, 3.95e-4, .03], ["PbSO4", 5, {}, 1.502e-4, .03], ["BaCrO4", 4, {}, 2.906e-4, .03], ["Ag3PO4", 6, {}, 1.508e-3, .03], ["AgCl", 7, { b: .01 }, 7.09e-7, .03]
]) teste(`${f} em pH ${pH}, contra o PHREEQC`, () => perto(tudo(f, pH, dados).s, valor, folga));
teste("mistura: o que precipita fecha o balanço e Q volta ao Kps", () => {
  const r = Calculo.mistura(sal("AgCl"), { completa: false, ativ: false, a: 1e-3, b: 5e-4 });
  igual(r.forma, true);
  perto(r.Mfim * r.Xfim, 10 ** sal("AgCl").log, 1e-6);
  perto(r.Mfim + r.formado, 1e-3);
});
teste("mistura: Q igual ao Kps não precipita", () => {
  const c = Math.sqrt(10 ** sal("AgCl").log);
  igual(Calculo.mistura(sal("AgCl"), { completa: false, ativ: false, a: c, b: c }).forma, false);
});
teste("mistura abaixo do Kps não precipita", () => igual(Calculo.mistura(sal("CaF2"), { completa: false, ativ: false, a: 1e-4, b: 1e-4 }).forma, false));
teste("seletiva: I⁻ antes de Cl⁻ com Ag⁺", () => {
  const { lista } = Calculo.seletiva({ tipo: "metal", codigo: "Ag" }, [{ codigo: "Cl", c: .01 }, { codigo: "I", c: .01 }], 0);
  igual(lista.map(i => i.codigo), ["I", "Cl"]);
  perto(lista[0].restaNoSeguinte, 10 ** (sal("AgI").log - sal("AgCl").log) * .01, 1e-6);
  igual(lista[0].separa, true);
});
teste("seletiva com estequiometrias diferentes: Cl⁻ e CrO₄²⁻", () => {
  const { lista } = Calculo.seletiva({ tipo: "metal", codigo: "Ag" }, [{ codigo: "CrO4", c: .005 }, { codigo: "Cl", c: .05 }], 0);
  igual(lista[0].codigo, "Cl");
  perto(10 ** lista[1].comeca, Math.sqrt(10 ** lista[1].logK / .005));
});
teste("os 150 sólidos dão resposta finita em pH 0, 7 e 14", () => {
  Dados.solidos.forEach((linha, i) => {
    for (const pH of [0, 7, 14]) for (const ativ of [false, true]) {
      const r = Calculo.solubilidade(Calculo.daLista(i), { completa: true, ativ, pH, inerte: 0 });
      if (!Number.isFinite(r.s) || !Number.isFinite(r.I)) throw new Error(`${linha[0]} em pH ${pH}`);
    }
  });
});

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
