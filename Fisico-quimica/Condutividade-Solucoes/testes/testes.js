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

// Referências: medidas publicadas em dados.js, NIST SP 260-142 e contas de resposta conhecida.
const ion = (lista, nome) => DADOS[lista].find(i => i[0] === nome);
teste("unidades: as cinco formas de κ dão a mesma condutividade molar", () => {
  for (const [v, u] of [[1.412e-3, "S/cm"], [1.412, "mS/cm"], [1412, "µS/cm"], [.1412, "S/m"], [141.2, "mS/m"]]) perto(Calculo.molar(Calculo.paraKappa(v, u), .01), 141.2, 1e-12);
});
teste("célula: resistência e condutância", () => {
  perto(Calculo.paraKappa(500, "ohm", .7), 1.4e-3, 1e-12); perto(Calculo.paraKappa(2, "mS", .7), 1.4e-3, 1e-12); perto(Calculo.paraKappa(2000, "µS", .7), 1.4e-3, 1e-12);
});
teste("Kohlrausch recupera Λ° publicado de KCl, NaCl, HCl e acetato", () => {
  for (const [nome, L0] of [["KCl", 149.79], ["NaCl", 126.39], ["HCl", 425.95], ["NaCH3COO", 91.0]]) perto(Calculo.kohlrausch(DADOS.sais[nome], .01).L0, L0, 3e-3);
});
teste("a inclinação medida do KCl e do NaCl fica perto da de Onsager", () => {
  for (const nome of ["KCl", "NaCl"]) { const [[c, L]] = DADOS.sais[nome]; perto(Calculo.onsager({ KCl: 149.79, NaCl: 126.39 }[nome], c), L, 1e-3); }
});
teste("reta contra conta conhecida", () => {
  const r = Calculo.reta([[0, 1], [1, 3], [2, 5.3]]);
  perto(r.a, 2.15, 1e-12); perto(r.b, .95, 1e-12); perto(r.sy, Math.sqrt(.015), 1e-9);
});
teste("soma dos íons contra Λ° dos sais medidos", () => {
  for (const [c, a, L0] of [["K", "Cl", 149.79], ["Na", "Cl", 126.39], ["H", "Cl", 425.95], ["Na", "CH3COO", 91.0], ["Ag", "NO3", 133.29], ["Ca", "Cl", 2 * 135.77]]) perto(Calculo.sal(ion("cations", c), ion("anions", a)).L0, L0, 3e-3);
});
teste("fórmula do sal e números de transporte", () => {
  const s = Calculo.sal(["La", 3, 200], ["SO4", -2, 160]);
  igual([s.a, s.b, s.equivalentes, s.simples], [2, 3, 6, false]); perto(s.L0, 880); perto(s.tC, 400 / 880);
  igual([Calculo.sal(["Mg", 2, 1], ["SO4", -2, 1]).a, Calculo.sal(["Ca", 2, 1], ["Cl", -1, 1]).b], [1, 2]);
});
// A difusão do PHREEQC (USGS) dá λ° por Nernst-Einstein: conferência independente da tabela.
teste("λ° dos íons contra os coeficientes de difusão do PHREEQC", () => {
  const Dif = { H: 9.31, Li: 1.03, Na: 1.33, K: 1.96, Mg: .705, Ca: .793, Ba: .848, Zn: .715, Cu: .733, OH: 5.27, F: 1.46, Cl: 2.033, Br: 2.09, NO3: 1.9, HCO3: 1.18, SO4: 1.07, CO3: .955 };
  for (const [nome, z, l] of [...DADOS.cations, ...DADOS.anions]) if (Dif[nome]) perto(z * z * 96485.33 ** 2 * Dif[nome] * 1e-9 / (8.31446 * 298.15) * 1e4, l, .036);
});
teste("ácido de Ka conhecido, sem correção", () => {
  const [Ka, L0] = [1e-4, 400];
  const pontos = [1e-3, 1e-2, .1].map(c => { const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2; return [c, L0 * h / c]; });
  const r = Calculo.acido(pontos, L0, false);
  perto(r.Ka, Ka, 1e-9); perto(r.ostwald.Ka, Ka, 1e-7); perto(r.ostwald.L0, L0, 1e-7);
});
teste("ácido acético medido: a correção deixa Ka constante em 1,74 × 10⁻⁵", () => {
  const sem = Calculo.acido(DADOS.acetico, 390.7, false);
  const com = Calculo.acido(DADOS.acetico, 390.7, true);
  perto(com.Ka, 1.75e-5, .01); igual(com.s / com.Ka < .003, true); igual(com.s < sem.s / 2, true);
});
teste("medida acima do limite não vira Ka", () => { igual(Number.isNaN(Calculo.pontoKa(1e-3, 500, 400, false).Ka), true); igual(Number.isNaN(Calculo.pontoKa(1e-3, 500, 400, true).Ka), true); });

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
