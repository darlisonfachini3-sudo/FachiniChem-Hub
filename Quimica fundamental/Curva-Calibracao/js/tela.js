(() => {
  const { um, criar, lerCampo, avisar, n, nt, numeros, passo, maisMenos, maisMenosTex } = Comum;
  const unidadeDe = id => um(id).value.trim();
  const com = (texto, unidade) => unidade ? `${texto} ${unidade}` : texto;
  const porcento = x => x.toFixed(1).replace(".", ",").replace(/,0$/, "");
  const pValor = p => p < 0.001 ? "p < 0,001" : `p = ${n(p, 2)}`;
  const limpaTex = texto => `\\,\\text{${texto.replace(/[\\{}$]/g, "")}}`;
  let aba = "aba-cur";
  const guardados = {};

  const EXEMPLOS = [
    { nome: "Seis padrões, três leituras da amostra (Harvey)", pontos: "0\t0\n0,1\t12,36\n0,2\t24,83\n0,3\t35,91\n0,4\t48,79\n0,5\t60,42", amostra: "29,32 29,16 29,51" },
    { nome: "O mesmo, com o desvio de cada padrão", peso: "coluna", pontos: "0\t0\t0,02\n0,1\t12,36\t0,02\n0,2\t24,83\t0,07\n0,3\t35,91\t0,13\n0,4\t48,79\t0,22\n0,5\t60,42\t0,33", amostra: "29,32 29,16 29,51" },
    { nome: "Cobre por absorbância, em mol/L (Harvey)", unidade: "mol/L", abs: true, pontos: "0\t0\n1,55e-3\t0,050\n3,16e-3\t0,093\n4,74e-3\t0,143\n6,34e-3\t0,188\n7,92e-3\t0,236", amostra: "0,114" },
    { nome: "Três leituras por padrão (dados inventados)", pontos: "1\t0,102\t0,105\t0,101\n2\t0,207\t0,203\t0,209\n4\t0,411\t0,402\t0,415\n6\t0,604\t0,617\t0,611\n8\t0,822\t0,806\t0,815", amostra: "0,350 0,355" },
    { nome: "Resposta que entorta no fim (dados inventados)", pontos: "0\t0,001\n2\t0,262\n4\t0,518\n6\t0,752\n8\t0,961\n10\t1,138", amostra: "0,600" }
  ];
  function usar(exemplo) {
    um("pontos").value = exemplo.pontos;
    um("amostra").value = exemplo.amostra;
    um("peso").value = exemplo.peso || "1";
    um("unidade").value = exemplo.unidade || "mg/L";
    um("eh-abs").checked = Boolean(exemplo.abs);
    um("conv").value = exemplo.abs ? "1" : "g1e-3";
    um("origem").checked = false;
    um("diluicao").value = "1";
    um("base-lod").value = "sb";
  }

  const limitesDe = (valores, folga = 0.06) => {
    let [menor, maior] = [Math.min(...valores), Math.max(...valores)];
    const sobra = (maior - menor || Math.abs(maior) || 1) * folga;
    return [menor - sobra, maior + sobra];
  };
  const faixaReta = (reta, x, t) => t * reta.sy * Math.sqrt(reta.origem ? x ** 2 / reta.Sx2 : 1 / reta.n + (x - reta.xm) ** 2 / reta.Sxx);
  function serieReta(reta, de, ate, t) {
    const xs = Array.from({ length: 81 }, (_, i) => de + (ate - de) * i / 80);
    const y = x => reta.a * x + reta.b;
    return [{ nome: "reta", xs, ys: xs.map(y), traco: 0 }, ...(t ? [1, -1].map(s => ({ nome: "faixa", xs, ys: xs.map(x => y(x) + s * faixaReta(reta, x, t)), traco: 2, largura: 1.3 })) : [])];
  }

  function curva() {
    const quadro = um("res-cur");
    quadro.replaceChildren();
    um("campo-branco").hidden = um("base-lod").value !== "branco";
    um("campos-abs").hidden = !um("eh-abs").checked;
    um("campo-mm").hidden = !um("conv").value.startsWith("g");
    const origem = um("origem").checked;
    um("base-lod").options[0].disabled = origem;
    if (origem && um("base-lod").value === "sb") um("base-lod").value = "sy";
    const un = unidadeDe("unidade");
    const conf = Number(um("conf").value);
    const { linhas, erro } = Calculo.lerTabela(um("pontos").value);
    let reta = null;
    let falha = erro;
    if (!falha) try { reta = Calculo.ajustar(linhas, { origem, peso: um("peso").value }); } catch (motivo) { if (typeof motivo !== "string") throw motivo; falha = motivo; }
    if (reta && !reta.a) { falha = "A reta saiu sem inclinação: o sinal não muda com a concentração."; reta = null; }
    avisar(um("pontos"), falha);
    um("resto-cur").hidden = !reta;
    const fator = lerCampo("diluicao", { nome: "o fator", min: 0, max: 1e9, aberto: true });
    const lido = um("amostra").value.trim() ? Calculo.lerLista(um("amostra").value) : { valores: [], erro: "" };
    avisar(um("amostra"), lido.erro);
    const brancos = um("base-lod").value === "branco" ? Calculo.lerLista(um("brancos").value) : null;
    if (brancos) {
      const aviso = brancos.erro && um("brancos").value.trim() ? brancos.erro : brancos.valores.length < 3 ? "Digite pelo menos três leituras. Dez é o mais comum." : "";
      avisar(um("brancos"), aviso);
      if (aviso) brancos.valores = [];
    }
    if (!reta) return;
    const t = Estatistica.tDe(conf, reta.gl);
    const inv = lido.valores.length && fator !== null ? Calculo.inverso(reta, lido.valores, conf) : null;
    const valido = inv && Number.isFinite(inv.s);
    const fora = inv && (inv.x < reta.menor || inv.x > reta.maior);
    const s = { sb: reta.sb, sy: reta.sy, branco: brancos?.valores.length ? Estatistica.desvio(brancos.valores) : NaN }[um("base-lod").value];
    const lim = Number.isFinite(s) ? Calculo.limites(reta, s) : null;
    const conta = `y = ${n(reta.a, 4)} x${origem ? "" : ` ${reta.b < 0 ? "−" : "+"} ${n(Math.abs(reta.b), 3)}`}`;

    const alertas = [];
    if (fora) alertas.push("A amostra está fora da faixa dos padrões. Dilua a amostra ou prepare outros padrões: fora da faixa, nada garante que a resposta continua reta.");
    if (inv && !valido) alertas.push("Com este peso, não dá para calcular a incerteza de uma concentração zero ou negativa.");
    if (lim && inv && inv.x < lim.loq && inv.x >= reta.menor) alertas.push(inv.x < lim.lod ? "A concentração medida está abaixo do limite de detecção." : "A concentração medida está abaixo do limite de quantificação.");
    if (reta.curvo && reta.curvo.p < 0.05) alertas.push(`Os pontos mostram curvatura (${pValor(reta.curvo.p)} para um termo em x²). A reta pode não servir em toda a faixa.`);
    if (reta.niveis < 5) alertas.push(`Só ${reta.niveis} ${reta.niveis === 1 ? "concentração" : "concentrações"}. A ICH Q2 pede pelo menos cinco para avaliar a linearidade.`);
    if (um("eh-abs").checked && Math.max(...reta.pontos.map(p => p.y)) > 2) alertas.push("Há absorbâncias acima de 2. Poucos aparelhos são confiáveis aí, por causa da luz espúria.");

    let eps = null;
    if (um("eh-abs").checked) {
      const caminho = lerCampo("caminho", { nome: "o caminho óptico", min: 0, max: 100, aberto: true });
      const emMassa = um("conv").value.startsWith("g");
      const mm = emMassa ? um("mm").value.trim() ? lerCampo("mm", { nome: "a massa molar", min: 1, max: 1e6 }) : null : 1;
      const molar = Number(um("conv").value.replace("g", ""));
      if (caminho && mm) eps = { v: reta.a / caminho / molar * mm, s: reta.sa / caminho / molar * mm, caminho };
    }
    quadro.append(...[
      inv ? criar("p", { classe: `veredito${fora || !valido ? " fora" : ""}` }, com(valido ? maisMenos(inv.x * fator, inv.ic * fator) : n(inv.x * fator, 4), un)) : criar("p", { classe: "veredito" }, conta),
      inv ? criar("p", {}, `Concentração na amostra${fator !== 1 ? `, já com a diluição de ${n(fator, 4).replace(/,0+$/, "")} vezes` : ""}${valido ? `, com ${100 * conf}% de confiança` : ""}.`) : criar("p", {}, "Digite o sinal da amostra para calcular a concentração dela."),
      numeros([
        inv ? ["Reta", conta] : null,
        ["Inclinação", maisMenos(reta.a, t * reta.sa), `± ${100 * conf}% de confiança`],
        origem ? null : ["Coeficiente linear", maisMenos(reta.b, t * reta.sb), `± ${100 * conf}% de confiança`],
        origem ? null : ["r²", reta.r2 > 0.99999 && reta.r2 < 1 ? "> 0,99999" : reta.r2.toFixed(5).replace(".", ",").replace("-", "−")],
        ["Desvio da reta (s y/x)", n(reta.sy, 3), `${reta.n} leituras, ${reta.gl} ${reta.gl === 1 ? "grau" : "graus"} de liberdade`],
        valido ? ["Desvio padrão da amostra", com(n(inv.s * fator, 2), un), `${porcento(100 * inv.s / Math.abs(inv.x || 1))}% do valor`] : null,
        lim ? ["Limite de detecção", com(n(lim.lod, 2), un), "3,3 s/a, na solução medida"] : null,
        lim ? ["Limite de quantificação", com(n(lim.loq, 2), un), "10 s/a, na solução medida"] : null,
        eps ? ["Absortividade molar", `${n(eps.v, 4)} L mol⁻¹ cm⁻¹`] : null
      ]),
      !origem && t * reta.sb < Math.abs(reta.b) ? criar("p", { classe: "limite" }, "O coeficiente linear é diferente de zero nesta confiança. Não force a reta pela origem.") : null,
      ...alertas.map(texto => criar("p", { classe: "alerta" }, texto))
    ].filter(Boolean));

    const extremos = [Math.min(0, reta.menor), reta.maior, ...(inv && Math.abs(inv.x) < 3 * Math.max(Math.abs(reta.maior), 1e-300) ? [inv.x] : [])];
    const eixo = limitesDe(extremos, 0.04);
    const series = serieReta(reta, ...eixo, t);
    Grafico.montar(um("g-reta"), {
      eixoX: com("Concentração", un && `(${un})`), eixoY: "Sinal", x: eixo, y: limitesDe([...reta.pontos.map(p => p.y), ...(extremos.length > 2 ? [inv.y] : []), ...series[0].ys]), series,
      pontos: [...reta.pontos.map(p => ({ x: p.x, y: p.y, cor: "texto" })), ...(extremos.length > 2 ? [{ x: inv.x, y: inv.y, nome: "amostra", oco: true }] : [])],
      leitura: x => ({ ys: [reta.a * x + reta.b], texto: `${com(n(x, 3), un)}\nsinal ${n(reta.a * x + reta.b, 4)}` })
    });
    const pior = Math.max(...reta.pontos.map(p => Math.abs(p.r)), reta.sy, 1e-300) * 1.25;
    Grafico.montar(um("g-res"), { altura: 240, eixoX: com("Concentração", un && `(${un})`), eixoY: "Resíduo", x: eixo, y: [-pior, pior], horizontais: [{ y: 0, cor: "texto" }], pontos: reta.pontos.map(p => ({ x: p.x, y: p.r })) });
    um("txt-res").textContent = reta.curvo ? `Teste de curvatura: ${pValor(reta.curvo.p)}. ${reta.curvo.p < 0.05 ? "Há sinal de curva." : "Não há sinal claro de curva com estes pontos."}` : "São precisas três concentrações e mais pontos para testar se há curvatura.";
    guardados.cur = [[`Concentração (${un})`, "Sinal", "Peso", "Calculado", "Resíduo"], ...reta.pontos.map(p => [p.x, p.y, p.w, reta.a * p.x + reta.b, p.r]), [], ["Inclinação", reta.a, "s", reta.sa], ["Coeficiente linear", reta.b, "s", reta.sb], ["s y/x", reta.sy], ...(valido ? [["Amostra", inv.x * fator, "IC", inv.ic * fator]] : [])];

    const comPeso = um("peso").value !== "1";
    const w = comPeso ? "w_i" : "";
    um("passos-cur").replaceChildren(...[
      comPeso ? passo("Pesos", "Cada ponto entra com o seu peso. A soma dos pesos é igual ao número de pontos.", "$\\bar{x} = \\frac{\\sum w_i x_i}{n} \\quad \\bar{y} = \\frac{\\sum w_i y_i}{n}") : null,
      passo("Inclinação", origem ? `$a = \\frac{\\sum ${w} x_i y_i}{\\sum ${w} x_i^2} = ${nt(reta.a, 5)}` : `$a = \\frac{\\sum ${w}(x_i - \\bar{x})(y_i - \\bar{y})}{\\sum ${w}(x_i - \\bar{x})^2} = ${nt(reta.a, 5)}`),
      origem ? null : passo("Coeficiente linear", `$b = \\bar{y} - a\\,\\bar{x} = ${nt(reta.ym, 5)} - ${nt(reta.a, 5)} \\times ${nt(reta.xm, 5)} = ${nt(reta.b, 4)}`),
      passo("Desvio da reta", `$s_{y/x} = \\sqrt{\\frac{\\sum ${w}(y_i - a x_i${origem ? "" : " - b"})^2}{n - ${origem ? 1 : 2}}} = ${nt(reta.sy, 4)}`),
      inv ? passo("Concentração da amostra", `$x_0 = \\frac{\\bar{y}_0${origem ? "" : " - b"}}{a} = \\frac{${nt(inv.y, 5)}${origem ? "" : ` ${reta.b < 0 ? "+" : "-"} ${nt(Math.abs(reta.b), 4)}`}}{${nt(reta.a, 5)}} = ${nt(inv.x, 4)}${un ? limpaTex(un) : ""}`) : null,
      valido ? passo("Incerteza da amostra", `m = ${inv.m} ${inv.m === 1 ? "leitura" : "leituras"} da amostra e n = ${reta.n} da reta.`,
        origem ? `$s_{x_0} = \\frac{s_{y/x}}{a}\\sqrt{\\frac{1}{m${comPeso ? " w_0" : ""}} + \\frac{x_0^2}{\\sum ${w} x_i^2}} = ${nt(inv.s, 3)}` : `$s_{x_0} = \\frac{s_{y/x}}{a}\\sqrt{\\frac{1}{m${comPeso ? " w_0" : ""}} + \\frac{1}{n} + \\frac{(\\bar{y}_0 - \\bar{y})^2}{a^2 \\sum ${w}(x_i - \\bar{x})^2}} = ${nt(inv.s, 3)}`,
        `$x_0 \\pm t\\,s_{x_0} \\quad t = ${nt(inv.t, 4)} \\quad ${maisMenosTex(inv.x, inv.ic)}`, fator !== 1 ? `$${maisMenosTex(inv.x, inv.ic)} \\quad \\times ${nt(fator, 4)} = ${maisMenosTex(inv.x * fator, inv.ic * fator)}` : null) : null,
      lim ? passo("Limites", `$LOD = \\frac{3,3\\,s}{a} = ${nt(lim.lod, 2)} \\quad LOQ = \\frac{10\\,s}{a} = ${nt(lim.loq, 2)} \\quad s = ${nt(lim.s, 3)}`) : null
    ].filter(Boolean));
  }

  function adicao() {
    const quadro = um("res-adi");
    quadro.replaceChildren();
    const modo = um("modo").value;
    um("r-v").textContent = modo === "igual" ? "Volume final (mL)" : "Volume inicial no recipiente (mL)";
    const un = unidadeDe("un-adi");
    const conf = Number(um("conf-adi").value);
    const campo = (id, nome) => lerCampo(id, { nome, min: 0, max: 1e6, aberto: true });
    const [cp, va, v] = [campo("cp", "a concentração"), campo("va", "o volume"), campo("v", "o volume")];
    const { linhas, erro } = Calculo.lerTabela(um("adicoes").value);
    let r = null;
    let falha = erro || (linhas.some(([x]) => x < 0) ? "O volume de padrão não pode ser negativo." : "");
    if (v !== null && va !== null && v < va) avisar(um("v"), "Não pode ser menor que o volume de amostra.");
    else if (!falha && modo === "igual" && v !== null && va !== null && linhas.some(([x]) => x + va > v * (1 + 1e-9))) falha = "Amostra e padrão juntos passam do volume final do balão.";
    if (!falha && cp !== null && va !== null && v !== null && v >= va) try { r = Calculo.adicao(linhas, { modo, cp, va, v }, conf); } catch (motivo) { if (typeof motivo !== "string") throw motivo; falha = motivo; }
    if (r && !(r.reta.a > 0)) { falha = "O sinal precisa crescer com o padrão adicionado."; r = null; }
    avisar(um("adicoes"), falha);
    um("resto-adi").hidden = !r;
    if (!r) return;
    const { reta } = r;
    quadro.append(...[
      criar("p", { classe: `veredito${r.c <= 0 ? " fora" : ""}` }, com(maisMenos(r.c, r.ic), un)),
      criar("p", {}, `Concentração na amostra original, com ${100 * conf}% de confiança.`),
      numeros([
        ["No recipiente, sem padrão", com(n(r.x0, 4), un)], ["Desvio padrão", com(n(r.s, 2), un), r.c > 0 ? `${porcento(100 * r.s / r.c)}% do valor` : undefined],
        ["Inclinação", maisMenos(reta.a, r.t * reta.sa)], ["Coeficiente linear", maisMenos(reta.b, r.t * reta.sb)], ["r²", reta.r2.toFixed(5).replace(".", ",")]
      ]),
      r.c <= 0 ? criar("p", { classe: "alerta" }, "A reta corta o eixo do lado errado: não há sinal da amostra acima de zero. Confira o branco.") : null,
      r.x0 > 0 && reta.maior < r.x0 ? criar("p", { classe: "alerta" }, "As adições são pequenas perto do que já havia na amostra, e a extrapolação fica incerta. O ideal é adicionar de uma a três vezes a concentração da amostra.") : null,
      reta.curvo?.p < 0.05 ? criar("p", { classe: "alerta" }, `Os pontos mostram curvatura (${pValor(reta.curvo.p)}). A extrapolação só vale se a resposta for reta até zero.`) : null,
      reta.niveis < 4 ? criar("p", { classe: "limite" }, "Com poucas adições, o intervalo fica largo. Quatro ou mais é melhor.") : null,
      criar("p", { classe: "limite" }, "A adição de padrão corrige a matriz que muda a inclinação. Ela não corrige um branco diferente de zero: desconte-o antes.")
    ].filter(Boolean));
    const eixo = limitesDe([Math.min(0, -r.x0 * 1.1), reta.maior], 0.04);
    const series = serieReta(reta, ...eixo, r.t);
    Grafico.montar(um("g-adi"), {
      eixoX: com("Padrão adicionado, no recipiente", un && `(${un})`), eixoY: modo === "igual" ? "Sinal" : "Sinal corrigido pelo volume", x: eixo, y: limitesDe([0, ...reta.pontos.map(p => p.y), ...series[0].ys]), series,
      horizontais: [{ y: 0, cor: "texto" }], verticais: [{ x: 0 }], pontos: [...reta.pontos.map(p => ({ x: p.x, y: p.y, cor: "texto" })), { x: -r.x0, y: 0, nome: n(-r.x0, 3), oco: true }],
      leitura: x => ({ ys: [reta.a * x + reta.b], texto: `${com(n(x, 3), un)}\nsinal ${n(reta.a * x + reta.b, 4)}` })
    });
    guardados.adi = [[`Padrão adicionado (${un})`, "Sinal usado", "Calculado"], ...reta.pontos.map(p => [p.x, p.y, reta.a * p.x + reta.b]), [], ["Amostra", r.c, "IC", r.ic]];
    um("passos-adi").replaceChildren(
      passo("Concentração adicionada", modo === "igual" ? "Cada volume de padrão, diluído até o volume final." : "Tudo é referido ao volume inicial, e o sinal é multiplicado pela diluição que o padrão causou.",
        `$x = \\frac{C_p V_p}{${modo === "igual" ? "V_f" : "V_0"}} = \\frac{${nt(cp, 4)}}{${nt(v, 4)}}\\,V_p`, modo === "igual" ? null : "$y = S\\,\\frac{V_0 + V_p}{V_0}"),
      passo("Reta", `$y = ${nt(reta.a, 5)}\\,x ${reta.b < 0 ? "-" : "+"} ${nt(Math.abs(reta.b), 5)} \\quad s_{y/x} = ${nt(reta.sy, 3)}`),
      passo("Onde o sinal seria zero", `$x_0 = \\frac{b}{a} = ${nt(r.x0, 4)}`, `$s_{x_0} = \\frac{s_{y/x}}{a}\\sqrt{\\frac{1}{n} + \\frac{\\bar{y}^2}{a^2\\sum(x_i - \\bar{x})^2}} = ${nt(r.s0, 3)}`),
      passo("De volta à amostra", `$C = x_0\\,\\frac{${modo === "igual" ? "V_f" : "V_0"}}{V_a} = ${nt(r.x0, 4)} \\times \\frac{${nt(v, 4)}}{${nt(va, 4)}} = ${nt(r.c, 4)}`, `$C \\pm t\\,s \\quad t = ${nt(r.t, 4)} \\quad ${maisMenosTex(r.c, r.ic)}`)
    );
  }

  function beer() {
    const quadro = um("res-beer");
    quadro.replaceChildren();
    const falta = um("falta").value;
    const emT = um("tipo-A").value === "T";
    um("c-A").hidden = um("c-vA").hidden = falta === "A";
    for (const k of ["e", "b", "c"]) um(`c-${k}`).hidden = falta === k;
    const ler = {
      A: () => { const v = emT ? lerCampo("b-A", { nome: "a transmitância", min: 0, max: 100, aberto: true }) : lerCampo("b-A", { nome: "a absorbância", min: 0, max: 10 }); return v === null ? null : emT ? Calculo.absorbancia(v) : v; },
      e: () => lerCampo("b-e", { nome: "a absortividade", min: 0, max: 1e7, aberto: true }),
      b: () => lerCampo("b-b", { nome: "o caminho óptico", min: 0, max: 1000, aberto: true }),
      c: () => lerCampo("b-c", { nome: "a concentração", min: 0, max: 100, aberto: true })
    };
    const dados = Object.fromEntries(["A", "e", "b", "c"].map(k => [k, k === falta ? NaN : ler[k]()]));
    const mm = um("b-mm").value.trim() ? lerCampo("b-mm", { nome: "a massa molar", min: 1, max: 1e6 }) : undefined;
    const espuria = lerCampo("b-esp", { nome: "a luz espúria", min: 0, max: 50 });
    const pronto = !Object.values(dados).includes(null) && mm !== null && espuria !== null;
    um("q-beer").hidden = um("q-pbeer").hidden = !pronto;
    if (!pronto) return;
    dados[falta] = Calculo.beer(falta, dados);
    const { A, e, b, c } = dados;
    if (falta !== "A" && A === 0 && falta !== "c") { um("q-beer").hidden = um("q-pbeer").hidden = true; quadro.append(criar("p", {}, "Com absorbância zero, não dá para calcular este valor.")); return; }
    const UN = { A: "", e: "L mol⁻¹ cm⁻¹", b: "cm", c: "mol/L" };
    const LETRA = { A: "A", e: "ε", b: "b", c: "c" };
    quadro.append(...[
      criar("p", { classe: "veredito" }, `${LETRA[falta]} = ${com(n(dados[falta], 4), UN[falta])}`),
      numeros([["Absorbância", n(A, 4)], ["Transmitância", `${n(Calculo.transmitancia(A), 4)}%`], ["Concentração", `${n(c, 4)} mol/L`], mm ? ["Em massa", `${n(c * mm * 1000, 4)} mg/L`] : null]),
      A > 2 ? criar("p", { classe: "alerta" }, "Absorbância acima de 2: passa menos de 1% da luz, e poucos aparelhos medem bem aí.") : A < 0.1 ? criar("p", { classe: "limite" }, "Absorbância baixa: o erro relativo da leitura é grande. A faixa mais confortável vai de cerca de 0,1 a 1.") : null,
      c > 0.01 ? criar("p", { classe: "alerta" }, "Acima de cerca de 0,01 mol/L, as moléculas absorventes interagem e a lei de Beer pode falhar.") : null
    ].filter(Boolean));
    const maxC = Math.max(c, 1e-300) * 2.2;
    const xs = Array.from({ length: 101 }, (_, i) => maxC * i / 100);
    const f = espuria / 100;
    const visto = x => -Math.log10((10 ** (-e * b * x) + f) / (1 + f));
    const series = [{ nome: "Lei de Beer", xs, ys: xs.map(x => e * b * x), traco: 0 }, ...(f ? [{ nome: `Lida com ${n(espuria, 2)}% de luz espúria`, xs, ys: xs.map(visto), traco: 1 }] : [])];
    um("q-beer").hidden = !(c > 0);
    if (c > 0) Grafico.montar(um("g-beer"), { eixoX: "Concentração (mol/L)", eixoY: "Absorbância", x: [0, maxC], y: [0, Math.max(e * b * maxC, 1e-300) * 1.05], series, pontos: [{ x: c, y: A, nome: "esta conta" }],
      leitura: x => ({ ys: series.map((s, i) => i ? visto(x) : e * b * x), texto: [`c = ${n(x, 3)} mol/L`, `A = ${n(e * b * x, 3)}`, ...(f ? [`lida: ${n(Math.max(0, visto(x)), 3)}`] : [])].join("\n") }) });
    um("leg-beer").replaceChildren(Grafico.legenda(series));
    const conta = { A: `A = \\varepsilon\\,b\\,c = ${nt(e, 4)} \\times ${nt(b, 4)} \\times ${nt(c, 4)}`, e: `\\varepsilon = \\frac{A}{b\\,c} = \\frac{${nt(A, 4)}}{${nt(b, 4)} \\times ${nt(c, 4)}}`, b: `b = \\frac{A}{\\varepsilon\\,c} = \\frac{${nt(A, 4)}}{${nt(e, 4)} \\times ${nt(c, 4)}}`, c: `c = \\frac{A}{\\varepsilon\\,b} = \\frac{${nt(A, 4)}}{${nt(e, 4)} \\times ${nt(b, 4)}}` }[falta];
    um("passos-beer").replaceChildren(...[
      falta !== "A" && emT ? passo("Da transmitância à absorbância", `$A = -\\log\\frac{T}{100} = -\\log\\frac{${nt(Calculo.transmitancia(A), 4)}}{100} = ${nt(A, 4)}`) : null,
      passo("Lei de Beer", `$${conta} = ${nt(dados[falta], 4)}`),
      falta === "A" ? passo("Transmitância", `$T = 100 \\times 10^{-A} = ${nt(Calculo.transmitancia(A), 4)}\\,\\text{%}`) : null,
      mm ? passo("Em massa", `$${nt(c, 4)} \\times ${nt(mm, 5)} \\times 1000 = ${nt(c * mm * 1000, 4)}\\,\\mathrm{mg/L}`) : null
    ].filter(Boolean));
  }

  const atualizar = () => ({ "aba-cur": curva, "aba-adi": adicao, "aba-beer": beer })[aba]();
  const logo = Comum.depois(atualizar);
  Comum.abas(document.querySelector(".abas"), nova => { aba = nova; atualizar(); });
  um("ex-cur").append(...EXEMPLOS.map((e, i) => criar("option", { value: i }, e.nome)), criar("option", { value: "x" }, "Os meus dados"));
  um("ex-cur").addEventListener("change", () => { const e = EXEMPLOS[um("ex-cur").value]; if (e) usar(e); curva(); });
  um("pontos").addEventListener("input", () => { um("ex-cur").value = "x"; });
  const ADICOES = { igual: ["25", "0\t0,163\n1\t0,240\n2\t0,319\n3\t0,402\n4\t0,478"], seguidas: ["10", "0\t0,163\n0,1\t0,209\n0,2\t0,255\n0,3\t0,298\n0,4\t0,341"] };
  um("modo").addEventListener("change", () => {
    // Troca só o exemplo; o que a pessoa digitou fica.
    const outro = um("modo").value === "igual" ? "seguidas" : "igual";
    if (um("adicoes").value.trim() === ADICOES[outro][1]) [um("v").value, um("adicoes").value] = ADICOES[um("modo").value];
    adicao();
  });
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
    form.addEventListener("input", logo);
  });
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv-cur").addEventListener("click", () => Comum.csv("curva-de-calibracao.csv", guardados.cur));
  um("csv-adi").addEventListener("click", () => Comum.csv("adicao-de-padrao.csv", guardados.adi));
  um("svg-cur").addEventListener("click", () => Comum.svg("curva-de-calibracao.svg", um("g-reta")));
  um("svg-adi").addEventListener("click", () => Comum.svg("adicao-de-padrao.svg", um("g-adi")));
  usar(EXEMPLOS[0]);
  [um("v").value, um("adicoes").value] = ADICOES.igual;
  atualizar();
})();
