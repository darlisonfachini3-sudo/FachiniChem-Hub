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

// Exemplos de Harvey, Analytical Chemistry 2.1, seção 12.2.
const so = (t, w, dados) => Calculo.pico({ t, w }, { tm: 1, onde: "base", ...dados });
teste("resolução do livro: 1,48", () => perto(Calculo.cromatograma([{ t: 8.36, w: .96 }, { t: 9.54, w: .64 }], { tm: 1, onde: "base" }).pares[0].Rs, 1.48, 5e-3));
teste("fatores de retenção 23,6 e 18,3, seletividade 1,29", () => {
  const { picos, pares } = Calculo.cromatograma([{ t: 7.63, w: .3 }, { t: 5.98, w: .3 }], { tm: .31, onde: "base" });
  perto(picos[1].k, 23.6, 2e-3); perto(picos[0].k, 18.3, 2e-3); perto(pares[0].alfa, 1.29, 3e-3);
});
teste("pratos e altura: 14 300 e 0,14 mm", () => { const p = so(8.68, .29, { L: 2000 }); perto(p.N, 14300, 3e-3); perto(p.H, .14, 5e-3); });
teste("pratos com cauda, Foley e Dorsey", () => {
  for (const [as, N] of [[1.5, 1520], [2.33, 1160], [4, 790]]) perto(Calculo.pico({ t: 10, w: 1, as }, { tm: 1, onde: "dez" }).N, N, 8e-3);
});
teste("as três larguras de um pico gaussiano dão os mesmos pratos", () => {
  const sigma = .1;
  for (const [onde, fator] of [["base", 4], ["meia", 2.354820045], ["dez", 4.291932053]]) perto(so(10, fator * sigma, { onde }).N, 1e4, 1e-8);
});
teste("o pico desenhado tem a largura e a cauda pedidas a 10% da altura", () => {
  const p = { t: 10, sigma: .1, as: 2 };
  const alto = Calculo.sinal(p, 10);
  const lado = s => { let [a, b] = [0, 2]; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Calculo.sinal(p, 10 + s * m) > alto / 10) a = m; else b = m; } return a; };
  perto(lado(1) / lado(-1), 2, 1e-6); perto(lado(1) + lado(-1), .4291932, 1e-6);
});
teste("Purnell: pratos pedidos devolvem a resolução", () => { const d = { alfa: 1.1, k: 4 }; perto(Calculo.resolucao({ ...d, N: Calculo.pratosPara({ ...d, Rs: 1.5 }) }), 1.5); });
teste("Purnell e os dois picos desenhados concordam", () => {
  const d = { N: 1e4, alfa: 1.08, k: 3, tm: 1 };
  const [a, b] = Calculo.par(d);
  perto((b.t - a.t) / (4 * b.sigma), Calculo.resolucao(d));
});
teste("van Deemter: o ajuste recupera A, B e C, e o mínimo é mínimo", () => {
  const v = { A: 5, B: 12, C: 3 };
  const a = Calculo.ajustar([.5, 1, 2, 4, 8].map(u => [u, Calculo.vanDeemter(v, u)]));
  for (const k of ["A", "B", "C"]) perto(a[k], v[k], 1e-9);
  const o = Calculo.otimo(v);
  perto(o.u, 2); perto(o.H, 17); igual(Calculo.vanDeemter(v, 1.9) > o.H && Calculo.vanDeemter(v, 2.1) > o.H, true);
});
// Referência feita com numpy.linalg.lstsq.
const REF = { A: 5.112047349, B: 11.74121061, C: 3.025838383, sA: 0.4920289977, sC: 0.08388228031 };
teste("van Deemter: incerteza do ajuste", () => {
  const a = Calculo.ajustar([[.5, 30.1], [1, 19.8], [2, 17.3], [3, 18.2], [5, 22.1], [8, 31.0]]);
  perto(a.A, REF.A, 1e-6); perto(a.B, REF.B, 1e-6); perto(a.C, REF.C, 1e-6); perto(a.sA, REF.sA, 1e-6); perto(a.sC, REF.sC, 1e-6);
});
teste("índice de Kováts: o próprio alcano e o meio logarítmico", () => {
  const al = [[8, 5], [9, 9], [10, 17]];
  perto(Calculo.indice(al, 9, { tm: 1 }).valor, 900);
  perto(Calculo.indice(al, 1 + Math.sqrt(32), { tm: 1 }).valor, 850);
  perto(Calculo.indice(al, 7, { tm: 1, rampa: true }).valor, 850);
  igual(Calculo.indice(al, 20, { tm: 1 }), null);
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
