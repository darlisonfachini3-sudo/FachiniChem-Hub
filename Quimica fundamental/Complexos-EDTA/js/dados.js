// Recorte modificado de minteq.v4.dat, do PHREEQC (USGS), versão de 2016, feito em 02/01/2027 para o FachiniChem Hub.
// Os valores são log₁₀ a 25 °C e força iônica zero. Mudanças: só parte das espécies, íons simples no lugar de Hg(OH)₂,
// Cr(OH)₂⁺, HS⁻ e H₃AsO₄, e nomes em português. Aviso de uso do USGS em docs/AVISO-USGS.txt. https://www.usgs.gov/software/phreeqc-version-3
// amonia e livro: D. Harvey, Analytical Chemistry 2.1, apêndice 16.12, que cita Martell e Smith, Critical Stability Constants, 1976.
// amonia: log K₁ a log K₆, passo a passo, a 25 °C e I = 0 (Co²⁺ a 20 °C). livro: log Kf a 20 °C e I = 0,1 mol/L, só para comparar.
// O EDTA sem metal e o BaY²⁻ também vêm do livro (pKa 0,0, 1,5, 2,0, 2,66, 6,16 e 10,24 e log Kf 7,86 em I = 0,1), levados a I = 0 com Davies:
// o pKa 6,27 e o log Kf 7,72 (Ba) do minteq.v4, tomados em I = 0, ficam longe dos medidos em I = 0,1.
const Dados = (() => {
  // código: [símbolo, carga, nome]
  const metais = {"Ag": ["Ag", 1, "prata"], "Al": ["Al", 3, "alumínio"], "Ba": ["Ba", 2, "bário"], "Be": ["Be", 2, "berílio"], "Ca": ["Ca", 2, "cálcio"], "Cd": ["Cd", 2, "cádmio"], "Co": ["Co", 2, "cobalto(II)"], "Cr": ["Cr", 3, "cromo(III)"], "Cu": ["Cu", 2, "cobre(II)"], "Fe": ["Fe", 2, "ferro(II)"], "Fe3": ["Fe", 3, "ferro(III)"], "Hg": ["Hg", 2, "mercúrio(II)"], "Mg": ["Mg", 2, "magnésio"], "Mn": ["Mn", 2, "manganês(II)"], "Ni": ["Ni", 2, "níquel(II)"], "Pb": ["Pb", 2, "chumbo(II)"], "Sr": ["Sr", 2, "estrôncio"], "Tl": ["Tl", 1, "tálio(I)"], "Zn": ["Zn", 2, "zinco"]};
  // [metal, i, "Y", j, h, log β, fórmula] de M + Y⁴⁻ + h H⁺ ⇌ espécie
  const edta = [
    ["",0,"Y",1,1,10.989,"HY"], ["",0,"Y",1,2,17.684,"H2Y"], ["",0,"Y",1,3,20.665,"H3Y"], ["",0,"Y",1,4,22.772,"H4Y"],
    ["",0,"Y",1,5,24.165,"H5Y"], ["",0,"Y",1,6,23.844,"H6Y"], ["Pb",1,"Y",1,0,19.8,"PbY"], ["Pb",1,"Y",1,1,23.0,"PbHY"],
    ["Pb",1,"Y",1,2,24.9,"PbH2Y"], ["Al",1,"Y",1,0,19.1,"AlY"], ["Al",1,"Y",1,1,21.8,"AlHY"], ["Al",1,"Y",1,-1,12.8,"AlOHY"],
    ["Tl",1,"Y",1,0,7.27,"TlY"], ["Tl",1,"Y",1,1,13.68,"TlHY"], ["Zn",1,"Y",1,0,18.0,"ZnY"], ["Zn",1,"Y",1,1,21.4,"ZnHY"],
    ["Zn",1,"Y",1,-1,5.8,"ZnOHY"], ["Cd",1,"Y",1,0,18.2,"CdY"], ["Cd",1,"Y",1,1,21.5,"CdHY"], ["Hg",1,"Y",1,0,23.106,"HgY"],
    ["Hg",1,"Y",1,1,26.706,"HgHY"], ["Cu",1,"Y",1,0,20.5,"CuY"], ["Cu",1,"Y",1,1,24.0,"CuHY"], ["Cu",1,"Y",1,2,26.2,"CuH2Y"],
    ["Cu",1,"Y",1,-1,8.5,"CuOHY"], ["Ag",1,"Y",1,0,8.08,"AgY"], ["Ag",1,"Y",1,1,15.21,"AgHY"], ["Ni",1,"Y",1,0,20.1,"NiY"],
    ["Ni",1,"Y",1,1,23.6,"NiHY"], ["Ni",1,"Y",1,-1,7.6,"NiOHY"], ["Co",1,"Y",1,0,18.1657,"CoY"], ["Co",1,"Y",1,1,21.5946,"CoHY"],
    ["Co",1,"Y",1,2,23.4986,"CoH2Y"], ["Fe",1,"Y",1,0,16.0,"FeY"], ["Fe",1,"Y",1,1,19.06,"FeHY"], ["Fe",1,"Y",1,-1,6.5,"FeOHY"],
    ["Fe",1,"Y",1,-2,-4.0,"Fe(OH)2Y"], ["Fe3",1,"Y",1,0,27.7,"FeY"], ["Fe3",1,"Y",1,1,29.2,"FeHY"], ["Fe3",1,"Y",1,-1,19.9,"FeOHY"],
    ["Fe3",1,"Y",1,-2,9.85,"Fe(OH)2Y"], ["Mn",1,"Y",1,0,15.6,"MnY"], ["Mn",1,"Y",1,1,19.1,"MnHY"], ["Cr",1,"Y",1,0,25.9312,"CrY"],
    ["Cr",1,"Y",1,1,27.8312,"CrHY"], ["Cr",1,"Y",1,-1,18.1312,"CrOHY"], ["Be",1,"Y",1,0,11.4157,"BeY"], ["Mg",1,"Y",1,0,10.57,"MgY"],
    ["Mg",1,"Y",1,1,14.97,"MgHY"], ["Ca",1,"Y",1,0,12.42,"CaY"], ["Ca",1,"Y",1,1,15.9,"CaHY"], ["Sr",1,"Y",1,0,10.4357,"SrY"],
    ["Sr",1,"Y",1,1,14.7946,"SrHY"], ["Ba",1,"Y",1,0,9.572,"BaY"]
  ];
  // [metal, 1, "", 0, h, log β, fórmula] de M + n H₂O ⇌ M(OH)n + n H⁺, com h = −n
  const hidroxo = [
    ["Pb",1,"",0,-1,-7.597,"PbOH"], ["Pb",1,"",0,-2,-17.094,"Pb(OH)2"], ["Pb",1,"",0,-3,-28.091,"Pb(OH)3"], ["Pb",1,"",0,-4,-39.699,"Pb(OH)4"],
    ["Al",1,"",0,-1,-4.997,"AlOH"], ["Al",1,"",0,-2,-10.094,"Al(OH)2"], ["Al",1,"",0,-3,-16.791,"Al(OH)3"], ["Al",1,"",0,-4,-22.688,"Al(OH)4"],
    ["Tl",1,"",0,-1,-13.207,"TlOH"], ["Zn",1,"",0,-1,-8.997,"ZnOH"], ["Zn",1,"",0,-2,-17.794,"Zn(OH)2"], ["Zn",1,"",0,-3,-28.091,"Zn(OH)3"],
    ["Zn",1,"",0,-4,-40.488,"Zn(OH)4"], ["Cd",1,"",0,-1,-10.097,"CdOH"], ["Cd",1,"",0,-2,-20.294,"Cd(OH)2"], ["Cd",1,"",0,-3,-32.505,"Cd(OH)3"],
    ["Cd",1,"",0,-4,-47.288,"Cd(OH)4"], ["Hg",1,"",0,-1,-3.397,"HgOH"], ["Hg",1,"",0,-3,-21.091,"Hg(OH)3"], ["Cu",1,"",0,-1,-7.497,"CuOH"],
    ["Cu",1,"",0,-2,-16.194,"Cu(OH)2"], ["Cu",1,"",0,-3,-26.879,"Cu(OH)3"], ["Cu",1,"",0,-4,-39.98,"Cu(OH)4"], ["Ag",1,"",0,-1,-11.997,"AgOH"],
    ["Ag",1,"",0,-2,-24.004,"Ag(OH)2"], ["Ni",1,"",0,-1,-9.897,"NiOH"], ["Ni",1,"",0,-2,-18.994,"Ni(OH)2"], ["Ni",1,"",0,-3,-29.991,"Ni(OH)3"],
    ["Co",1,"",0,-1,-9.697,"CoOH"], ["Co",1,"",0,-2,-18.794,"Co(OH)2"], ["Co",1,"",0,-3,-31.491,"Co(OH)3"], ["Co",1,"",0,-4,-46.288,"Co(OH)4"],
    ["Fe",1,"",0,-1,-9.397,"FeOH"], ["Fe",1,"",0,-2,-20.494,"Fe(OH)2"], ["Fe",1,"",0,-3,-28.991,"Fe(OH)3"], ["Fe3",1,"",0,-1,-2.187,"FeOH"],
    ["Fe3",1,"",0,-2,-4.594,"Fe(OH)2"], ["Fe3",1,"",0,-3,-12.56,"Fe(OH)3"], ["Fe3",1,"",0,-4,-21.588,"Fe(OH)4"], ["Mn",1,"",0,-1,-10.597,"MnOH"],
    ["Mn",1,"",0,-3,-34.8,"Mn(OH)3"], ["Mn",1,"",0,-4,-48.288,"Mn(OH)4"], ["Cr",1,"",0,-1,-3.657,"CrOH"], ["Cr",1,"",0,-3,-17.991,"Cr(OH)3"],
    ["Cr",1,"",0,-4,-27.388,"Cr(OH)4"], ["Be",1,"",0,-1,-5.397,"BeOH"], ["Be",1,"",0,-2,-13.594,"Be(OH)2"], ["Be",1,"",0,-3,-23.191,"Be(OH)3"],
    ["Be",1,"",0,-4,-37.388,"Be(OH)4"], ["Mg",1,"",0,-1,-11.397,"MgOH"], ["Ca",1,"",0,-1,-12.697,"CaOH"], ["Sr",1,"",0,-1,-13.177,"SrOH"],
    ["Ba",1,"",0,-1,-13.357,"BaOH"], ["Hg",1,"",0,-2,-6.194,"Hg(OH)2"], ["Cr",1,"",0,-2,-9.5688,"Cr(OH)2"]
  ];
  // metal: [hidróxido sólido, log Kps, quantos OH]
  const solidos = {"Al": ["Al(OH)3", -31.191, 3], "Be": ["Be(OH)2", -20.8, 2], "Ca": ["Ca(OH)2", -5.19, 2], "Cd": ["Cd(OH)2", -14.264, 2], "Co": ["Co(OH)2", -14.9, 2], "Cr": ["Cr(OH)3", -31.087, 3], "Cu": ["Cu(OH)2", -19.32, 2], "Fe": ["Fe(OH)2", -14.43, 2], "Fe3": ["Fe(OH)3", -38.8, 3], "Hg": ["Hg(OH)2", -25.296, 2], "Mg": ["Mg(OH)2", -11.15, 2], "Mn": ["Mn(OH)2", -12.8, 2], "Ni": ["Ni(OH)2", -15.2, 2], "Pb": ["Pb(OH)2", -19.844, 2], "Zn": ["Zn(OH)2", -15.52, 2]};
  const amonia = {"Ag": [3.31, 3.91], "Co": [1.99, 1.51, 0.93, 0.64, 0.06, -0.73], "Ni": [2.72, 2.17, 1.66, 1.12, 0.67, -0.03], "Cu": [4.04, 3.43, 2.8, 1.48], "Zn": [2.21, 2.29, 2.36, 2.03], "Cd": [2.55, 2.01, 1.34, 0.84]};
  const livro = {"Mg": 8.79, "Ca": 10.69, "Ba": 7.86, "Co": 16.31, "Ni": 18.62, "Cu": 18.8, "Cr": 23.4, "Fe3": 25.1, "Ag": 7.32, "Zn": 16.5, "Cd": 16.46, "Hg": 21.7, "Pb": 18.04, "Al": 16.3};
  // g/mol, massas atômicas padrão abreviadas da IUPAC, as mesmas da Tabela Periódica do Hub
  const massas = {"Ag": 107.8682, "Al": 26.981538, "Ba": 137.327, "Be": 9.0121831, "Ca": 40.078, "Cd": 112.414, "Co": 58.933194, "Cr": 51.9961, "Cu": 63.546, "Fe": 55.845, "Fe3": 55.845, "Hg": 200.592, "Mg": 24.305, "Mn": 54.938044, "Ni": 58.6934, "Pb": 207.2, "Sr": 87.62, "Tl": 204.38, "Zn": 65.38};
  return { metais, edta, hidroxo, solidos, amonia, livro, massas, pKw: 13.997, pKaAmonio: 9.244 };
})();
