(() => {
  const { um, criar, formula, ion, ionTex, lerCampo, avisar, n, nt, numeros, tabela, passo } = Comum;
  const dec = (x, casas = 2) => x.toFixed(casas).replace(".", ",").replace("-", "−");
  const semZero = x => n(x, 4).replace(/(,\d*?)0+(?=$| ×)/, "$1").replace(/,(?=$| ×)/, "");
  const simbolo = metal => typeof metal === "string" ? ion(...Dados.metais[metal].slice(0, 2)) : ion("M", metal.z);
  const simboloTex = metal => typeof metal === "string" ? ionTex(...Dados.metais[metal].slice(0, 2)) : ionTex("M", metal.z);
  const nomeCurto = metal => typeof metal === "string" ? Dados.metais[metal][0] : "M";
  const fracaoTexto = f => f >= 0.001 ? `${n(100 * f, 3)}%` : n(f, 3);
  const PROPRIO = "proprio";
  let aba = "aba-tit";
  const guardados = {};

  function lerMeio(precisaMetal = true) {
    const proprio = um("metal").value === PROPRIO;
    um("proprio").hidden = !proprio || !precisaMetal;
    const pH = lerCampo("ph", { nome: "o pH", min: 0, max: 14 });
    const I = lerCampo("forca", { nome: "a força iônica", min: 0, max: 0.5 });
    const posto = lerCampo("nh3", { nome: "a concentração", min: 0, max: 5 });
    const logK = proprio && precisaMetal ? lerCampo("logk", { nome: "o log Kf", min: -5, max: 60 }) : 0;
    if ([pH, I, posto, logK].includes(null)) return null;
    const total = um("tipo-nh3").value === "total";
    // Em outro pH, o mesmo tampão tem outra quantidade de NH₃ livre.
    const nh3Em = valor => total ? Calculo.amoniaLivre(posto, valor, I) : posto;
    return { metal: proprio ? { z: Number(um("carga").value), logK } : um("metal").value, pH, I, nh3: nh3Em(pH), nh3Em, posto };
  }
  const notaNH3 = meio => meio.posto > 0 && (typeof meio.metal !== "string" || !Dados.amonia[meio.metal]) ? criar("p", { classe: "limite" }, `Não há constantes de ${simbolo(meio.metal)} com NH₃ na lista${typeof meio.metal === "string" ? "" : " para um metal digitado"}. O NH₃ não entra nesta conta.`) : null;

  // ---- Curva de titulação
  function titulacao() {
    const quadro = um("res-tit");
    quadro.replaceChildren();
    const meio = lerMeio();
    const campo = (id, nome, max) => lerCampo(id, { nome, min: 0, max, aberto: true });
    const [cm, vm, cy] = [campo("cm", "a concentração", 1), campo("vm", "o volume", 1e5), campo("cy", "a concentração", 1)];
    const lido = lerCampo("v", { nome: "o volume", min: 0, max: 1e6 });
    const ind = um("ind").value.trim() ? lerCampo("ind", { nome: "o log K′", min: 0, max: 40 }) : undefined;
    if (ind === undefined) avisar(um("ind"), "");
    const pronto = meio && ![cm, vm, cy, lido, ind].includes(null);
    um("resto-tit").hidden = !pronto;
    if (!pronto) return;
    const { metal } = meio;
    const dados = { cm, vm, cy };
    const cond = Calculo.condicional(metal, meio);
    const ve = Calculo.equivalencia(dados);
    const pM = v => Calculo.pM(cond, dados, v);
    const salto = [pM(ve * 0.999), pM(ve * 1.001)];
    const logC = Math.log10(cm * vm / (vm + ve));
    const boa = cond.logKc + logC >= 6 - 0.35; // log K′ = 8 com 0,01 mol/L, já diluído na equivalência
    const fraca = cond.logKc + logC < 3;
    const solido = Calculo.precipita(metal, cond, { cm, pH: meio.pH, I: meio.I });
    const vInd = ind === undefined ? undefined : Calculo.volumeEm(cond, dados, ind);
    const nm = simbolo(metal);
    const solto = 100 * Calculo.metalSolto(10 ** cond.logKc, cm * vm / (vm + ve), cy * ve / (vm + ve)) / (cm * vm / (vm + ve));
    quadro.append(...[
      criar("p", { classe: `veredito${boa && !solido ? "" : " fora"}` }, boa && solido ? `O ${formula(solido)} precipita antes` : boa ? "Dá para titular" : fraca ? "Não dá para titular" : "Salto pequeno demais"),
      criar("p", {}, `log K′f = ${dec(cond.logKc)} neste meio. Na equivalência, ${solto < 1e-4 ? "menos de 0,0001" : n(solto, 2)}% do ${nm} está fora do complexo.`),
      numeros([
        ["Ponto de equivalência", `${n(ve, 4)} mL`], ["pM na equivalência", dec(pM(ve))], ["Salto de ±0,1%", `${dec(salto[1] - salto[0])} unidades`, `de pM ${dec(salto[0])} a ${dec(salto[1])}`],
        [`pM em ${semZero(lido)} mL`, dec(pM(lido))], [`log K do ${typeof metal === "string" ? `${nomeCurto(metal)}-EDTA` : "complexo"}`, dec(cond.logK), typeof metal === "string" ? `em I = ${semZero(meio.I)} mol/L` : "digitado"], meio.nh3 > 0 ? ["NH₃ livre", `${n(meio.nh3, 3)} mol/L`] : null
      ]),
      solido ? criar("p", { classe: "alerta" }, `Antes de adicionar o EDTA, o ${formula(solido)} precipitaria neste meio, e a curva abaixo não vale no começo. Baixe o pH, aumente o NH₃ se o metal formar amin-complexos, ou titule por retorno.`) : null,
      ind === undefined ? null : vInd === null ? criar("p", { classe: "alerta" }, "Com este log K′, o indicador não muda de cor durante a titulação.")
        : criar("p", { classe: Math.abs(vInd / ve - 1) > 0.001 ? "alerta" : "" }, `O indicador vira em pM ${dec(ind)}, com ${n(vInd, 4)} mL: erro de ${Math.abs(vInd / ve - 1) < 5e-6 ? "menos de 0,001" : n(100 * (vInd / ve - 1), 2)}%.`),
      metal === "Al" || metal === "Cr" ? criar("p", { classe: "limite" }, `O ${nm} reage devagar com o EDTA. Na prática, é titulado por retorno.`) : null,
      notaNH3(meio), criar("p", { classe: "limite" }, "O log K′ do indicador é a constante condicional do complexo metal-indicador em termos de metal livre: a cor muda no meio quando pM = log K′.")
    ].filter(Boolean));

    const fim = Math.max(ve * 1.8, Math.min(lido, ve * 4));
    const xs = [...new Set([...Array.from({ length: 241 }, (_, i) => fim * i / 240), ...Array.from({ length: 121 }, (_, i) => ve * (1 + Math.sign(i - 60) * 10 ** (-7 + 6 * Math.abs(i - 60) / 60))), ve])].filter(x => x <= fim).sort((a, b) => a - b);
    const ys = xs.map(pM);
    Grafico.montar(um("g-tit"), {
      eixoX: "EDTA adicionado (mL)", eixoY: `p${nomeCurto(metal)}`, x: [0, fim], y: [Math.min(Math.floor(Math.min(...ys)), 0), Math.ceil(Math.max(...ys) + 0.5)], series: [{ nome: "pM", xs, ys, traco: 0, largura: 2.4, inteira: true }],
      verticais: [{ x: ve, nome: `equivalência: ${n(ve, 4)} mL` }], horizontais: ind === undefined ? [] : [{ y: ind, nome: "indicador" }], pontos: lido <= fim ? [{ x: lido, y: pM(lido), nome: `${semZero(lido)} mL`, oco: true }] : [],
      leitura: x => ({ ys: [pM(x)], texto: `${n(x, 3)} mL\npM ${dec(pM(x))}` })
    });
    guardados.tit = [["EDTA (mL)", `p${nomeCurto(metal)}`], ...xs.map((x, i) => [x, ys[i]])];

    const temOH = typeof metal === "string";
    const [cmv, cyv] = [cm * vm / (vm + lido), cy * lido / (vm + lido)];
    const soltoV = Calculo.metalSolto(10 ** cond.logKc, cmv, cyv);
    um("passos-tit").replaceChildren(...[
      passo("EDTA na forma Y⁴⁻", "Só Y⁴⁻ entra na constante de formação. O resto está protonado.", `$\\alpha_{Y} = \\frac{[\\mathrm{Y⁴⁻}]}{[\\mathrm{EDTA}]_{livre}} = ${nt(10 ** cond.logAlfaY, 3)}`),
      temOH ? passo("Metal livre", `Parte do ${nm} sem EDTA está ligada a OH⁻${meio.nh3 > 0 && Dados.amonia[metal] ? " e a NH₃" : ""}.`, `$\\alpha_{M} = \\frac{[${simboloTex(metal)}]}{[M]_{\\text{sem EDTA}}} = ${nt(10 ** cond.logAlfaM, 3)}`) : null,
      passo("Constante condicional", cond.extra > 0.005 ? "O complexo também existe nas formas MHY e M(OH)Y, que aumentam um pouco a constante." : null, `$\\log K'_f = \\log K_f + \\log\\alpha_Y + \\log\\alpha_M${cond.extra > 0.005 ? " + \\log\\alpha_{MY}" : ""}`, `$\\log K'_f = ${nt(cond.logK, 4)} ${cond.logAlfaY < 0 ? "-" : "+"} ${nt(Math.abs(cond.logAlfaY), 3)} - ${nt(Math.abs(cond.logAlfaM), 3)}${cond.extra > 0.005 ? ` + ${nt(cond.extra, 3)}` : ""} = ${dec(cond.logKc)}`),
      passo("Ponto de equivalência", "O EDTA reage na proporção de 1 para 1 com qualquer metal.", `$V_{eq} = \\frac{C_M V_M}{C_Y} = \\frac{${nt(cm, 4)} \\times ${nt(vm, 4)}}{${nt(cy, 4)}} = ${nt(ve, 4)}\\,\\mathrm{mL}`),
      passo(`Em ${semZero(lido)} mL`, "Totais depois da diluição, e o metal sem EDTA (x) pela constante condicional.", `$C_M = ${nt(cmv, 4)} \\quad C_Y = ${nt(cyv, 4)}\\,\\mathrm{mol/L}`, `$K'_f = \\frac{C_M - x}{x\\,(C_Y - C_M + x)} \\Rightarrow x = ${nt(soltoV, 4)}\\,\\mathrm{mol/L}`, `$pM = -\\log(\\alpha_M\\,x) = ${dec(pM(lido))}`)
    ].filter(Boolean));
  }

  // ---- Espécies contra o pH
  const PHS = Array.from({ length: 281 }, (_, i) => i / 20);
  function especies() {
    const quadro = um("res-fra");
    quadro.replaceChildren();
    const que = um("ver-que").value;
    um("q-metal").hidden = que === "Y";
    const meio = lerMeio(que !== "Y");
    um("q-fra").hidden = !meio;
    if (!meio) return;
    const { metal, pH, I, nh3Em } = meio;
    const cond = Calculo.condicional(metal, meio);
    const arredonda = x => Math.min(280, Math.max(0, Math.round(x * 20)));
    if (que === "K") {
      const contas = PHS.map(p => Calculo.condicional(metal, { pH: p, I, nh3: nh3Em(p) }));
      const ys = contas.map(c => c.logKc);
      const melhor = ys.indexOf(Math.max(...ys));
      quadro.append(...[
        criar("p", { classe: "veredito" }, `log K′f = ${dec(cond.logKc)}`), criar("p", {}, `${simbolo(metal)} com EDTA em pH ${semZero(pH)}. O maior valor é ${dec(ys[melhor])}, em pH ${dec(PHS[melhor], 1)}.`),
        numeros([["log Kf", dec(cond.logK)], ["log αY⁴⁻", dec(cond.logAlfaY)], ["log αM", dec(Math.min(0, cond.logAlfaM))], ["log αMY", dec(cond.extra), "formas MHY e M(OH)Y"]]), notaNH3(meio)
      ].filter(Boolean));
      um("tit-fra").textContent = "Constante condicional contra o pH";
      const series = [{ nome: "log K′f", xs: PHS, ys, traco: 0 }];
      Grafico.montar(um("g-fra"), { eixoX: "pH", eixoY: "log K′f", x: [0, 14], y: [Math.floor(Math.min(0, ...ys)), Math.ceil(Math.max(9, ...ys) + 0.5)], series, horizontais: [{ y: 8, nome: "8: mínimo usual" }], pontos: [{ x: pH, y: cond.logKc, nome: "este pH" }],
        leitura: x => { const i = arredonda(x); return { ys: [ys[i]], texto: `pH ${dec(PHS[i], 1)}\nlog K′f = ${dec(ys[i])}` }; } });
      um("leg-fra").replaceChildren();
      um("txt-fra").textContent = "Em meio ácido, o EDTA está protonado e a constante cai. Em meio muito básico, o OH⁻ compete pelo metal.";
      guardados.fra = [["pH", "log K'f"], ...PHS.map((p, i) => [p, ys[i]])];
      return;
    }
    const conta = p => (que === "Y" ? Calculo.formasEDTA(p, I) : Calculo.formasMetal(metal, p, I, nh3Em(p))).formas;
    const todas = PHS.map(conta);
    const aqui = conta(pH);
    const rotulo = e => ion(e.nome, e.z);
    const ordem = aqui.map((e, i) => ({ ...e, i })).sort((a, b) => b.fracao - a.fracao);
    quadro.append(...[
      criar("p", { classe: "veredito" }, `${rotulo(ordem[0])}: ${fracaoTexto(ordem[0].fracao)}`), criar("p", {}, que === "Y" ? `É a forma mais comum do EDTA sem metal em pH ${semZero(pH)}. Y⁴⁻, a que reage com o metal, é ${fracaoTexto(aqui[0].fracao)} do total.` : `É a forma mais comum do metal sem EDTA em pH ${semZero(pH)}.`),
      tabela(["Forma", "Fração"], ordem.map(e => [rotulo(e), fracaoTexto(e.fracao)]), { nome: "Fração de cada forma" }), que === "M" ? notaNH3(meio) : null
    ].filter(Boolean));
    um("tit-fra").textContent = "Formas contra o pH";
    const visiveis = aqui.map((_, i) => i).filter(i => Math.max(...todas.map(t => t[i].fracao)) > 0.01);
    const series = visiveis.map((i, k) => ({ nome: rotulo(aqui[i]), xs: PHS, ys: todas.map(t => t[i].fracao), traco: k }));
    Grafico.montar(um("g-fra"), { eixoX: "pH", eixoY: "Fração", x: [0, 14], y: [0, 1.04], series, verticais: [{ x: pH, nome: `pH ${semZero(pH)}` }],
      leitura: x => { const k = arredonda(x); const pontos = series.filter(s => s.ys[k] > 0.005); return { ys: pontos.map(s => s.ys[k]), texto: [`pH ${dec(PHS[k], 1)}`, ...pontos.map(s => `${s.nome}: ${n(100 * s.ys[k], 2)}%`)].join("\n") }; } });
    um("leg-fra").replaceChildren(Grafico.legenda(series));
    um("txt-fra").textContent = que === "Y" ? "Formas que nunca passam de 1% ficam só na tabela." : "Só o que está dissolvido: o gráfico não mostra o hidróxido sólido, que pode aparecer antes. Formas que nunca passam de 1% ficam só na tabela.";
    guardados.fra = [["pH", ...aqui.map(rotulo)], ...PHS.map((p, k) => [p, ...todas[k].map(e => e.fracao)])];
  }

  // ---- Que metais dá para titular
  function quais() {
    const quadro = um("res-qua");
    quadro.replaceChildren();
    um("q-metal").hidden = true;
    const meio = lerMeio(false);
    const minimo = lerCampo("minimo", { nome: "o log K′", min: 1, max: 20 });
    const cm = lerCampo("cq", { nome: "a concentração", min: 0, max: 1, aberto: true });
    const pronto = meio && minimo !== null && cm !== null;
    um("q-escala").hidden = um("txt-criterio").hidden = !pronto;
    if (!pronto) return;
    um("txt-criterio").textContent = `8 é o valor mais usado. Com log K′f = ${semZero(minimo)} e esta concentração, sobra ${n(100 * Calculo.metalSolto(10 ** minimo, cm, cm) / cm, 2)}% do metal fora do complexo na equivalência.`;
    const { pH, I, nh3 } = meio;
    const linhas = Object.keys(Dados.metais).map(metal => {
      const cond = Calculo.condicional(metal, { pH, I, nh3 });
      return { metal, cond, faixa: Calculo.faixaPH(metal, { I, minimo, nh3: 0 }), serve: cond.logKc >= minimo, solido: Calculo.precipita(metal, cond, { cm, pH, I }), limite: Calculo.pHdoHidroxido(metal, cm, I) };
    }).sort((a, b) => b.cond.logKc - a.cond.logKc);
    const bons = linhas.filter(l => l.serve && !l.solido);
    quadro.append(
      criar("p", { classe: "veredito" }, bons.length ? bons.map(l => simbolo(l.metal)).join(", ") : "Nenhum da lista"),
      criar("p", {}, `${bons.length === 1 ? "É o metal que dá" : "São os metais que dão"} para titular direto em pH ${semZero(pH)}${nh3 > 0 ? ` com NH₃ livre de ${n(nh3, 2)} mol/L` : ""}. Se houver mais de um na amostra, o EDTA titula a soma.`),
      tabela(["Metal", "log K′f", "Neste pH"], linhas.map(l => ({ classe: l.serve && !l.solido ? "escolhida" : "", celulas: [simbolo(l.metal), dec(l.cond.logKc), l.serve ? l.solido ? `${formula(l.solido)} precipita` : "titula" : "constante baixa"] })), { nome: "Metais neste pH" })
    );
    const pc = x => `${100 * x / 14}%`;
    const itens = [...linhas].sort((a, b) => (a.faixa?.de ?? 99) - (b.faixa?.de ?? 99)).flatMap(l => {
      const trilho = criar("div", { classe: "trilho", role: "img", "aria-label": l.faixa ? `de pH ${dec(l.faixa.de, 1)} a ${dec(l.faixa.ate, 1)}${l.limite !== null && l.limite < l.faixa.ate ? `, com o hidróxido a partir de ${dec(l.limite, 1)}` : ""}` : "constante baixa em todo pH" });
      if (l.faixa) {
        const corte = Math.min(l.faixa.ate, Math.max(l.faixa.de, l.limite ?? 99));
        if (corte > l.faixa.de) trilho.append(criar("i", { style: `left:${pc(l.faixa.de)};width:${pc(corte - l.faixa.de)}` }));
        if (l.faixa.ate > corte) trilho.append(criar("i", { classe: "risco", style: `left:${pc(corte)};width:${pc(l.faixa.ate - corte)}` }));
      }
      trilho.append(criar("u", { style: `left:calc(${pc(pH)} - 1px)` }));
      return [criar("b", { classe: l.serve && !l.solido ? "serve" : "" }, simbolo(l.metal)), trilho];
    });
    um("escala").replaceChildren(criar("div", { classe: "escala" }, itens, criar("span", {}, "pH"), criar("div", { classe: "regua" }, [0, 2, 4, 6, 8, 10, 12, 14].map(x => criar("span", { style: `left:${pc(x)}` }, String(x))))), nh3 > 0 ? criar("p", { classe: "limite" }, "As barras não contam o NH₃. A tabela acima conta.") : "");
  }

  // ---- Resultado da titulação
  function resultado() {
    const quadro = um("res-dur");
    quadro.replaceChildren();
    const alvo = um("alvo").value;
    const [umMetal, duas, retorno] = [alvo === "metal" || alvo === "retorno", alvo === "camg", alvo === "retorno"];
    um("c-dmetal").hidden = !umMetal;
    um("c-dv2").hidden = !duas && !retorno;
    um("c-dcr").hidden = !retorno;
    um("r-dv1").textContent = duas ? "EDTA em pH 10, Ca + Mg (mL)" : retorno ? "EDTA colocado em excesso (mL)" : "EDTA gasto (mL)";
    um("r-dv2").textContent = duas ? "EDTA em pH 12 a 13, só Ca (mL)" : "Metal gasto no retorno (mL)";
    const pos = (id, nome, max) => lerCampo(id, { nome, min: 0, max, aberto: true });
    const [c, va, f] = [pos("d-c", "a concentração", 1), pos("d-va", "o volume", 1e6), pos("d-f", "o fator", 1e9)];
    const [v1, b] = [lerCampo("d-v1", { nome: "o volume", min: 0, max: 1e6 }), lerCampo("d-b", { nome: "o volume", min: 0, max: 1e6 })];
    const v2 = duas || retorno ? lerCampo("d-v2", { nome: "o volume", min: 0, max: 1e6 }) : 0;
    const cr = retorno ? pos("d-cr", "a concentração", 1) : 0;
    um("q-pdur").hidden = true;
    if ([c, va, f, v1, b, v2, cr].includes(null)) return;
    if (!retorno && b > v1) { avisar(um("d-b"), "O branco não pode ser maior que o volume gasto."); return; }
    if (duas && v2 > v1) { avisar(um("d-v2"), "Só o cálcio não pode gastar mais que cálcio e magnésio juntos."); return; }
    if (duas && b > v2) { avisar(um("d-b"), "O branco não pode ser maior que o volume gasto."); return; }
    const mmol = retorno ? c * v1 - cr * (v2 + b) : c * (v1 - b);
    if (mmol < 0) { avisar(um("d-v2"), "O retorno gastou mais metal do que o EDTA colocado."); return; }
    um("q-pdur").hidden = false;
    const conc = mmol / va * f;
    const mg = (mol, metal) => `${n(mol * Dados.massas[metal] * 1000, 4)} mg/L`;
    const passos = [retorno ? passo("EDTA que ficou com o metal", "O branco, se houver, entra no volume do retorno.", `$n = C_Y V_Y - C_R V_R = ${nt(c, 4)} \\times ${nt(v1, 4)} - ${nt(cr, 4)} \\times ${nt(v2 + b, 4)} = ${nt(mmol, 4)}\\,\\mathrm{mmol}`)
      : passo(duas ? "Ca²⁺ e Mg²⁺ juntos" : "EDTA que reagiu", `$n = C_Y\\,(V - V_{branco}) = ${nt(c, 4)} \\times (${nt(v1, 4)} - ${nt(b, 4)}) = ${nt(mmol, 4)}\\,\\mathrm{mmol}`),
    passo("Concentração", "Um EDTA para cada metal.", `$C = \\frac{n}{V_a}${f !== 1 ? "\\,f" : ""} = \\frac{${nt(mmol, 4)}}{${nt(va, 4)}}${f !== 1 ? ` \\times ${nt(f, 4)}` : ""} = ${nt(conc, 4)}\\,\\mathrm{mol/L}`)];
    if (umMetal) {
      const metal = um("d-metal").value;
      quadro.append(criar("p", { classe: "veredito" }, `${n(conc, 4)} mol/L`), criar("p", {}, `${simbolo(metal)} na amostra original.`), numeros([["Em massa", mg(conc, metal)], ["Quantidade titulada", `${n(mmol, 4)} mmol`], ["Massa titulada", `${n(mmol * Dados.massas[metal], 4)} mg`]]));
      passos.push(passo("Em massa", `$${nt(conc, 4)} \\times ${nt(Dados.massas[metal], 5)} \\times 1000 = ${nt(conc * Dados.massas[metal] * 1000, 4)}\\,\\mathrm{mg/L}`));
    } else {
      const d = Calculo.dureza(conc);
      // Limites do USGS, em números inteiros: 60, 120 e 180 mg/L.
      const classe = Math.round(d) <= 60 ? "mole" : Math.round(d) <= 120 ? "moderadamente dura" : Math.round(d) <= 180 ? "dura" : "muito dura";
      const ca = duas ? c * (v2 - b) / va * f : 0;
      quadro.append(criar("p", { classe: "veredito" }, `${n(d, 4)} mg/L de CaCO₃`), criar("p", {}, `Água ${classe}, na classificação do USGS.`),
        numeros([["Ca²⁺ + Mg²⁺", `${n(conc, 4)} mol/L`], duas ? ["Ca²⁺", mg(ca, "Ca"), `${n(ca, 4)} mol/L`] : null, duas ? ["Mg²⁺", mg(conc - ca, "Mg"), `${n(conc - ca, 4)} mol/L`] : null]),
        criar("p", { classe: "limite" }, duas ? "Em pH 12 a 13, o Mg²⁺ precipita como Mg(OH)₂ e o EDTA titula só o cálcio." : "Titulação em pH 10. A dureza conta o Ca²⁺ e o Mg²⁺ como se tudo fosse CaCO₃."));
      if (duas) passos.push(passo("Cálcio, pela segunda titulação", `$C_{Ca} = \\frac{${nt(c, 4)} \\times (${nt(v2, 4)} - ${nt(b, 4)})}{${nt(va, 4)}}${f !== 1 ? ` \\times ${nt(f, 4)}` : ""} = ${nt(ca, 4)}\\,\\mathrm{mol/L}`), passo("Magnésio, pela diferença", `$C_{Mg} = ${nt(conc, 4)} - ${nt(ca, 4)} = ${nt(conc - ca, 4)}\\,\\mathrm{mol/L}`));
      passos.push(passo("Dureza como CaCO₃", `$${nt(conc, 4)} \\times 100,086 \\times 1000 = ${nt(d, 4)}\\,\\mathrm{mg/L}`));
    }
    um("passos-dur").replaceChildren(...passos);
  }

  const atualizar = () => ({ "aba-tit": titulacao, "aba-fra": especies, "aba-qua": quais, "aba-dur": resultado })[aba]();
  const logo = Comum.depois(atualizar);
  Comum.abas(document.querySelector(".abas"), nova => {
    aba = nova;
    // O quadro do meio é um só e acompanha a aba, com o que já foi digitado.
    const lado = { "aba-tit": "lado-tit", "aba-fra": "lado-fra", "aba-qua": "lado-qua" }[nova];
    if (lado) { um(lado).prepend(um("meio")); um("q-metal").hidden = false; }
    atualizar();
  });
  const porNome = Object.keys(Dados.metais).sort((a, b) => Dados.metais[a][2].localeCompare(Dados.metais[b][2], "pt-BR"));
  const opcoes = () => porNome.map(m => criar("option", { value: m }, `${simbolo(m)}, ${Dados.metais[m][2]}`));
  um("metal").append(...opcoes(), criar("option", { value: PROPRIO }, "Outro metal: digitar o log Kf"));
  um("d-metal").append(...opcoes());
  um("metal").value = um("d-metal").value = "Ca";
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
    form.addEventListener("input", logo);
  });
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv-tit").addEventListener("click", () => Comum.csv("titulacao-com-edta.csv", guardados.tit));
  um("csv-fra").addEventListener("click", () => Comum.csv("especies-e-ph.csv", guardados.fra));
  um("svg-tit").addEventListener("click", () => Comum.svg("titulacao-com-edta.svg", um("g-tit")));
  um("svg-fra").addEventListener("click", () => Comum.svg("especies-e-ph.svg", um("g-fra")));
  atualizar();
})();
