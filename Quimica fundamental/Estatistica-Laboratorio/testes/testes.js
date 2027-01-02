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

// Referências: SciPy (mais de seis algarismos), Harvey, Analytical Chemistry 2.1 (seções 4.6 e 14.3), NIST StRD e Rorabacher, 1991.
const D = Distribuicoes;
const r = Calculo.resumo;
const MOEDAS = [3.067, 3.049, 3.039, 2.514, 3.048, 3.079, 3.094, 3.109, 3.102];
const ANALISTAS = [[94.09, 94.64, 95.08, 94.54, 95.38, 93.62], [99.55, 98.24, 101.1, 100.4, 100.1], [95.14, 94.62, 95.28, 94.59, 94.24], [93.88, 94.23, 96.05, 93.89, 94.95, 95.49]].map((valores, i) => ({ nome: "ABCD"[i], valores }));
teste("distribuições contra o SciPy", () => {
  perto(D.normal(-3.7), 0.00010779973347738823, 1e-9);
  perto(D.normal(-0.4), 0.3445782583896758, 1e-9);
  perto(D.normal(1.3), 0.9031995154143897, 1e-9);
  perto(D.normal(8), 0.9999999999999993, 1e-9);
  perto(D.caudaF(3.3, 3, 18), 0.04409228049740889, 1e-8);
  perto(D.caudaF(0.4, 7, 2), 0.8483966566965805, 1e-8);
  perto(D.caudaF(55, 3, 18), 2.8992703491732534e-09, 1e-8);
  perto(D.caudaF(1.2, 1, 4), 0.3348522841942533, 1e-8);
  perto(D.fDe(0.05, 3, 18), 3.1599075898007243, 1e-7);
  perto(D.fDe(0.025, 6, 4), 9.197311079366209, 1e-7);
  perto(D.fDe(0.01, 1, 1), 4052.1806954768217, 1e-7);
  perto(D.densidadeF(1.7, 5, 9), 0.22593077315201965, 1e-9); perto(D.densidadeT(1.7, 9), 0.09642154187274367, 1e-9);
});
teste("amplitude de Student (Tukey) contra o SciPy", () => {
  perto(D.caudaTukey(3.5, 3, 10), 0.07710331083841038, 1e-4);
  perto(D.caudaTukey(5.2, 4, 18), 0.00852121684889029, 1e-4);
  perto(D.caudaTukey(2.1, 6, 4), 0.6908195204488313, 1e-4);
  perto(D.caudaTukey(8, 3, 2), 0.053991000276919054, 1e-4);
  perto(D.caudaTukey(3, 10, 60), 0.5204184842745483, 1e-4);
  perto(D.caudaTukey(12, 4, 18), 5.884994547233902e-07, 1e-4);
  perto(D.tukeyDe(0.05, 4, 18), 3.996977724446693, 1e-4);
  perto(D.tukeyDe(0.01, 3, 6), 6.330507598274183, 1e-4);
});
teste("ANOVA, Tukey e Brown-Forsythe contra o SciPy", () => {
  const a = Calculo.anova(ANALISTAS, .05);
  perto(a.F, 54.663774220702294, 1e-8); perto(a.p, 3.046319190112826e-09, 1e-6);
  const b = Calculo.dispersoes(ANALISTAS, .05);
  perto(b.F, 1.0686166904279875, 1e-8); perto(b.p, 0.3871318115257116, 1e-8);
  const AC = Calculo.tukey(a, .05).pares[1];
  perto(AC.p, 0.9693980445368239, 1e-4); perto(AC.dif + AC.ic, 1.148513152034272, 1e-4);
});
teste("média contra valor certificado (Harvey 4.6.1)", () => {
  const t = Calculo.contraValor(r([98.71, 98.59, 98.62, 98.44, 98.58]), 98.76, .05);
  perto(t.t, -3.95, 2e-3); perto(t.critico, 2.776445, 1e-6); igual(t.rejeita, true);
});
teste("F de duas séries de moedas (Harvey 4.6.3)", () => {
  const f = Calculo.testeF({ n: 7, s: .051 }, { n: 5, s: .037 }, .05);
  perto(f.F, 1.90, 2e-3); perto(f.critico, 9.197, 1e-4); igual(f.rejeita, false);
});
teste("t com variâncias diferentes (Harvey 4.6.5)", () => {
  const t = Calculo.duasMedias(r([86.82, 87.04, 86.93, 87.01, 86.20, 87.00]), r([81.01, 86.15, 81.73, 83.19, 80.27, 83.93]), .05, "dois", "f");
  igual(t.juntas, false); perto(t.t, 4.62, 2e-3); perto(t.gl, 5.3, .02); igual(t.rejeita, true);
});
teste("t pareado (Harvey 4.6.6)", () => {
  const t = Calculo.pareado([129.5, 89.6, 76.6, 52.2, 110.8, 50.4, 72.4, 141.4, 75, 34.1, 60.3], [132.3, 91, 73.6, 58.2, 104.2, 49.9, 82.1, 154.1, 73.4, 38.1, 60.1], .05, "dois");
  perto(Math.abs(t.d.media), 2.25, 3e-3); perto(t.d.s, 5.63, 2e-3); perto(Math.abs(t.t), 1.33, 6e-3); igual(t.rejeita, false);
});
teste("Q e Grubbs da moeda de 2,514 g (Harvey 4.6.7)", () => {
  const s = Calculo.suspeito(MOEDAS, .05);
  igual([s.q.valor, s.g.valor], [2.514, 2.514]); perto(s.q.Q, .882, 1e-3); perto(s.q.critico, .493, 2e-3); perto(s.g.G, 2.64, 3e-3); perto(s.g.critico, 2.215, 1e-3);
});
// A tabela publicada difere desta conta em até 0,006 (n = 4, 99%: 0,926 contra 0,9207). A simulação de 15 milhões de amostras confirma a conta.
teste("Q crítico contra a tabela de Rorabacher", () => {
  for (const [alfa, lista] of [[.1, [.941, .765, .642, .560, .507, .468, .437, .412]], [.05, [.970, .829, .710, .625, .568, .526, .493, .466]], [.01, [.994, .926, .821, .740, .680, .634, .598, .568]]])
    lista.forEach((q, i) => { const c = D.qDe(alfa, i + 3); if (Math.abs(c - q) > .006) throw new Error(`n = ${i + 3}, α = ${alfa}: ${c} em vez de ${q}`); });
});
teste("ANOVA do NIST, resistividade do silício (SiRstv)", () => {
  const a = Calculo.anova([[196.3052, 196.1240, 196.1890, 196.2569, 196.3403], [196.3042, 196.3825, 196.1669, 196.3257, 196.0422], [196.1303, 196.2005, 196.2889, 196.0343, 196.1811], [196.2795, 196.1748, 196.1494, 196.1485, 195.9885], [196.2119, 196.1051, 196.1850, 196.0052, 196.2090]].map(valores => ({ nome: "", valores })), .05);
  perto(a.F, 1.18046237440255, 1e-8); perto(a.entre, 5.11462616e-2, 1e-8); perto(a.dentro, .216636560, 1e-8); perto(a.s, .104076068334656, 1e-8);
});
teste("ANOVA de quatro analistas (Harvey 14.3.3)", () => {
  const a = Calculo.anova(ANALISTAS, .05);
  perto(a.entre, 104.27, 5e-3); perto(a.dentro, 11.36, 1e-2); perto(a.critico, 3.16, 1e-3); igual(a.rejeita, true);
  const par = Calculo.tukey(a, .05).pares.filter(p => p.rejeita).map(p => p.a + p.b);
  igual(par, ["AB", "BC", "BD"]);
});
teste("quantas medidas", () => {
  const n = Calculo.quantas(.1, .05, .95);
  igual(Estatistica.tDe(.95, n - 1) * .1 / Math.sqrt(n) <= .05 && Estatistica.tDe(.95, n - 2) * .1 / Math.sqrt(n - 1) > .05, true);
});
teste("unilateral: p e lado", () => {
  const a = { n: 5, media: 10.2, s: .1 };
  const alto = Calculo.contraValor(a, 10, .05, "maior");
  const baixo = Calculo.contraValor(a, 10, .05, "menor");
  perto(alto.p + baixo.p, 1); igual([alto.rejeita, baixo.rejeita], [true, false]); perto(alto.critico, 2.131847, 1e-6);
});
teste("leitura de grupos: linhas, colunas, nomes e tamanhos diferentes", () => {
  igual(Leitura.lerGrupos("A: 1,5 2\nB: 3 4 5", "linha").grupos, [{ nome: "A", valores: [1.5, 2] }, { nome: "B", valores: [3, 4, 5] }]);
  igual(Leitura.lerGrupos("X\tY\n1\t2\n3\t\n", "coluna").grupos, [{ nome: "X", valores: [1, 3] }, { nome: "Y", valores: [2] }]);
  igual(Leitura.lerGrupos("1 2\n3 4", "coluna").grupos.map(g => g.valores), [[1, 3], [2, 4]]);
  igual(Leitura.lerGrupos("A: 1 dois", "linha").erro.includes("dois"), true);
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
