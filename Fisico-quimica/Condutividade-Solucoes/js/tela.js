(() => {
  const { um, criar, lerCampo, avisar, n, nt, numeros, passo, tabela, maisMenos, maisMenosTex } = Comum;
  const LAMBDA = "S cm² mol⁻¹";
  const LTEX = "\\,\\text{S cm² mol⁻¹}";
  const UNIDADES = [["L", `Λ (${LAMBDA})`], ["µS/cm", "κ (µS/cm)"], ["mS/cm", "κ (mS/cm)"], ["S/cm", "κ (S/cm)"], ["S/m", "κ (S/m)"], ["mS/m", "κ (mS/m)"], ["ohm", "resistência (Ω)"], ["mS", "condutância (mS)"], ["µS", "condutância (µS)"]];
  const daCelula = unidade => ["ohm", "mS", "µS"].includes(unidade);
  const ion = ([nome, carga]) => Comum.ion(nome, carga);
  const escreve = pontos => pontos.map(([c, L]) => `${Numeros.escrever(String(c))}\t${String(L).replace(".", ",")}`).join("\n");
  // Sem os zeros do fim: 0,01000 vira 0,01.
  const curto = (x, a = 4) => n(x, a).replace(/,0+(?=$| ×)/, "").replace(/(,\d*[1-9])0+(?=$| ×)/, "$1");
  const pct = x => `${n(100 * x, 3)}%`;
  const guardados = {};
  let aba = "aba-med";

  // ---- Medida e célula
  function medida() {
    const quadro = um("res-med");
    quadro.replaceChildren();
    const un = um("m-un").value;
    const usa = daCelula(un);
    const calibra = um("m-modo").value === "kcl";
    const outro = um("m-pad").value === "x";
    um("q-celula").hidden = !usa;
    um("c-cel").hidden = calibra;
    um("c-pad").hidden = um("c-padl").hidden = !calibra;
    um("c-padk").hidden = !calibra || !outro;
    um("r-padl").textContent = `Leitura no padrão (${un === "ohm" ? "Ω" : un})`;
    const v = lerCampo("m-v", { nome: "a leitura", min: 0, max: 1e12, aberto: true });
    const cLida = lerCampo("m-c", { nome: "a concentração", min: 0, max: 1e5, aberto: true });
    const agua = lerCampo("m-agua", { nome: "a condutividade da água", min: 0, max: 1e6, vazio: 0 });
    let celula = 1;
    let padrao = null;
    if (usa && !calibra) celula = lerCampo("m-cel", { nome: "a constante", min: 0, max: 1e4, aberto: true });
    if (usa && calibra) {
      const kp = outro ? lerCampo("m-padk", { nome: "a condutividade do padrão", min: 0, max: 1e7, aberto: true }) : DADOS.padroes[um("m-pad").value][1];
      const lp = lerCampo("m-padl", { nome: "a leitura", min: 0, max: 1e12, aberto: true });
      celula = kp && lp ? kp * 1e-6 / Calculo.paraKappa(lp, un, 1) : null;
      padrao = { kp, lp };
    }
    um("q-pmed").hidden = true;
    if (v === null || cLida === null || agua === null || celula === null) return;
    const c = cLida * Number(um("m-cu").value);
    const bruto = Calculo.paraKappa(v, un, celula);
    const kappa = bruto - agua * 1e-6;
    if (!(kappa > 0)) { quadro.append(criar("p", { classe: "alerta" }, "A água conduz tanto quanto a solução. Confira as leituras e as unidades.")); return; }
    const L = Calculo.molar(kappa, c);
    quadro.append(...[
      criar("p", { classe: "veredito" }, `Λm = ${n(L, 4)} ${LAMBDA}`),
      criar("p", {}, "Condutividade molar, por mol do composto que você pesou."),
      numeros([["Condutividade", kappa < 1e-3 ? `${n(kappa * 1e6, 4)} µS/cm` : `${n(kappa * 1e3, 4)} mS/cm`, `${n(kappa * 100, 4)} S/m`], ["Resistividade", `${n(1 / kappa, 4)} Ω cm`], usa ? ["Constante da célula", `${n(celula, 4)} cm⁻¹`] : null, agua ? ["Parte da água", pct(agua * 1e-6 / bruto)] : null, ["Λm em SI", `${n(L * 1e-4, 4)} S m² mol⁻¹`]]),
      L > 900 ? criar("p", { classe: "alerta" }, "Valor alto demais para quase todo eletrólito em água a 25 °C (o H₂SO₄ fica perto de 860). Confira as unidades.") : null,
      agua * 1e-6 > .05 * bruto ? criar("p", { classe: "limite" }, "A água pesa mais de 5% na leitura. Use água mais pura ou uma solução menos diluída. Em ácidos, não desconte a água: o ácido impede que o CO₂ dissolvido nela se ionize.") : null
    ].filter(Boolean));
    um("q-pmed").hidden = false;
    um("passos-med").replaceChildren(...[
      padrao ? passo("Constante da célula", "O padrão tem condutividade conhecida.", un === "ohm" ? `$K_{cel} = \\kappa_{p} R_{p} = ${nt(padrao.kp * 1e-6, 5)} \\times ${nt(padrao.lp, 4)} = ${nt(celula, 4)}\\,\\text{cm⁻¹}` : `$K_{cel} = \\frac{\\kappa_{p}}{G_{p}} = \\frac{${nt(padrao.kp * 1e-6, 5)}}{${nt(Calculo.paraKappa(padrao.lp, un, 1), 4)}} = ${nt(celula, 4)}\\,\\text{cm⁻¹}`) : null,
      usa ? passo("Condutividade", un === "ohm" ? `$\\kappa = \\frac{K_{cel}}{R} = \\frac{${nt(celula, 4)}}{${nt(v, 4)}} = ${nt(bruto, 4)}\\,\\text{S/cm}` : `$\\kappa = K_{cel}\\,G = ${nt(celula, 4)} \\times ${nt(Calculo.paraKappa(v, un, 1), 4)} = ${nt(bruto, 4)}\\,\\text{S/cm}`) : passo("Condutividade em S/cm", `$\\kappa = ${nt(bruto, 4)}\\,\\text{S/cm}`),
      agua ? passo("Desconto da água", `$\\kappa = ${nt(bruto, 4)} - ${nt(agua * 1e-6, 4)} = ${nt(kappa, 4)}\\,\\text{S/cm}`) : null,
      passo("Condutividade molar", "O 1000 passa de litro para cm³.", `$\\Lambda_m = \\frac{1000\\,\\kappa}{c} = \\frac{1000 \\times ${nt(kappa, 4)}}{${nt(c, 4)}} = ${nt(L, 4)}${LTEX}`)
    ].filter(Boolean));
  }

  /* Lê a tabela de uma aba (prefixo k ou a) e devolve [[c, Λ]] em ordem de concentração, ou null. */
  function lerPontos(p, semAgua) {
    const un = um(`${p}-un`).value;
    um(`${p}-ccel`).hidden = !daCelula(un);
    um(`${p}-cagua`).hidden = un === "L";
    const celula = daCelula(un) ? lerCampo(`${p}-cel`, { nome: "a constante", min: 0, max: 1e4, aberto: true }) : 1;
    const agua = un === "L" ? 0 : lerCampo(`${p}-agua`, { nome: "a condutividade da água", min: 0, max: 1e6, vazio: 0 });
    const { linhas, erro } = Leitura.lerTabela(um(`${p}-pontos`).value);
    let falha = erro;
    let pontos = [];
    if (!falha && celula !== null && agua !== null) {
      for (const [x, ...leituras] of linhas) {
        const c = x * Number(um(`${p}-cu`).value);
        if (!(c > 0)) { falha = "As concentrações precisam ser maiores que zero. A condutividade da água vai no campo próprio."; break; }
        if (leituras.some(v => !(v > 0))) { falha = "As leituras precisam ser maiores que zero."; break; }
        for (const v of leituras) {
          const L = un === "L" ? v : Calculo.molar(Calculo.paraKappa(v, un, celula) - agua * 1e-6, c);
          if (!(L > 0)) falha = `Em c = ${curto(c)} mol/L, a água conduz tanto quanto a solução.`;
          pontos.push([c, L]);
        }
      }
    }
    avisar(um(`${p}-pontos`), falha);
    return falha || celula === null || agua === null ? null : pontos.sort((a, b) => a[0] - b[0]);
  }
  const faixa = (valores, folga = .08) => { const [a, b] = [Math.min(...valores), Math.max(...valores)]; const s = (b - a || Math.abs(b) || 1) * folga; return [a - s, b + s]; };
  const passos = (de, ate, q = 120) => Array.from({ length: q + 1 }, (_, i) => de + (ate - de) * i / q);

  // ---- Kohlrausch
  const EX_K = [["Cloreto de potássio", DADOS.sais.KCl], ["Cloreto de sódio", DADOS.sais.NaCl], ["Ácido clorídrico", DADOS.sais.HCl], ["Acetato de sódio", DADOS.sais.NaCH3COO], ["Ácido acético, que não segue a lei", DADOS.acetico]];
  function kohl() {
    const quadro = um("res-koh");
    quadro.replaceChildren();
    const pontos = lerPontos("k");
    const maximo = lerCampo("k-max", { nome: "o limite", min: 0, max: 100, aberto: true, vazio: Infinity });
    um("resto-koh").hidden = true;
    if (!pontos || maximo === null) return;
    const r = Calculo.kohlrausch(pontos, maximo);
    if (!r) { quadro.append(criar("p", { classe: "alerta" }, "São precisas pelo menos duas concentrações diferentes dentro do limite da reta.")); return; }
    um("resto-koh").hidden = false;
    const maior = r.usados[r.usados.length - 1];
    // No eletrólito fraco, Λ despenca: no ponto mais concentrado da reta já caiu muito abaixo de Λ°.
    const fraco = r.usados[0][1] / maior[1] > 1.35 || !(r.L0 > 0);
    const compara = um("k-ons").checked && !fraco && r.L0 > 0;
    const S = Calculo.inclinacao(r.L0);
    quadro.append(...[
      criar("p", { classe: `veredito${fraco ? " fora" : ""}` }, fraco ? "Não segue a lei de Kohlrausch" : `Λ° = ${r.gl > 0 && r.t * r.sb > 0 ? maisMenos(r.L0, r.t * r.sb) : n(r.L0, 4)} ${LAMBDA}`),
      criar("p", {}, fraco ? "A condutividade molar cai depressa demais com a concentração. É o que faz um eletrólito fraco. Use a aba Ka de ácido fraco." : `Condutividade molar na diluição infinita${r.gl > 0 ? ", com 95% de confiança" : ""}.`),
      numeros([["Inclinação K", `${r.gl > 0 ? maisMenos(r.K, r.t * r.sa) : n(r.K, 4)}`, "S cm² mol⁻¹ por √(mol/L)"], compara ? ["Inclinação da teoria", n(S, 4), "60,65 + 0,2300 Λ°"] : null, ["Pontos na reta", `${r.n} de ${pontos.length}`, `até ${curto(maior[0])} mol/L`]]),
      !fraco && maior[0] > .011 ? criar("p", { classe: "alerta" }, "Há pontos acima de 0,01 mol/L na reta. A lei só vale em soluções diluídas: baixe o limite e veja se Λ° muda.") : null,
      !fraco && r.gl < 1 ? criar("p", { classe: "limite" }, "Com dois pontos, não há como estimar a incerteza.") : null,
      !fraco && r.K < 0 ? criar("p", { classe: "alerta" }, "A condutividade molar subiu com a concentração. Confira as medidas e o desconto da água.") : null,
      compara && r.K > 0 && Math.abs(r.K / S - 1) > .3 ? criar("p", { classe: "alerta" }, "A inclinação está longe da teoria. Se o eletrólito não for 1:1, desmarque a comparação. Se for, confira as medidas.") : null
    ].filter(Boolean));
    const xMax = Math.sqrt(pontos[pontos.length - 1][0]) * 1.06;
    const xs = passos(0, xMax);
    const series = [{ nome: "Reta de Kohlrausch", xs, ys: xs.map(x => r.a * x + r.b), traco: 0 }, ...(compara ? [{ nome: "Lei limite de Onsager", xs, ys: xs.map(x => r.L0 - S * x), traco: 2 }] : [])];
    const limites = faixa([...pontos.map(p => p[1]), ...(fraco ? [] : [r.L0, r.a * xMax + r.b])]);
    Grafico.montar(um("g-koh"), { eixoX: "√c, com c em mol/L", eixoY: `Λm (${LAMBDA})`, x: [0, xMax], y: limites, series, pontos: [...pontos.map(([c, L]) => ({ x: Math.sqrt(c), y: L, cor: "texto", oco: c > maximo * (1 + 1e-9) })), ...(fraco ? [] : [{ x: 0, y: r.L0 }])], leitura: x => ({ ys: [r.a * x + r.b], texto: `c = ${n(x * x, 3)} mol/L\nreta: ${n(r.a * x + r.b, 4)}` }) });
    um("leg-koh").replaceChildren(Grafico.legenda(series));
    guardados.koh = [["c (mol/L)", "raiz de c", `Lambda (${LAMBDA})`, "Reta", "Na reta"], ...pontos.map(([c, L]) => [c, Math.sqrt(c), L, r.a * Math.sqrt(c) + r.b, c <= maximo * (1 + 1e-9) ? "sim" : "não"]), [], ["Lambda 0", r.L0], ["K", r.K]];
    const [c1, L1] = r.usados[0];
    um("passos-koh").replaceChildren(...[
      um("k-un").value === "L" ? null : passo("Da leitura à condutividade molar", "No primeiro ponto. Os outros são iguais.", `$\\Lambda_m = \\frac{1000\\,\\kappa}{c} = \\frac{1000 \\times ${nt(Calculo.daMolar(L1, c1), 4)}}{${nt(c1, 4)}} = ${nt(L1, 4)}`),
      passo("Reta de Λm contra √c", "Por mínimos quadrados, com x = √c.", `$\\Lambda_m = \\Lambda^{°} - K\\sqrt{c} = ${nt(r.L0, 5)} ${r.K < 0 ? "+" : "-"} ${nt(Math.abs(r.K), 4)}\\sqrt{c}`),
      r.gl > 0 && r.sb > 0 ? passo("Incerteza de Λ°", `$\\Lambda^{°} \\pm t\\,s_{\\Lambda^{°}} \\quad t = ${nt(r.t, 4)} \\quad ${maisMenosTex(r.L0, r.t * r.sb)}`) : null,
      compara ? passo("Inclinação pela teoria", "Debye-Hückel-Onsager, 1:1, água a 25 °C.", `$S = 60,65 + 0,2300\\,\\Lambda^{°} = ${nt(S, 4)}`) : null
    ].filter(Boolean));
  }

  // ---- Íons
  function ions() {
    const quadro = um("res-ion");
    quadro.replaceChildren();
    const [c, a] = [DADOS.cations[um("i-c").value], DADOS.anions[um("i-a").value]];
    const s = Calculo.sal(c, a);
    const agua = c[0] === "H" && a[0] === "OH";
    const acidoFraco = c[0] === "H" && ["F", "HCO3", "HCOO", "CH3COO", "C6H5COO", "CO3"].includes(a[0]);
    const baseFraca = c[0] === "NH4" && a[0] === "OH";
    // Parênteses só quando há mais de um átomo e índice maior que 1.
    const grupo = (nome, q) => q === 1 ? nome : /^[A-Z][a-z]?$/.test(nome) ? `${nome}${q}` : `(${nome})${q}`;
    const organico = /COO$/.test(a[0]);
    const nome = agua ? "H2O" : organico ? grupo(a[0], s.b) + grupo(c[0], s.a) : grupo(c[0], s.a) + grupo(a[0], s.b);
    const conc = lerCampo("i-conc", { nome: "a concentração", min: 0, max: 10, aberto: true });
    const pouco = !agua && ["Ag|Cl", "Ag|Br", "Ag|I", "Ag|CO3", "Ag|OH", "Ag|SO4", "Ba|SO4", "Ba|CO3", "Ca|CO3", "Ca|F", "Ca|SO4", "Ca|OH", "Mg|OH", "Mg|F", "Mg|CO3", "Zn|OH", "Zn|CO3", "Cu|OH", "Cu|CO3", "La|F", "La|OH", "La|CO3", "Ba|F"].includes(`${c[0]}|${a[0]}`);
    const fraco = agua || acidoFraco || baseFraca;
    const Lc = conc !== null && s.simples && !fraco && !pouco && conc <= .01 ? Calculo.onsager(s.L0, conc) : null;
    const maior = Math.max(s.parteC, s.parteA);
    const barra = (i, parte, q, classe) => [criar("b", {}, `${q > 1 ? `${q} ` : ""}${ion(i)}`), criar("div", {}, criar("i", { classe, style: `width:${100 * parte / maior}%` })), criar("span", {}, n(parte, 4))];
    const [h, sodio, nacl] = ["i-h", "i-s", "i-n"].map(id => lerCampo(id, { nome: "Λ°", min: 0, max: 2000, aberto: true }));
    const fracoL = [h, sodio, nacl].includes(null) ? null : h + sodio - nacl;
    um("i-leva").disabled = !(fracoL > 0);
    quadro.append(...[
      criar("p", { classe: "veredito" }, `Λ° (${Comum.formula(nome)}) = ${n(s.L0, 4)} ${LAMBDA}`),
      criar("div", { classe: "barras", style: "background:none" }, barra(c, s.parteC, s.a), barra(a, s.parteA, s.b, "outro")),
      numeros([[`Corrente levada pelo ${ion(c)}`, pct(s.tC)], [`Corrente levada pelo ${ion(a)}`, pct(1 - s.tC)], s.equivalentes > 1 ? ["Por equivalente", `${n(s.L0 / s.equivalentes, 4)}`, `Λ°/${s.equivalentes}`] : null,
        Lc ? [`Λm em ${curto(conc)} mol/L`, n(Lc, 4), "prevista por Onsager"] : null, Lc ? ["κ prevista", Calculo.daMolar(Lc, conc) < 1e-3 ? `${n(Calculo.daMolar(Lc, conc) * 1e6, 4)} µS/cm` : `${n(Calculo.daMolar(Lc, conc) * 1e3, 4)} mS/cm`] : null]),
      agua ? criar("p", { classe: "limite" }, "É a água. Ela quase não se dissocia, e por isso a água pura conduz só 0,055 µS/cm.") : null,
      !agua && fraco ? criar("p", { classe: "alerta" }, `Eletrólito fraco: só uma parte vira íons. Este Λ° serve para achar o grau de dissociação${acidoFraco && a[1] === -1 ? ", na aba Ka" : ""}.`) : null,
      pouco ? criar("p", { classe: "limite" }, "Composto pouco solúvel: soluções dele são sempre muito diluídas.") : null,
      conc !== null && !fraco && !pouco && !Lc ? criar("p", { classe: "limite" }, s.simples ? "A previsão em concentração finita só aparece até 0,01 mol/L." : "A previsão em concentração finita só aparece para eletrólito 1:1.") : null,
      fracoL === null ? null : criar("p", {}, "Ácido fraco por três sais: ", criar("b", {}, fracoL > 0 ? `Λ° = ${n(fracoL, 4)} ${LAMBDA}` : "o resultado saiu negativo. Confira os três valores."))
    ].filter(Boolean));
    um("passos-ion").replaceChildren(...[
      passo("Íons independentes", "Na diluição infinita, cada íon conduz como se o outro não estivesse lá.", `$\\Lambda^{°} = ${s.a > 1 ? `${s.a} \\times ` : ""}\\lambda^{°}(${Comum.ionTex(c[0], c[1])}) + ${s.b > 1 ? `${s.b} \\times ` : ""}\\lambda^{°}(${Comum.ionTex(a[0], a[1])})`, `$\\Lambda^{°} = ${s.a > 1 ? `${s.a} \\times ` : ""}${nt(c[2], 4)} + ${s.b > 1 ? `${s.b} \\times ` : ""}${nt(a[2], 4)} = ${nt(s.L0, 4)}`),
      passo("Número de transporte", "A fração da corrente que o cátion leva.", `$t_{+} = \\frac{${nt(s.parteC, 4)}}{${nt(s.L0, 4)}} = ${nt(s.tC, 3)}`),
      Lc ? passo("Em concentração finita", "Os íons se freiam uns aos outros.", `$\\Lambda_m = \\Lambda^{°} - (60,65 + 0,2300\\,\\Lambda^{°})\\sqrt{c} = ${nt(Lc, 4)}`) : null,
      fracoL > 0 ? passo("Ácido fraco por três sais", "O Na⁺ e o Cl⁻ se cancelam, e sobram o H⁺ e o ânion do ácido.", `$\\Lambda^{°}(\\text{ácido}) = \\Lambda^{°}(\\text{HCl}) + \\Lambda^{°}(\\text{sal}) - \\Lambda^{°}(\\text{NaCl})`, `$\\Lambda^{°} = ${nt(h, 5)} + ${nt(sodio, 4)} - ${nt(nacl, 5)} = ${nt(fracoL, 4)}`) : null
    ].filter(Boolean));
    guardados.fraco = fracoL;
  }

  // ---- Ka
  const EX_A = [["Ácido acético, medidas publicadas", DADOS.acetico, 0, "L", "1"], ["Ácido fórmico, um ponto (valor inventado)", [[.01, 505]], 1, "µS/cm", "1"]];
  function ka() {
    const quadro = um("res-ka");
    quadro.replaceChildren();
    const pontos = lerPontos("a");
    const L0 = lerCampo("a-L0", { nome: "Λ° do ácido", min: 300, max: 500 });
    um("resto-ka").hidden = true;
    if (!pontos || L0 === null) return;
    const corrige = um("a-cor").checked;
    const r = Calculo.acido(pontos, L0, corrige);
    const fora = r.linhas.length - r.bons.length;
    if (!r.bons.length) { quadro.append(criar("p", { classe: "alerta" }, "As condutividades molares medidas passam de Λ°, o que não é possível. Confira as unidades, a concentração e Λ°.")); return; }
    um("resto-ka").hidden = false;
    const pKa = -Math.log10(r.Ka);
    const alfas = r.bons.map(p => p.alfa);
    const varia = r.bons.length > 2 ? Calculo.reta(r.bons.map(p => [Math.log10(p.c), Math.log10(p.Ka)])) : null;
    const tendencia = varia && Math.abs(varia.a) > .03 && Math.abs(varia.a) > varia.t * varia.sa;
    quadro.append(...[
      criar("p", { classe: "veredito" }, `Ka = ${r.s > 0 ? maisMenos(r.Ka, r.s) : n(r.Ka, 3)}`),
      criar("p", {}, `pKa = ${pKa.toFixed(2).replace(".", ",").replace("-", "−")}. ${corrige ? "Constante termodinâmica, com atividades." : "Constante em concentrações."}${r.s > 0 ? " O ± é o desvio padrão entre os pontos." : ""}`),
      numeros([["Grau de dissociação", alfas.length > 1 ? `${pct(Math.min(...alfas))} a ${pct(Math.max(...alfas))}` : pct(alfas[0])], ["Λ° usado", `${n(L0, 4)} ${LAMBDA}`], ["Pontos usados", `${r.bons.length} de ${r.linhas.length}`]]),
      fora ? criar("p", { classe: "alerta" }, `${fora === 1 ? "Um ponto ficou" : `${fora} pontos ficaram`} de fora, porque a condutividade molar passa de Λ°.`) : null,
      tendencia ? criar("p", { classe: "alerta" }, `Ka ${varia.a > 0 ? "sobe" : "desce"} com a concentração, e deveria ser constante. ${corrige ? "Confira Λ°, o desconto da água e as concentrações." : "Experimente corrigir pelas forças entre os íons."}`) : null,
      Math.max(...alfas) > .9 ? criar("p", { classe: "alerta" }, "O ácido está quase todo dissociado. Qualquer erro pequeno em Λ° muda muito o Ka: use soluções mais concentradas.") : null,
      r.bons.some(p => p.h > .01) ? criar("p", { classe: "alerta" }, "Há mais de 0,01 mol/L de íons. A correção deixa de ser confiável acima disso.") : null,
      r.bons.length === 1 ? criar("p", { classe: "limite" }, "Com mais concentrações, dá para ver se Ka fica constante.") : null
    ].filter(Boolean));
    um("tab-ka").replaceChildren(tabela(["c (mol/L)", "Λm", "α", "[H⁺] (mol/L)", "Ka"], r.linhas.map(p => [curto(p.c), n(p.L, 4), p.alfa < 1 && p.alfa > 0 ? pct(p.alfa) : "acima de 100%", Number.isFinite(p.h) ? n(p.h, 3) : "–", Number.isFinite(p.Ka) ? n(p.Ka, 3) : "–"]), { nome: "Resultados de cada solução" }));

    // α previsto pelo Ka médio, em escala log de c.
    const [lo, hi] = [Math.log10(pontos[0][0]) - .5, Math.log10(pontos[pontos.length - 1][0]) + .5];
    const alfaDe = c => {
      let g2 = 1;
      let h = 0;
      for (let i = 0; i < 40; i++) { const k = r.Ka / g2; h = (-k + Math.sqrt(k * k + 4 * k * c)) / 2; if (!corrige) break; g2 = 10 ** (-2 * Calculo.DEBYE * Math.sqrt(h) / (1 + Math.sqrt(h))); }
      return 100 * h / c;
    };
    const xs = passos(lo, hi);
    Grafico.montar(um("g-alfa"), { altura: 300, eixoX: "c (mol/L), escala logarítmica", eixoY: "α (%)", logX: true, x: [lo, hi], y: [0, Math.min(100, Math.max(...xs.map(x => alfaDe(10 ** x)), ...alfas.map(a => 100 * a)) * 1.1)], series: [{ nome: "previsto", xs, ys: xs.map(x => alfaDe(10 ** x)), traco: 0 }], pontos: r.bons.map(p => ({ x: Math.log10(p.c), y: 100 * p.alfa, cor: "texto" })), leitura: x => ({ ys: [alfaDe(10 ** x)], texto: `c = ${n(10 ** x, 3)} mol/L\nα = ${n(alfaDe(10 ** x), 3)}%` }) });

    const o = r.ostwald;
    um("q-ost").hidden = pontos.length < 2 || !o;
    if (pontos.length > 1 && o) {
      // x em mS/cm, para os números ficarem legíveis.
      const P = pontos.map(([c, L]) => [c * L, 1 / L]);
      const xm = Math.max(...P.map(p => p[0])) * 1.06;
      const f = x => o.b + o.a * x / 1000;
      Grafico.montar(um("g-ost"), { altura: 300, eixoX: "c Λm = κ (mS/cm)", eixoY: "1/Λm (mol S⁻¹ cm⁻²)", x: [0, xm], y: [0, Math.max(...P.map(p => p[1]), f(xm)) * 1.05], series: [{ nome: "reta", xs: [0, xm], ys: [f(0), f(xm)], traco: 0 }], pontos: [...P.map(([x, y]) => ({ x, y, cor: "texto" })), { x: 0, y: 1 / L0, oco: true, nome: "" }], leitura: x => ({ ys: [f(x)], texto: `κ = ${n(x, 3)} mS/cm\n1/Λm = ${n(f(x), 3)}` }) });
      um("txt-ost").textContent = `Esta reta acha os dois valores sozinha, sem correção: Λ° = ${n(o.L0, 3)} e Ka = ${n(o.Ka, 3)}. O corte fica muito perto de zero, e por isso Λ° sai impreciso. O ponto vazado é o 1/Λ° que você informou, e o Ka de cima usa ele.`;
    }
    guardados.ka = [["c (mol/L)", `Lambda (${LAMBDA})`, "alfa", "[H+] (mol/L)", "Ka"], ...r.linhas.map(p => [p.c, p.L, p.alfa, p.h, p.Ka]), [], ["Ka médio", r.Ka], ["pKa", pKa], ["Lambda 0", L0]];
    const p = r.bons[0];
    um("passos-ka").replaceChildren(...[
      um("a-un").value === "L" ? null : passo("Da leitura à condutividade molar", "No primeiro ponto.", `$\\Lambda_m = \\frac{1000\\,\\kappa}{c} = \\frac{1000 \\times ${nt(Calculo.daMolar(p.L, p.c), 4)}}{${nt(p.c, 4)}} = ${nt(p.L, 4)}`),
      corrige ? passo("Condutividade dos íons livres", `Com c = ${curto(p.c)} mol/L. Como α aparece dos dois lados, a conta se repete até parar de mudar.`, `$\\Lambda_e = \\Lambda^{°} - (60,65 + 0,2300\\,\\Lambda^{°})\\sqrt{\\alpha c} = ${nt(p.Le, 4)}`) : null,
      passo("Grau de dissociação", corrige ? null : `Com c = ${curto(p.c)} mol/L.`, `$\\alpha = \\frac{\\Lambda_m}{${corrige ? "\\Lambda_e" : "\\Lambda^{°}"}} = \\frac{${nt(p.L, 4)}}{${nt(corrige ? p.Le : L0, 4)}} = ${nt(p.alfa, 4)}`),
      corrige ? passo("Coeficiente de atividade", `$\\log\\gamma = -\\frac{0,5091\\sqrt{\\alpha c}}{1 + \\sqrt{\\alpha c}} \\quad \\gamma = ${nt(p.gama, 4)}`) : null,
      passo("Constante", `$K_a = \\frac{\\alpha^2 c}{1 - \\alpha}${corrige ? "\\,\\gamma^2" : ""} = \\frac{${nt(p.alfa, 4)}^2 \\times ${nt(p.c, 4)}}{1 - ${nt(p.alfa, 4)}}${corrige ? ` \\times ${nt(p.gama, 4)}^2` : ""} = ${nt(p.Ka, 3)}`),
      r.bons.length > 1 ? passo("Média dos pontos", `$K_a = ${nt(r.Ka, 3)} \\quad pK_a = ${nt(pKa, 3)}`) : null
    ].filter(Boolean));
  }

  const atualizar = () => ({ "aba-med": medida, "aba-koh": kohl, "aba-ion": ions, "aba-ka": ka })[aba]();
  const logo = Comum.depois(atualizar);
  const trocar = Comum.abas(document.querySelector(".abas"), nova => { aba = nova; atualizar(); });
  const opcoes = (id, lista) => um(id).append(...lista.map(([valor, texto]) => criar("option", { value: valor }, texto)));
  opcoes("k-un", UNIDADES);
  opcoes("a-un", UNIDADES);
  opcoes("m-pad", [...DADOS.padroes.map((p, i) => [i, `${p[0]} (${curto(p[1], 6)} µS/cm)`]), ["x", "outro"]]);
  opcoes("i-c", DADOS.cations.map((c, i) => [i, ion(c)]));
  opcoes("i-a", DADOS.anions.map((a, i) => [i, `${ion(a)}${a[3] ? ` (${a[3]})` : ""}`]));
  opcoes("a-acido", [...DADOS.acidos.map((a, i) => [i, a[0]]), ["x", "outro"]]);
  opcoes("k-ex", [...EX_K.map((e, i) => [i, e[0]]), ["x", "As minhas medidas"]]);
  opcoes("a-ex", [...EX_A.map((e, i) => [i, e[0]]), ["x", "As minhas medidas"]]);
  um("i-c").value = 3;
  um("i-a").value = 2;
  const usarK = i => { um("k-pontos").value = escreve(EX_K[i][1]); um("k-un").value = "L"; um("k-cu").value = "1"; um("k-max").value = "0,01"; };
  const usarA = i => { const e = EX_A[i]; um("a-pontos").value = escreve(e[1]); um("a-acido").value = e[2]; um("a-L0").value = n(DADOS.acidos[e[2]][1], 4); um("a-un").value = e[3]; um("a-cu").value = e[4]; um("a-agua").value = "0"; };
  um("k-ex").addEventListener("change", () => { if (EX_K[um("k-ex").value]) usarK(um("k-ex").value); kohl(); });
  um("a-ex").addEventListener("change", () => { if (EX_A[um("a-ex").value]) usarA(um("a-ex").value); ka(); });
  um("k-pontos").addEventListener("input", () => { um("k-ex").value = "x"; });
  um("a-pontos").addEventListener("input", () => { um("a-ex").value = "x"; });
  um("a-acido").addEventListener("change", () => { const a = DADOS.acidos[um("a-acido").value]; if (a) um("a-L0").value = n(a[1], 4); ka(); });
  um("a-L0").addEventListener("input", () => { um("a-acido").value = "x"; });
  um("i-leva").addEventListener("click", () => { um("a-L0").value = n(guardados.fraco, 4); um("a-acido").value = "x"; trocar.escolher("aba-ka"); um("t-ka").focus(); });
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
    form.addEventListener("input", logo);
  });
  um("tab-ion").append(tabela(["Íon", `λ° (${LAMBDA})`], [...DADOS.cations, ...DADOS.anions].map(i => [`${ion(i)}${i[3] ? ` (${i[3]})` : ""}`, n(i[2], 4)]), { nome: "Condutividade molar limite dos íons" }));
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv-koh").addEventListener("click", () => Comum.csv("kohlrausch.csv", guardados.koh));
  um("svg-koh").addEventListener("click", () => Comum.svg("kohlrausch.svg", um("g-koh")));
  um("csv-ka").addEventListener("click", () => Comum.csv("ka-por-condutividade.csv", guardados.ka));
  um("svg-ka").addEventListener("click", () => Comum.svg("grau-de-dissociacao.svg", um("g-alfa")));
  usarK(0);
  usarA(0);
  atualizar();
})();
