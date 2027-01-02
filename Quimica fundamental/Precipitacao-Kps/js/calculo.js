// Solubilidade e precipitação de um sólido MₘXₓ. Concentrações em mol/L, 25 °C. Não toca na tela.
//
// Duas contas:
//   simples: só o Kps, como nos livros. Nenhuma outra reação dos íons, só a da água quando o ânion é OH⁻.
//   completa: pH fixo, com o ânion protonado e os complexos que o metal forma com o ânion e com OH⁻.
// Com ativ = true, as constantes são corrigidas pela força iônica com a equação de Davies.
const Calculo = (() => {
  const A = 0.509; // Davies, água a 25 °C
  const LN10 = Math.LN10;
  const { pKw } = Dados;
  const davies = I => Math.sqrt(I) / (1 + Math.sqrt(I)) - 0.3 * I;
  const logGama = (z, I) => -A * z * z * davies(I);
  const p10 = valor => Math.exp(valor * LN10);

  // Raiz de uma função que só cresce, com a incógnita em log₁₀.
  function bissecao(f, menor, maior) {
    for (let i = 0; i < 90; i++) {
      const meio = (menor + maior) / 2;
      if (f(meio) > 0) maior = meio;
      else menor = meio;
    }
    return (menor + maior) / 2;
  }

  // Junta o que a conta precisa saber de um sólido da lista ou digitado.
  function daLista(indice) {
    const [formula, nome, metal, m, anion, x, log, massa, fonte] = Dados.solidos[indice];
    const [simboloM, zM] = Dados.metais[metal];
    const [simboloX, zX] = Dados.anions[anion];
    return { formula, nome, metal, anion, m, x, log, massa, fonte, simboloM, simboloX, zM, zX, hidroxido: anion === "OH" };
  }
  const mdc = (a, b) => b ? mdc(b, a % b) : a;
  function proprio({ log, zM, zX, massa }) {
    const d = mdc(zM, -zX);
    return { formula: "", nome: "sólido digitado", metal: null, anion: null, m: -zX / d, x: zM / d, log, massa, simboloM: "M", simboloX: "X", zM, zX, hidroxido: false };
  }

  // As espécies dissolvidas que contam na conta. Cada uma: i M + j X + h H⁺.
  function especiesDe(solido, completa) {
    const livres = [{ i: 1, j: 0, h: 0, z: solido.zM, log: 0, nome: solido.simboloM }];
    if (!solido.hidroxido) livres.push({ i: 0, j: 1, h: 0, z: solido.zX, log: 0, nome: solido.simboloX });
    if (!completa) return livres;
    for (const [metal, i, anion, j, h, log, nome] of Dados.especies) {
      if (metal && metal !== solido.metal) continue;
      if (anion && anion !== solido.anion) continue;
      if (solido.hidroxido && !metal) continue;
      livres.push({ i, j, h, z: i * solido.zM + j * solido.zX + h, log, nome });
    }
    return livres;
  }

  // Constantes em concentração para uma força iônica. O H⁺ entra pela atividade, que é o que o pH mede.
  function preparar(solido, especies, pH, I) {
    const [gM, gX] = [logGama(solido.zM, I), logGama(solido.zX, I)];
    return {
      logK: solido.log - solido.m * gM - solido.x * gX,
      logOH: pH === null ? null : pH - pKw - logGama(-1, I),
      logH: pH === null ? null : -pH - logGama(1, I),
      logKw: -pKw - 2 * logGama(1, I),
      lista: especies.map(e => ({ ...e, c: e.log + e.i * gM + e.j * gX - logGama(e.z, I) - (e.h ? e.h * pH : 0) }))
    };
  }
  const somas = (lista, logM, logX) => {
    let M = 0;
    let X = 0;
    for (const e of lista) {
      const valor = p10(e.c + e.i * logM + e.j * logX);
      M += e.i * valor;
      X += e.j * valor;
    }
    return [M, X];
  };

  // Equilíbrio com o sólido presente. a e b: o que já havia de M e de X. Devolve s, positivo se dissolve e negativo se precipita.
  function saturado(solido, prep, a, b) {
    const { m, x } = solido;
    const logMde = logX => (prep.logK - x * logX) / m;
    let logX;
    let s;
    if (solido.hidroxido) {
      if (prep.logOH !== null) logX = prep.logOH;
      // Sem tampão: OH⁻ = b + x s + H⁺, com o H⁺ da própria água.
      else logX = bissecao(u => p10(u) - p10(prep.logKw - u) - b - x * (p10(logMde(u)) - a) / m, -20, 3);
      const [M] = somas(prep.lista, logMde(logX), logX);
      s = (M - a) / m;
    } else {
      const f = u => { const [M, X] = somas(prep.lista, logMde(u), u); return (X - b) / x - (M - a) / m; };
      logX = bissecao(f, -70, 4);
      const [M, X] = somas(prep.lista, logMde(logX), logX);
      // Das duas contas de s, vale a que não sofre com a subtração de números quase iguais.
      s = a / m < b / x ? (M - a) / m : (X - b) / x;
    }
    return { logM: logMde(logX), logX, s };
  }

  // Íons livres na mistura antes de qualquer sólido se formar, para comparar Q com o Kps.
  function semSolido(solido, prep, a, b) {
    if (solido.hidroxido) {
      const logX = prep.logOH ?? bissecao(u => p10(u) - p10(prep.logKw - u) - b, -20, 3);
      return { logX, logM: bissecao(u => somas(prep.lista, u, logX)[0] - a, -70, 4) };
    }
    const Xde = logM => bissecao(u => somas(prep.lista, logM, u)[1] - b, -70, 4);
    const logM = bissecao(u => somas(prep.lista, u, Xde(u))[0] - a, -70, 4);
    return { logM, logX: Xde(logM) };
  }

  // Força iônica: todas as espécies, o sal inerte e os íons de carga 1 que acompanham o que foi adicionado.
  function forca(solido, prep, estado, { a, b, inerte }) {
    let soma = a * solido.zM + b * -solido.zX;
    for (const e of prep.lista) soma += e.z * e.z * p10(e.c + e.i * estado.logM + e.j * estado.logX);
    if (solido.hidroxido) soma += p10(estado.logX);
    return inerte + soma / 2;
  }
  // Repete a conta até a força iônica usada ser a que ela mesma produz.
  function comForca(solido, especies, dados, conta) {
    const { pH, ativ, inerte } = dados;
    let I = ativ ? inerte : 0;
    let prep = preparar(solido, especies, pH, I);
    let estado = conta(prep);
    if (!ativ) return { prep, estado, I: forca(solido, prep, estado, dados), usada: 0 };
    for (let volta = 0; volta < 200; volta++) {
      // Acima de 1 mol/L a equação de Davies volta a subir e não tem sentido; a tela avisa bem antes.
      const nova = Math.min(1, forca(solido, prep, estado, dados));
      const fim = Math.abs(nova - I) < 1e-10 * (1 + I);
      I = fim ? nova : (I + nova) / 2;
      prep = preparar(solido, especies, pH, I);
      estado = conta(prep);
      if (fim) break;
    }
    return { prep, estado, I, usada: I };
  }

  const detalhar = (prep, { logM, logX }) => prep.lista.map(e => ({ ...e, valor: p10(e.c + e.i * logM + e.j * logX) })).sort((p, q) => q.valor - p.valor);

  /* dados: { completa, pH, ativ, inerte, a, b }. Sem completa, o pH não entra. */
  function solubilidade(solido, dados) {
    const entrada = { inerte: 0, a: 0, b: 0, ...dados, pH: dados.completa ? dados.pH : null };
    const especies = especiesDe(solido, dados.completa);
    const { prep, estado, I, usada } = comForca(solido, especies, entrada, p => saturado(solido, p, entrada.a, entrada.b));
    return {
      s: estado.s, M: p10(estado.logM), X: p10(estado.logX), I, usada, logK: prep.logK,
      especies: detalhar(prep, estado), pH: solido.hidroxido && !dados.completa ? pKw + estado.logX + logGama(1, usada) : entrada.pH
    };
  }

  // Mistura de duas soluções. a e b já são as concentrações depois de misturar.
  function mistura(solido, dados) {
    const entrada = { inerte: 0, ...dados, pH: dados.completa ? dados.pH : null };
    const especies = especiesDe(solido, dados.completa);
    const fim = comForca(solido, especies, entrada, p => saturado(solido, p, entrada.a, entrada.b));
    const antes = comForca(solido, especies, entrada, p => semSolido(solido, p, entrada.a, entrada.b));
    const logQ = solido.m * antes.estado.logM + solido.x * antes.estado.logX;
    const logK = antes.prep.logK;
    const formado = Math.max(0, -fim.estado.s);
    const forma = logQ > logK + 1e-9 && formado > 0;
    return {
      forma, logQ, logK, formado: forma ? formado : 0, I: antes.I, usada: antes.usada, Ifim: fim.I,
      Mantes: p10(antes.estado.logM), Xantes: p10(antes.estado.logX),
      Mfim: forma ? entrada.a - solido.m * formado : entrada.a,
      Xfim: forma && !solido.hidroxido ? entrada.b - solido.x * formado : null,
      livreM: p10(forma ? fim.estado.logM : antes.estado.logM), livreX: p10(forma ? fim.estado.logX : antes.estado.logX),
      // Com M livre como está, quanto X livre começa a precipitar.
      Xminimo: p10((logK - solido.m * antes.estado.logM) / solido.x)
    };
  }

  // Outro sólido do mesmo metal que a solução também poderia formar: o hidróxido menos solúvel da lista.
  function hidroxidoTambem(solido, logM, pH, I) {
    if (!solido.metal || solido.hidroxido || pH === null) return null;
    const logOH = pH - pKw;
    let pior = null;
    for (const [formula, nome, metal, m, anion, x, log] of Dados.solidos) {
      if (metal !== solido.metal || anion !== "OH") continue;
      const excesso = (m * (logM + logGama(solido.zM, I)) + x * logOH - log) / m;
      if (excesso > 0.005 && (!pior || excesso > pior.excesso)) pior = { formula, nome, excesso };
    }
    return pior;
  }

  /* Precipitação seletiva. agente: { tipo: "anion" | "metal", codigo }. ions: [{ codigo, c }].
     Só Kps, com os íons livres. Devolve, na ordem em que precipitam, onde cada um começa e o que resta dele. */
  function seletiva(agente, ions, I) {
    const ehAnion = agente.tipo === "anion";
    const lista = ions.map(({ codigo, c }) => {
      const solido = daLista(solidoDoPar(ehAnion ? codigo : agente.codigo, ehAnion ? agente.codigo : codigo));
      const n = ehAnion ? solido.m : solido.x; // quantos íons da amostra por fórmula
      const q = ehAnion ? solido.x : solido.m; // quantos do agente
      const logK = solido.log - solido.m * logGama(solido.zM, I) - solido.x * logGama(solido.zX, I);
      return { codigo, c, solido, n, q, logK, comeca: (logK - n * Math.log10(c)) / q, completa: (logK - n * Math.log10(c / 1000)) / q };
    }).sort((p, r) => p.comeca - r.comeca);
    const resta = (item, logP) => Math.min(item.c, p10((item.logK - item.q * logP) / item.n));
    lista.forEach((item, i) => {
      const seguinte = lista[i + 1];
      item.restaNoSeguinte = seguinte ? resta(item, seguinte.comeca) : null;
      item.separa = seguinte ? item.restaNoSeguinte <= item.c / 1000 * (1 + 1e-9) : null;
    });
    return { lista, resta };
  }
  // O sólido mais comum de um par: o menos solúvel fica de fora quando há uma forma que precipita primeiro.
  function solidoDoPar(metal, anion) {
    let achado = -1;
    Dados.solidos.forEach((linha, indice) => {
      if (linha[2] === metal && linha[4] === anion && (achado < 0 || linha[6] > Dados.solidos[achado][6])) achado = indice;
    });
    return achado;
  }
  const paresDe = (tipo, codigo) => [...new Set(Dados.solidos.filter(linha => linha[tipo === "anion" ? 4 : 2] === codigo).map(linha => linha[tipo === "anion" ? 2 : 4]))];
  // pH em que uma solução saturada de H₂S (0,1 mol/L) tem este S²⁻. β₂ de S²⁻ + 2 H⁺ ⇌ H₂S.
  const pHdoSulfeto = logS => (17.3 + 7.02 + logS + 1) / 2;
  const pHdoHidroxido = (logOH, I) => pKw + logOH + logGama(1, I);

  return { daLista, proprio, solubilidade, mistura, seletiva, paresDe, solidoDoPar, hidroxidoTambem, pHdoSulfeto, pHdoHidroxido, logGama, pKw };
})();
