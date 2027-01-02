(() => {
  const { um, criar, avisar, n, nt, numeros, passo, maisMenos, maisMenosTex } = Comum;
  const { nomeTex, nomeTexto } = Expressao;
  // O nome da medida na página, com o índice embaixo.
  const nomeHtml = nome => { const [base, baixo] = nome.split("_"); return [base, baixo === undefined ? "" : criar("sub", {}, baixo)]; };
  const FIM = { inc: "0", tipo: "padrao", gl: "" };
  // valor, incerteza, tipo, graus de liberdade. As massas, leituras e incertezas dos exemplos são inventadas; as tolerâncias de vidro são classe A.
  const EXEMPLOS = [
    { nome: "Padrão de biftalato de potássio (mol/L)", formula: "C = \\frac{1000 m P}{M V}", medidas: { m: ["1,0212", "0,0002", "ret"], P: ["0,9998", "0,0002", "ret"], M: ["204,222", "0,005", "ret"], V: ["250", "0,12", "tri"] } },
    { nome: "Diluição com pipeta e balão (mg/L)", formula: "C_2 = \\frac{C_1 V_1}{V_2}", medidas: { C_1: ["1000", "2", "k2"], V_1: ["10", "0,02", "tri"], V_2: ["100", "0,08", "tri"] } },
    { nome: "Titulação, com branco (mol/L)", formula: "C_a = \\frac{C_b (V_b - V_0)}{V_a}", medidas: { C_b: ["0,1002", "0,0002", "padrao"], V_b: ["24,35 24,40 24,32", "0,05", "tri"], V_0: ["0,05", "0,02", "padrao"], V_a: ["25", "0,03", "tri"] } },
    { nome: "Concentração por absorbância (mol/L)", formula: "c = \\frac{A}{\\varepsilon b}", medidas: { A: ["0,452 0,449 0,455", "0,002", "ret"], ε: ["11050", "1", "pct"], b: ["1,000", "0,005", "ret"] } },
    { nome: "Densidade por duas pesagens (g/mL)", formula: "\\rho = \\frac{m_2 - m_1}{V}", medidas: { m_2: ["34,8215", "0,0003", "padrao"], m_1: ["9,8567", "0,0003", "padrao"], V: ["25", "0,03", "tri"] }, correl: "m_2 m_1 0,5" },
    { nome: "[H⁺] a partir do pH (mol/L)", formula: "H = 10^{-pH}", medidas: { pH: ["4,02", "0,02", "padrao"] } },
    { nome: "Gás ideal: quantidade de matéria (mol)", formula: "n = \\frac{p V}{R T}", medidas: { p: ["101325", "100", "ret"], V: ["0,002450", "0,00001", "ret"], R: ["8,314462618", "0", "padrao"], T: ["298,15", "0,2", "ret"] } }
  ];
  const guardadas = new Map(); // o que foi digitado para cada medida, mesmo se ela sair da fórmula por um instante
  let lida = null;
  let guardado = [];

  const campoDe = (nome, parte) => um(`${parte}-${[...lida.variaveis].indexOf(nome)}`);
  function montarMedidas() {
    const caixa = um("medidas");
    if (caixa.dataset.nomes === lida.variaveis.join("\n")) return;
    caixa.dataset.nomes = lida.variaveis.join("\n");
    caixa.replaceChildren(...lida.variaveis.map((nome, i) => {
      const dados = guardadas.get(nome) || { valor: "", ...FIM };
      const campo = (parte, rotulo, extra = {}) => { const c = criar("input", { id: `${parte}-${i}`, spellcheck: "false", ...extra }); c.value = dados[parte]; return criar("label", {}, rotulo, c); };
      const tipo = criar("select", { id: `tipo-${i}` }, Object.entries(Calculo.TIPOS).map(([codigo, t]) => criar("option", { value: codigo }, t.nome)));
      tipo.value = dados.tipo;
      return criar("div", { classe: "medida", role: "group", "aria-label": `Medida ${nomeTexto(nome)}` }, criar("h3", {}, Formula.desenhar(nomeTex(nome)), " ", criar("span", { id: `u-${i}` })),
        criar("div", { classe: "campos" }, campo("valor", "Valor"), campo("inc", "Incerteza", { classe: "numero" }), criar("label", {}, "Tipo ", tipo), campo("gl", "Graus de liberdade", { classe: "numero", placeholder: "∞" })));
    }));
    um("vidro-em").replaceChildren(...lida.variaveis.map(nome => criar("option", { value: nome }, nomeTexto(nome))));
    const volume = lida.variaveis.find(nome => /^V/.test(nome));
    if (volume) um("vidro-em").value = volume;
  }
  function guardar() {
    if (lida) lida.variaveis.forEach((nome, i) => { if (um(`valor-${i}`)) guardadas.set(nome, { valor: um(`valor-${i}`).value, inc: um(`inc-${i}`).value, tipo: um(`tipo-${i}`).value, gl: um(`gl-${i}`).value }); });
  }

  // Um ou mais números em uma linha. O espaço separa, menos em volta do × de uma potência.
  function lerLeituras(campo) {
    const texto = campo.value.trim().replace(/\{,\}/g, ",").replace(/\\(?:times|cdot)(?![a-z])/g, "×").replace(/\s*[×*]\s*(?=10)/g, "×").replace(/(\d)\s+x\s+(?=10)/gi, "$1×");
    const partes = texto.split(/[\s;]+/).filter(Boolean);
    const valores = partes.map(Numeros.ler);
    const erro = !partes.length ? "Digite o valor." : valores.includes(null) ? `Não entendi "${partes[valores.indexOf(null)].slice(0, 16)}".` : "";
    avisar(campo, erro || (valores.length > 1 ? `Média de ${valores.length} leituras: ${n(Estatistica.media(valores), 6)}` : ""), !erro);
    return erro ? null : valores;
  }
  function lerMedidas() {
    const saida = {};
    let bom = true;
    lida.variaveis.forEach((nome, i) => {
      const leituras = lerLeituras(um(`valor-${i}`));
      const inc = Comum.lerCampo(`inc-${i}`, { nome: "a incerteza", min: 0, vazio: 0 });
      const gl = Comum.lerCampo(`gl-${i}`, { nome: "os graus de liberdade", min: 1, vazio: Infinity });
      um(`u-${i}`).textContent = "";
      if (!leituras || inc === null || gl === null) { bom = false; return; }
      const m = Calculo.medida({ leituras, inc, tipo: um(`tipo-${i}`).value, gl });
      saida[nome] = m;
      um(`u-${i}`).textContent = `incerteza padrão ${n(m.u, 2)}${m.valor && m.u ? `, ${n(100 * m.u / Math.abs(m.valor), 2)}% do valor` : ""}`;
    });
    return bom ? saida : null;
  }
  function lerCorrelacoes() {
    const campo = um("correl");
    const achar = texto => { try { const no = Expressao.ler(texto).no; return no.t === "v" && lida.variaveis.includes(no.nome) ? no.nome : null; } catch { return null; } };
    const saida = [];
    let erro = "";
    campo.value.split(/\r?\n/).forEach((linha, i) => {
      const partes = linha.trim().split(/[\s;]+/).filter(Boolean);
      if (!partes.length || erro) return;
      const [a, b] = [achar(partes[0]), achar(partes[1] || "")];
      const r = Numeros.ler(partes[2] || "");
      if (partes.length !== 3) erro = `Linha ${i + 1}: escreva medida, medida e coeficiente.`;
      else if (!a || !b) erro = `Linha ${i + 1}: "${a ? partes[1] : partes[0]}" não é uma medida da fórmula.`;
      else if (a === b) erro = `Linha ${i + 1}: o par precisa de duas medidas diferentes.`;
      else if (r === null || Math.abs(r) > 1) erro = `Linha ${i + 1}: o coeficiente vai de −1 a 1.`;
      else if (saida.some(([p, q]) => p === a && q === b || p === b && q === a)) erro = `Linha ${i + 1}: este par já apareceu.`;
      else saida.push([a, b, r]);
    });
    if (!erro && saida.length && !Calculo.raizDe(lida.variaveis, saida)) erro = "Estes coeficientes não podem existir juntos.";
    avisar(campo, erro);
    return erro ? null : saida;
  }

  function atualizar() {
    guardar();
    const quadro = um("resultado");
    quadro.replaceChildren();
    const esconder = sim => { um("resto").hidden = um("q-peso").hidden = sim; };
    let nova = null;
    try {
      if (!um("formula").value.trim()) throw "Digite a fórmula do resultado.";
      nova = Expressao.ler(um("formula").value);
      if (!nova.variaveis.length) throw "A fórmula precisa de pelo menos uma medida, escrita com letras.";
      if (nova.variaveis.length > 15) throw "Aceita até 15 medidas.";
      avisar(um("formula"), "");
    } catch (erro) {
      if (typeof erro !== "string") throw erro;
      avisar(um("formula"), erro);
      um("vista").replaceChildren();
      esconder(true);
      return;
    }
    lida = nova;
    um("vista").replaceChildren(Formula.desenhar(`${nomeTex(lida.nome)} = ${Expressao.tex(lida.no)}`, true));
    montarMedidas();
    const medidas = lerMedidas();
    const correl = lerCorrelacoes();
    if (!medidas || !correl) { esconder(true); return; }
    const nivel = um("nivel").value === "k2" ? null : Number(um("nivel").value);
    let r;
    try { r = Calculo.propagar(lida.no, medidas, correl, nivel); } catch (erro) {
      if (typeof erro !== "string") throw erro;
      quadro.append(criar("p", { classe: "alerta" }, erro));
      esconder(true);
      return;
    }
    const y = nomeTexto(lida.nome);
    if (!r.u) {
      quadro.append(criar("p", { classe: "veredito fora" }, nomeHtml(lida.nome), ` = ${n(r.y, 6)}`), criar("p", {}, correl.length && r.partes.some(p => p.parcela) ? "Com esta correlação, as incertezas se cancelam por completo." : "Nenhuma medida tem incerteza. Preencha pelo menos uma."));
      esconder(true);
      return;
    }
    esconder(false);
    const mc = Calculo.monteCarlo(lida.no, medidas, correl, nivel ?? 0.95);
    const falhas = mc.vezes - mc.boas;
    const diferente = mc.ys && Math.abs(mc.u / r.u - 1) > 0.05;
    const deslocada = mc.ys && Math.abs(mc.media - r.y) > 0.1 * r.u;
    quadro.append(...[
      criar("p", { classe: `veredito${diferente || falhas ? " fora" : ""}` }, nomeHtml(lida.nome), ` = ${maisMenos(r.y, r.U)}`),
      criar("p", {}, nivel === null ? "Incerteza expandida, com k = 2 (cerca de 95% de confiança quando há muitos graus de liberdade)." : `Incerteza expandida, com ${100 * nivel}% de confiança.`),
      numeros([["Incerteza padrão", n(r.u, 2)], r.y ? ["Relativa", `${n(100 * r.u / Math.abs(r.y), 2)}%`, "incerteza padrão sobre o valor"] : null, ["Fator k", n(r.k, 3)], ["Graus de liberdade", Number.isFinite(r.gl) ? r.gl > 1e4 ? "mais de 10 000" : String(Math.floor(r.gl + 1e-9)) : "∞"]]),
      falhas ? criar("p", { classe: "alerta" }, `Em ${n(100 * falhas / mc.vezes, 2)}% dos sorteios, a fórmula não teve resultado. As incertezas são grandes demais para esta conta: o valor ± não descreve bem o que pode acontecer.`) : null,
      diferente || deslocada ? criar("p", { classe: "alerta" }, "O sorteio dá um resultado diferente da propagação. A fórmula entorta dentro da faixa das incertezas, e a soma em quadratura não serve bem. Prefira o intervalo do sorteio, abaixo.") : null,
      nivel === null && r.gl < 10 ? criar("p", { classe: "limite" }, "Há poucos graus de liberdade. Com k = 2, a confiança fica abaixo de 95%: a opção com t de Student é melhor.") : null,
      correl.length && nivel !== null && Number.isFinite(r.gl) ? criar("p", { classe: "limite" }, "Com medidas correlacionadas, os graus de liberdade efetivos são só uma aproximação.") : null
    ].filter(Boolean));

    const ordem = [...r.partes].sort((a, b) => b.fracao - a.fracao);
    const pct = f => f && f < 0.0005 ? "< 0,1%" : `${(100 * f).toFixed(1).replace(".", ",").replace("-", "−")}%`;
    const maior = Math.max(1, ...ordem.map(p => p.fracao), Math.abs(r.cruzado));
    um("barras").replaceChildren(criar("div", { classe: "barras", style: "background:none" }, ordem.flatMap(p => [criar("b", {}, nomeHtml(p.nome)), criar("div", {}, criar("i", { style: `width:${100 * p.fracao / maior}%` })), criar("span", {}, pct(p.fracao))]),
      r.cruzado ? [criar("b", {}, "correlação"), criar("div", {}, criar("i", { classe: "resto", style: `width:${100 * Math.abs(r.cruzado) / maior}%` })), criar("span", {}, pct(r.cruzado))] : []));
    const semEla = Math.sqrt(Math.max(0, 1 - ordem[0].fracao));
    um("txt-peso").textContent = `Parte de cada medida na variância do resultado.${r.cruzado ? r.cruzado < 0 ? " A correlação diminui a incerteza." : " A correlação aumenta a incerteza." : ordem.length > 1 ? ` Para melhorar o resultado, comece por ${nomeTexto(ordem[0].nome)}: sem a incerteza dela, a do resultado cairia ${n(100 * (1 - semEla), 2)}%.` : ""}`;

    // ---- Sorteio
    const histo = mc.ys ? Calculo.histograma(mc) : null;
    um("res-mc").replaceChildren(mc.ys ? numeros([["Média dos sorteios", n(mc.media, 5)], ["Desvio padrão", n(mc.u, 3), `propagação: ${n(r.u, 3)}`], [`Intervalo de ${100 * (nivel ?? 0.95)}%`, `${n(mc.de, 5)} a ${n(mc.ate, 5)}`]]) : criar("p", { classe: "alerta" }, "Quase nenhum sorteio teve resultado."));
    um("leg-mc").replaceChildren();
    if (histo) {
      const { a, b, passo: p, alturas } = histo;
      const xs = alturas.flatMap((_, i) => [a + i * p, a + (i + 1) * p]);
      const gx = Array.from({ length: 201 }, (_, i) => a + (b - a) * i / 200);
      const normal = x => Math.exp(-((x - r.y) ** 2) / (2 * r.u ** 2)) / (r.u * Math.sqrt(2 * Math.PI));
      // Em unidade de altura máxima, para o eixo não depender da unidade do resultado.
      const topo = Math.max(...alturas, 1 / (r.u * Math.sqrt(2 * Math.PI)));
      const series = [{ nome: "sorteios", xs: [a, ...xs, b], ys: [0, ...alturas.flatMap(h => [h / topo, h / topo]), 0], traco: 0, area: true, inteira: true, largura: 1.4 }, { nome: "propagação", xs: gx, ys: gx.map(x => normal(x) / topo), traco: 1, largura: 2.4 }];
      Grafico.montar(um("g-mc"), { altura: 320, eixoX: y, eixoY: "Frequência relativa", x: [a, b], y: [0, 1.12], series, verticais: [{ x: mc.de }, { x: mc.ate }] });
      um("leg-mc").replaceChildren(Grafico.legenda(series));
    } else Grafico.limpar(um("g-mc"));
    guardado = [["Medida", "Valor", "Incerteza padrão", "Graus de liberdade", "Derivada", "Derivada × incerteza", "Parte da variância"], ...r.partes.map(q => [nomeTexto(q.nome), medidas[q.nome].valor, q.u, Number.isFinite(q.gl) ? q.gl : "infinito", q.c, q.parcela, q.fracao]), [], ["Resultado", r.y], ["Incerteza padrão", r.u], ["k", r.k], ["Incerteza expandida", r.U], ...(mc.ys ? [["Monte Carlo, média", mc.media], ["Monte Carlo, desvio padrão", mc.u]] : [])];

    // ---- Passos
    const conversoes = lida.variaveis.filter(nome => medidas[nome].u && (medidas[nome].n > 1 || medidas[nome].tipo !== "padrao")).map(nome => {
      const m = medidas[nome];
      const inc = Numeros.ler(campoDe(nome, "inc").value) || 0;
      const B = { padrao: nt(inc, 3), ret: `\\frac{${nt(inc, 3)}}{\\sqrt{3}}`, tri: `\\frac{${nt(inc, 3)}}{\\sqrt{6}}`, k2: `\\frac{${nt(inc, 3)}}{2}`, pct: `\\frac{${nt(inc, 3)}}{100} \\times ${nt(Math.abs(m.valor), 4)}` }[m.tipo];
      return `$u(${nomeTex(nome)}) = ${m.ua && m.ub ? `\\sqrt{\\left(\\frac{s}{\\sqrt{${m.n}}}\\right)^2 + \\left(${B}\\right)^2}` : m.ua ? `\\frac{s}{\\sqrt{${m.n}}} = \\frac{${nt(m.ua * Math.sqrt(m.n), 3)}}{\\sqrt{${m.n}}}` : B} = ${nt(m.u, 3)}`;
    });
    const Y = nomeTex(lida.nome);
    um("passos").replaceChildren(...[
      passo("Valor", `$${Y} = ${Expressao.tex(lida.no)} = ${nt(r.y, 6)}`),
      conversoes.length ? passo("Incertezas padrão", "Cada incerteza digitada vira um desvio padrão.", ...conversoes) : null,
      passo("Derivadas", "Quanto o resultado muda quando cada medida muda um pouco.", ...r.partes.map(q => `$\\frac{\\partial ${Y}}{\\partial ${nomeTex(q.nome)}} = ${Expressao.tex(q.derivada)} = ${nt(q.c, 4)}`)),
      passo("Parcelas", ...r.partes.map(q => `$\\left|\\frac{\\partial ${Y}}{\\partial ${nomeTex(q.nome)}}\\right| u(${nomeTex(q.nome)}) = ${nt(Math.abs(q.parcela), 3)}`)),
      passo("Soma em quadratura", `$u(${Y}) = \\sqrt{\\sum\\left(\\frac{\\partial ${Y}}{\\partial x_i}\\right)^2 u(x_i)^2${correl.length ? " + 2\\sum r_{ij}\\,c_i\\,c_j\\,u_i\\,u_j" : ""}} = ${nt(r.u, 3)}`),
      Number.isFinite(r.gl) ? passo("Graus de liberdade efetivos", "Fórmula de Welch e Satterthwaite. O resultado é arredondado para baixo.", `$\\nu = \\frac{u(${Y})^4}{\\sum \\frac{u_i^4}{\\nu_i}} = ${nt(r.gl, 3)}`) : null,
      passo("Incerteza expandida", `$U = k\\,u(${Y}) = ${nt(r.k, 3)} \\times ${nt(r.u, 3)} = ${nt(r.U, 2)}`, `$${Y} = ${maisMenosTex(r.y, r.U)}`)
    ].filter(Boolean));
  }

  function usar(exemplo) {
    guardadas.clear();
    for (const [nome, [valor, inc, tipo]] of Object.entries(exemplo.medidas)) guardadas.set(nome, { valor, inc, tipo, gl: "" });
    lida = null;
    delete um("medidas").dataset.nomes;
    um("formula").value = exemplo.formula;
    um("correl").value = exemplo.correl || "";
    atualizar();
  }
  const logo = Comum.depois(atualizar, 200);
  um("exemplo").append(...EXEMPLOS.map((e, i) => criar("option", { value: i }, e.nome)), criar("option", { value: "x" }, "A minha fórmula"));
  um("exemplo").addEventListener("change", () => { const e = EXEMPLOS[um("exemplo").value]; if (e) usar(e); });
  um("formula").addEventListener("input", () => { um("exemplo").value = "x"; });
  um("vidro").append(...Object.entries(Vidraria).map(([peca, linhas]) => criar("optgroup", { label: peca }, linhas.map(([v, tol]) => criar("option", { value: `${v};${tol}` }, `${peca.split(" ")[0]} de ${v} mL: ±${String(tol).replace(".", ",")}`)))));
  um("aplicar").addEventListener("click", () => {
    if (!lida) return;
    const [v, tol] = um("vidro").value.split(";");
    const nome = um("vidro-em").value;
    const bureta = um("vidro").selectedOptions[0].textContent.startsWith("Bureta");
    // Na bureta, o volume lido fica. No balão e na pipeta, o valor é o da peça.
    if (!bureta || !campoDe(nome, "valor").value.trim()) campoDe(nome, "valor").value = v;
    campoDe(nome, "inc").value = tol.replace(".", ",");
    campoDe(nome, "tipo").value = "tri";
    atualizar();
  });
  um("entrada").addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
  um("entrada").addEventListener("input", evento => { if (evento.target.id !== "exemplo" && !evento.target.id.startsWith("vidro")) logo(); });
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv").addEventListener("click", () => Comum.csv("propagacao-de-incertezas.csv", guardado));
  um("svg").addEventListener("click", () => Comum.svg("propagacao-de-incertezas.svg", um("g-mc")));
  usar(EXEMPLOS[0]);
})();
