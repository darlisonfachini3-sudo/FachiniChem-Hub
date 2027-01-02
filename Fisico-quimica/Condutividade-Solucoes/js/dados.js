// Condutividades molares limite dos íons na água a 25 °C, em S cm² mol⁻¹, e medidas publicadas para os exemplos.
// Fontes no README. λ° é por mol de íon: o do Ca²⁺ é o dobro do valor "por equivalente" de algumas tabelas.
const DADOS = {
  cations: [["H", 1, 349.8], ["Li", 1, 38.7], ["Na", 1, 50.1], ["K", 1, 73.5], ["NH4", 1, 73.4], ["Ag", 1, 61.9], ["Mg", 2, 106.1], ["Ca", 2, 119.0], ["Ba", 2, 127.3], ["Zn", 2, 105.6], ["Cu", 2, 107.2], ["La", 3, 208.8]],
  anions: [["OH", -1, 198.6], ["F", -1, 55.4], ["Cl", -1, 76.3], ["Br", -1, 78.1], ["I", -1, 76.8], ["NO3", -1, 71.4], ["ClO4", -1, 67.4], ["HCO3", -1, 44.5], ["HCOO", -1, 54.6, "formiato"], ["CH3COO", -1, 40.9, "acetato"], ["C6H5COO", -1, 32.4, "benzoato"], ["SO4", -2, 160.0], ["CO3", -2, 138.6]],
  // Ácidos fracos da aba de Ka: Λ° já somado com o do H⁺. Ka de referência só para comparar.
  acidos: [["Ácido acético", 390.7], ["Ácido fórmico", 404.4], ["Ácido benzoico", 382.2], ["Ácido mandélico", 380.7]],
  // Padrões de KCl do NIST (SP 260-142), sem a água, a 25 °C, em µS/cm.
  padroes: [["KCl 0,01 mol/kg", 1408.23], ["KCl 0,1 mol/kg", 12824.6], ["KCl 1 mol/kg", 108620]],
  // c em mol/L e Λm em S cm² mol⁻¹.
  sais: {
    KCl: [[5e-4, 147.74], [1e-3, 146.88], [5e-3, 143.48], [.01, 141.20], [.02, 138.27], [.05, 133.30], [.1, 128.90]],
    NaCl: [[5e-4, 124.44], [1e-3, 123.68], [5e-3, 120.59], [.01, 118.45], [.02, 115.70], [.05, 111.01], [.1, 106.69]],
    HCl: [[5e-4, 422.53], [1e-3, 421.15], [5e-3, 415.59], [.01, 411.80], [.02, 407.04], [.05, 398.89], [.1, 391.13]],
    NaCH3COO: [[5e-4, 89.2], [1e-3, 88.5], [5e-3, 85.68], [.01, 83.72], [.02, 81.20], [.05, 76.88], [.1, 72.76]]
  },
  // Ácido acético a 25 °C, Barnes: médias das células, c passada de mol/kg de água para mol/L (d = 0,99705 kg/L).
  acetico: [[4.1746e-4, 72.446], [5.9743e-4, 61.615], [1.01031e-3, 48.388], [1.10702e-3, 46.440], [1.42837e-3, 41.164], [2.31954e-3, 32.738], [2.83401e-3, 29.736], [4.04354e-3, 25.108]]
};
