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

const conta = (texto, valores) => Expressao.avaliar(Expressao.ler(texto).no, valores);
const med = (valor, inc, tipo = "padrao", gl) => Calculo.medida({ leituras: [].concat(valor), inc, tipo, gl });
teste("lê texto comum e LaTeX do mesmo jeito", () => {
  const v = { m: 2, V: 4, C_1: 3, ρ: 5 };
  for (const [texto, valor] of [["m/V", .5], ["\\frac{m}{V}", .5], ["C = \\dfrac{m}{V}", .5], ["2m V", 16], ["2 \\cdot m \\times V", 16], ["C_1 m", 6], ["C_{1}\\,m", 6], ["C₁·m", 6], ["\\rho m^2", 20], ["m²", 4], ["m^{-1}", .5], ["m⁻¹", .5], ["\\sqrt{V}", 2], ["\\sqrt[3]{8}", 2], ["1,5 \\times 10^{-3} m", .003], ["1{,}5m", 3], ["2e-3 m", .004], ["-m^2", -4], ["(-m)^2", 4], ["m^2^3", 256], ["\\left(m+V\\right)/2", 3], ["|m-V|", 2], ["V-m-1", 1], ["V/m/2", 1], ["m^-1", .5]]) {
    const r = conta(texto, v);
    if (Math.abs(r - valor) > 1e-12) throw new Error(`${texto}: esperado ${valor}, veio ${r}`);
  }
});
teste("funções", () => {
  perto(conta("\\log_{10}(x)", { x: 100 }), 2); perto(conta("\\ln x", { x: Math.E }), 1); perto(conta("10^{-pH}", { pH: 3 }), 1e-3); perto(conta("sen^2(x)+cos(x)^2", { x: 1.1 }), 1); perto(conta("exp(-E/(R T))", { E: 1, R: 1, T: 1 }), Math.exp(-1)); perto(conta("\\pi r^2", { r: 1 }), Math.PI);
});
teste("fórmula errada explica o erro", () => {
  for (const texto of ["", "m/", "(m", "m)", "m+*V", "\\foo{x}", "a=b=c", "x=x+1", "\\frac{m}", "()", "m_", "#"]) {
    let erro = null;
    try { Expressao.ler(texto); } catch (e) { erro = e; }
    if (typeof erro !== "string") throw new Error(`"${texto}" passou: ${erro}`);
  }
});
teste("derivadas iguais às numéricas", () => {
  const v = { x: 1.3, y: .7, z: 2.1 };
  for (const texto of ["x y/z", "(x-y)/(x+z)", "x^3 y^-2", "\\sqrt{x y}", "ln(x/y)", "log(x)", "exp(-x/y)", "x^y", "2^x", "sen(x) cos(y) tan(x)", "(x-y)^2/(z-x)", "|x-z|", "1/(1+x^2)", "x-(y-x)", "-(x+y)", "\\pi x^2 y", "\\sqrt[3]{x+y}", "x/(y/z)"]) {
    const { no, variaveis } = Expressao.ler(texto);
    for (const nome of variaveis) {
      const h = 1e-5;
      const numerica = (Expressao.avaliar(no, { ...v, [nome]: v[nome] + h }) - Expressao.avaliar(no, { ...v, [nome]: v[nome] - h })) / (2 * h);
      const d = Expressao.avaliar(Expressao.derivar(no, nome), v);
      if (Math.abs(d - numerica) > 1e-7 * (1 + Math.abs(d))) throw new Error(`${texto} em ${nome}: ${d} e ${numerica}`);
    }
  }
});
teste("o LaTeX escrito, lido de novo, dá o mesmo valor", () => {
  const v = { x: 1.3, y: .7, z: 2.1 };
  for (const texto of ["x-(y-z)", "x/(y z)", "-(x+y)^2", "(x y)^z", "x^(y^z)", "2 3 x", "ln(x)/y", "x(-2)", "x - -y", "(x/y)^2", "1,5e-7 x", "|x-z| y", "\\pi x"]) {
    const { no, variaveis } = Expressao.ler(texto);
    for (const q of [no, ...variaveis.map(nome => Expressao.derivar(no, nome))]) perto(conta(Expressao.tex(q), v), Expressao.avaliar(q, v), 1e-9);
  }
});
teste("soma e diferença: √(a² + b²)", () => perto(Calculo.propagar(Expressao.ler("a-b").no, { a: med(5, .03), b: med(2, .04) }).u, .05));
teste("produto e quociente: soma das relativas", () => { const r = Calculo.propagar(Expressao.ler("a b/c").no, { a: med(2, .02), b: med(3, .06), c: med(4, .04) }); perto(r.u / r.y, Math.hypot(.01, .02, .01)); });
teste("correlação total em a − b: as incertezas se cancelam", () => {
  const m = { a: med(5, .03), b: med(2, .03) };
  const no = Expressao.ler("a-b").no;
  igual(Calculo.propagar(no, m, [["a", "b", 1]]).u, 0);
  perto(Calculo.propagar(no, m, [["a", "b", -1]]).u, .06);
});
teste("tipos de incerteza", () => { perto(med(10, .3, "ret").u, .3 / Math.sqrt(3)); perto(med(10, .3, "tri").u, .3 / Math.sqrt(6)); perto(med(10, .3, "k2").u, .15); perto(med(-10, 2, "pct").u, .2); });
teste("leituras repetidas: média, s/√n e graus de liberdade", () => { const m = med([10.1, 10.2, 10.3], 0); perto(m.valor, 10.2); perto(m.u, .1 / Math.sqrt(3)); perto(m.gl, 2); });
// Exemplo H.1 do GUM: u = 1, 2 parcelas com graus de liberdade conhecidos dão ν pela fórmula de Welch e Satterthwaite.
teste("graus de liberdade efetivos e t", () => {
  const r = Calculo.propagar(Expressao.ler("a+b").no, { a: med(1, 3, "padrao", 4), b: med(1, 4, "padrao", 9) }, [], .95);
  perto(r.gl, 625 / (81 / 4 + 256 / 9)); perto(r.k, Estatistica.tDe(.95, 12));
});
teste("Monte Carlo concorda com a propagação em conta quase linear", () => {
  const m = { a: med(2, .02), b: med(3, .05, "ret"), c: med(4, .05, "tri") };
  const no = Expressao.ler("a b/c").no;
  perto(Calculo.monteCarlo(no, m).u, Calculo.propagar(no, m).u, .01);
});
teste("Monte Carlo de x² em zero: média u² e desvio √2 u²", () => { const r = Calculo.monteCarlo(Expressao.ler("x^2").no, { x: med(0, 1) }); perto(r.media, 1, .02); perto(r.u, Math.SQRT2, .03); });
teste("Monte Carlo com correlação", () => { const r = Calculo.monteCarlo(Expressao.ler("a-b").no, { a: med(5, 1), b: med(2, 1) }, [["a", "b", .8]]); perto(r.u, Math.sqrt(.4), .01); });
teste("correlações impossíveis são recusadas", () => igual(Calculo.raizDe(["a", "b", "c"], [["a", "b", .9], ["b", "c", .9], ["a", "c", -.9]]), null));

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
