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

// Valores de referência: Harvey, Analytical Chemistry 2.1, seções 5.3 e 5.4, e SciPy.
const CINCO = [[0, 0], [0.1, 12.36], [0.2, 24.83], [0.3, 35.91], [0.4, 48.79], [0.5, 60.42]];
teste("t de Student contra a tabela", () => {
  perto(Estatistica.tDe(.95, 1), 12.7062, 1e-5);
  perto(Estatistica.tDe(.95, 4), 2.776445, 1e-6);
  perto(Estatistica.tDe(.99, 10), 3.169273, 1e-6);
  perto(Estatistica.tDe(.95, 1e6), 1.959966, 1e-5);
});
teste("reta sem peso de Harvey", () => {
  const r = Calculo.ajustar(CINCO);
  perto(r.a, 120.706, 1e-5); perto(r.b, .209, 5e-3); perto(r.sy, .4035, 1e-3); perto(r.sa, .965, 1e-3); perto(r.sb, .292, 2e-3);
});
teste("amostra com três leituras de Harvey", () => {
  const i = Calculo.inverso(Calculo.ajustar(CINCO), [29.32, 29.16, 29.51], .95);
  perto(i.x, .241, 3e-3); perto(i.s, .0024, .02); perto(i.ic, .0066, .02);
});
// Com estes pesos, o livro arredonda no meio da conta e chega a 122,985. O valor abaixo é do NumPy, sem arredondar.
teste("reta com peso, s na última coluna", () => {
  const s = [.02, .02, .07, .13, .22, .33];
  const r = Calculo.ajustar(CINCO.map((l, i) => [...l, s[i]]), { peso: "coluna" });
  perto(r.a, 122.64111, 1e-6); perto(r.b, .044459, 1e-4);
});
teste("cobre: erros da reta e da amostra", () => {
  const r = Calculo.ajustar([[0, 0], [1.55e-3, .050], [3.16e-3, .093], [4.74e-3, .143], [6.34e-3, .188], [7.92e-3, .236]]);
  perto(r.a, 29.57, 1e-3); perto(r.sy, 1.997e-3, 2e-3); perto(r.sb, 1.441e-3, 2e-3);
  const i = Calculo.inverso(r, [.114, .114, .114], .95);
  perto(i.x, 3.80e-3, 3e-3); perto(i.s, 4.778e-5, 5e-3);
});
teste("reta pela origem", () => {
  const r = Calculo.ajustar([[1, 2.1], [2, 3.9], [3, 6.2]], { origem: true });
  perto(r.a, 28.5 / 14); igual(r.b, 0);
});
teste("ponto repetido e leituras em colunas dão a mesma reta", () => {
  const r = Calculo.ajustar([[1, 2, 2.2], [2, 4, 4.1], [3, 6.1, 6.3]]);
  const q = Calculo.ajustar([[1, 2], [1, 2.2], [2, 4], [2, 4.1], [3, 6.1], [3, 6.3]]);
  perto(r.a, q.a); perto(r.sy, q.sy);
});
teste("curvatura aparece em dados curvos e não em dados retos", () => {
  igual(Calculo.ajustar([[1, 1], [2, 3.9], [3, 9.2], [4, 15.9], [5, 25.1]]).curvo.p < .01, true);
  igual(Calculo.ajustar(CINCO).curvo.p > .05, true);
});
teste("adição de padrão: as duas formas recuperam a concentração", () => {
  // Amostra 2 mg/L, 10 mL em 25 mL, padrão de 50 mg/L, sinal = 0,1 c.
  const balao = [0, 1, 2, 3].map(v => [v, .1 * (2 * 10 + 50 * v) / 25]);
  perto(Calculo.adicao(balao, { modo: "igual", cp: 50, va: 10, v: 25 }, .95).c, 2);
  const mesmo = [0, .1, .2, .3].map(v => [v, .1 * (2 * 10 + 50 * v) / (10 + v)]);
  perto(Calculo.adicao(mesmo, { modo: "seguidas", cp: 50, va: 10, v: 10 }, .95).c, 2);
});
teste("leitura da tabela: Excel, espaço, LaTeX, cabeçalho", () => {
  igual(Calculo.lerTabela("c\tA\n0,1\t0,2\n1.5\t3").linhas, [[.1, .2], [1.5, 3]]);
  igual(Calculo.lerTabela("1 \\times 10^{-3} 0{,}25").linhas, [[.001, .25]]);
  igual(Calculo.lerTabela("2 x 10^-3; 4").linhas, [[.002, 4]]);
  igual(Calculo.lerTabela("0.1, 12.36").linhas, [[.1, 12.36]]);
  igual(Calculo.lerTabela("0,1 a").erro.startsWith("Linha 1"), true);
});
teste("Lambert-Beer e transmitância", () => {
  perto(Calculo.beer("c", { A: .5, e: 1000, b: 1 }), 5e-4);
  perto(Calculo.transmitancia(1), 10); perto(Calculo.absorbancia(50), Math.log10(2));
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
