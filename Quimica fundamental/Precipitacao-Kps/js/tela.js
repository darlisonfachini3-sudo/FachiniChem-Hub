(() => {
  const { um, criar, formula, ion, formulaTex, ionTex, lerCampo, n, nt, numeros, tabela, passo } = Comum;
  const textoFormula = solido => solido.formula ? formula(solido.formula.replace(/(\d)\.(\d)/g, "$1,$2")) : "MX";
  const nomeM = solido => ion(solido.simboloM, solido.zM);
  const nomeX = solido => ion(solido.simboloX, solido.zX);
  const PROPRIO = "-1";
  let solido = null;
  let aba = "aba-sol";

  // ---- Lista de sólidos, com filtro por nome ou fórmula
  const plano = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function montarLista() {
    const busca = plano(um("filtro").value.trim());
    const antes = um("sal").value;
    const grupos = new Map();
    Dados.solidos.forEach(([f, nome, , , anion], indice) => {
      // A fórmula distingue maiúsculas quando a pessoa as usa: "Co" não é "CO3".
      if (busca && !plano(nome).includes(busca) && !plano(f).includes(busca) && !plano(formula(f)).includes(busca)) return;
      const titulo = Dados.anions[anion][2];
      if (!grupos.has(titulo)) grupos.set(titulo, []);
      grupos.get(titulo).push(criar("option", { value: indice }, `${textoFormula({ formula: f })}, ${nome}`));
    });
    const lista = [...grupos].map(([titulo, opcoes]) => criar("optgroup", { label: `${titulo[0].toUpperCase()}${titulo.slice(1)}s` }, opcoes));
    um("sal").replaceChildren(criar("option", { value: PROPRIO }, "Outro sólido: digitar o Kps"), ...lista);
    const opcoes = [...um("sal").options];
    um("sal").value = opcoes.some(o => o.value === antes) ? antes : opcoes[1]?.value ?? PROPRIO;
    Comum.avisar(um("filtro"), busca && !grupos.size ? "Nenhum sólido com esse nome. Digite o Kps abaixo." : "", true);
  }

  function lerSolido() {
    const proprio = um("sal").value === PROPRIO;
    um("proprio").hidden = !proprio;
    const completa = document.querySelector("[name=modelo][value=completa]");
    completa.disabled = proprio;
    if (proprio && completa.checked) document.querySelector("[name=modelo][value=simples]").checked = true;
    if (!proprio) {
      const s = Calculo.daLista(Number(um("sal").value));
      um("sobre-sal").textContent = `pKps = ${(-s.log).toFixed(2).replace(".", ",")} · Kps = ${n(10 ** s.log, 3)} a 25 °C. Fonte: ${s.fonte === "M" ? "minteq.v4 (USGS)" : "Harvey"}.`;
      return s;
    }
    um("sobre-sal").textContent = "Sem dados de pH e complexos para um sólido digitado: só a conta com o Kps.";
    const p = um("forma-k").value === "p";
    const valor = lerCampo("kps", p ? { nome: "o pKps", min: -2, max: 100 } : { nome: "o Kps", min: 0, max: 100, aberto: true });
    const massa = um("massa").value.trim() ? lerCampo("massa", { nome: "a massa molar", min: 1, max: 5000 }) : 0;
    if (valor === null || massa === null) return null;
    return Calculo.proprio({ log: p ? -valor : Math.log10(valor), zM: Number(um("zm").value), zX: -Number(um("zx").value), massa });
  }
  function lerModelo() {
    const completa = document.querySelector("[name=modelo]:checked").value === "completa";
    const ativ = um("ativ").checked;
    um("campo-ph").hidden = !completa;
    um("campo-inerte").hidden = !ativ;
    const pH = completa ? lerCampo("ph", { nome: "o pH", min: 0, max: 14 }) : 7;
    const inerte = ativ ? lerCampo("inerte", { nome: "a força iônica", min: 0, max: 0.5 }) : 0;
    return pH === null || inerte === null ? null : { completa, ativ, pH, inerte };
  }

  const avisoForca = (I, ativ) => {
    if (ativ && I > 0.5) return criar("p", { classe: "alerta" }, `Força iônica de ${n(I, 2)} mol/L: a equação de Davies só vale até cerca de 0,5. O número serve só como ordem de grandeza.`);
    if (!ativ && I > 0.01) return criar("p", { classe: "limite" }, `A força iônica desta solução é ${n(I, 2)} mol/L. Com a correção de Davies, a solubilidade muda.`);
    return null;
  };

  // ---- Solubilidade
  function solubilidade() {
    const quadro = um("res-sol");
    const quadros = ["q-comum", "q-ph", "q-passos", "q-especies"].map(um);
    quadro.replaceChildren();
    solido = lerSolido();
    const modelo = lerModelo();
    const qual = um("comum").value;
    um("campo-comum").hidden = qual === "nada";
    const c = qual === "nada" ? 0 : lerCampo("c-comum", { nome: "a concentração", min: 0, max: 5 });
    const pronto = solido && modelo && c !== null;
    quadros.forEach(q => { q.hidden = !pronto; });
    if (!pronto) return;
    const [nm, nx] = [nomeM(solido), nomeX(solido)];
    um("comum").options[1].textContent = `${nx}, o ânion`;
    um("comum").options[2].textContent = `${nm}, o cátion`;
    const dados = { ...modelo, a: qual === "M" ? c : 0, b: qual === "X" ? c : 0 };
    const r = Calculo.solubilidade(solido, dados);
    const hidroxidoComPH = solido.hidroxido && modelo.completa;
    // O sólido não se dissolve quando a própria água já tem mais metal do que o equilíbrio aceita.
    const nada = r.s <= 0;
    const fora = modelo.ativ && r.usada > 0.5;
    quadro.append(...[
      criar("p", { classe: `veredito${fora || nada ? " fora" : ""}` }, nada ? "Não se dissolve mais nada" : `s = ${n(r.s, 3)} mol/L`),
      nada ? criar("p", {}, `A água já tem ${nm} demais para este pH: o sólido se forma em vez de se dissolver.`)
        : criar("p", {}, solido.massa ? `${n(r.s * solido.massa, 3)} g de ${textoFormula(solido)} por litro de solução saturada.` : "Mol de sólido por litro de solução saturada."),
      numeros([
        [`[${nm}] livre`, `${n(r.M, 3)} mol/L`],
        [`[${nx}] livre`, `${n(r.X, 3)} mol/L`],
        solido.hidroxido && !modelo.completa ? ["pH da solução", n(r.pH, 4).replace(/^(\d+,\d{2}).*/, "$1")] : null,
        modelo.ativ ? ["Kps na solução", n(10 ** r.logK, 3), "em concentrações"] : null,
        ["Força iônica", `${n(r.I, 2)} mol/L`]
      ]),
      avisoForca(r.I, modelo.ativ),
      hidroxidoComPH && qual === "X" ? criar("p", { classe: "limite" }, "Com o pH fixo, é ele que decide [OH⁻]. O íon comum digitado não entra.") : null,
      aviso(r, modelo)
    ].filter(Boolean));

    um("q-especies").hidden = !modelo.completa;
    if (modelo.completa) {
      const visiveis = r.especies.filter((e, i) => i < 12 && e.valor > 1e-25);
      um("especies").replaceChildren(tabela(["Espécie", "Concentração (mol/L)", "log₁₀"],
        visiveis.map(e => [ion(e.nome, e.z), n(e.valor, 3), Math.log10(e.valor).toFixed(2).replace(".", ",").replace("-", "−")]), { nome: "Espécies em solução" }));
    }
    graficoComum(modelo, qual, c, r);
    graficoPH(modelo, dados, r);
    passosSolubilidade(modelo, qual, c, r);
  }

  function aviso(r, modelo) {
    const partes = [];
    if (modelo.completa) {
      const outro = Calculo.hidroxidoTambem(solido, Math.log10(r.M), modelo.pH, r.usada);
      if (outro) partes.push(criar("p", { classe: "alerta" }, `Neste pH, o ${formula(outro.formula)} também precipitaria. Ele é menos solúvel do que o ${textoFormula(solido)} aqui, e a conta acima deixa de valer.`));
      const maior = r.especies.find(e => e.i > 0);
      if (maior && (maior.j || maior.h)) partes.push(criar("p", {}, `A maior parte do metal está como ${ion(maior.nome, maior.z)}, e não como ${nomeM(solido)}.`));
    } else if (!solido.hidroxido && solido.anion && ["S", "CO3", "PO4", "AsO4", "CN"].includes(solido.anion)) {
      partes.push(criar("p", { classe: "alerta" }, `O ${nomeX(solido)} é uma base e reage com a água. A solubilidade real é maior do que esta. Use o modelo com pH.`));
    } else partes.push(criar("p", { classe: "limite" }, "Só o Kps: não conta complexos, pares iônicos nem ânion protonado."));
    return criar("div", {}, partes);
  }

  const graus = (de, ate, pontos) => Array.from({ length: pontos + 1 }, (_, i) => de + (ate - de) * i / pontos);
  const limitesLog = (ys, folga = 0.4) => {
    const bons = ys.filter(Number.isFinite);
    let [menor, maior] = [Math.min(...bons) - folga, Math.max(...bons) + folga];
    menor = Math.max(menor, maior - 24);
    if (maior - menor < 2) { const meio = (maior + menor) / 2; menor = meio - 1; maior = meio + 1; }
    return [Math.floor(menor), Math.ceil(maior)];
  };
  const guardados = {};
  function graficoComum(modelo, qual, c, r) {
    const deX = qual !== "M";
    const xs = graus(-6, 0, 120);
    const calcula = completa => xs.map(x => Math.log10(Calculo.solubilidade(solido, { ...modelo, completa, a: deX ? 0 : 10 ** x, b: deX ? 10 ** x : 0 }).s));
    const semEfeito = solido.hidroxido && modelo.completa;
    const curvas = [{ nome: "Só o Kps", xs, ys: calcula(false), traco: modelo.completa ? 2 : 0 }];
    if (modelo.completa && !(semEfeito && deX)) curvas.unshift({ nome: `Com complexos, pH ${n(modelo.pH, 3).replace(/,?0+$/, "")}`, xs, ys: calcula(true), traco: 0 });
    const outro = deX ? nomeX(solido) : nomeM(solido);
    const pontos = c > 0 && Math.log10(c) >= -6 && Math.log10(c) <= 0 && r.s > 0 ? [{ x: Math.log10(c), y: Math.log10(r.s), nome: "esta conta" }] : [];
    Grafico.montar(um("g-comum"), {
      eixoX: `${outro} acrescentado (mol/L)`, eixoY: "s (mol/L)", x: [-6, 0], y: limitesLog(curvas.flatMap(k => k.ys)), logX: true, logY: true, series: curvas, pontos,
      leitura: x => {
        const i = Math.round((x + 6) / 6 * 120);
        return { ys: curvas.map(k => k.ys[i]), texto: [`${outro}: ${n(10 ** xs[i], 2)} mol/L`, ...curvas.map(k => `${k.nome}: s = ${Number.isFinite(k.ys[i]) ? n(10 ** k.ys[i], 3) : "0"}`)].join("\n") };
      }
    });
    um("leg-comum").replaceChildren(Grafico.legenda(curvas));
    let texto = "O íon comum reduz a solubilidade, porque o produto das concentrações precisa continuar igual ao Kps.";
    if (modelo.completa && curvas.length > 1 && deX) {
      const ys = curvas[0].ys;
      const i = ys.indexOf(Math.min(...ys));
      if (i > 0 && i < 119) texto = `A solubilidade é mínima com cerca de ${n(10 ** xs[i], 1)} mol/L de ${outro}. Acima disso, o excesso forma complexos solúveis e o sólido volta a se dissolver.`;
    }
    if (semEfeito && deX) texto = "Com o pH fixo, acrescentar OH⁻ não muda a conta. A curva mostra a água sem tampão.";
    um("txt-comum").textContent = texto;
    guardados.comum = [[`${outro} acrescentado (mol/L)`, ...curvas.map(k => `s (mol/L), ${k.nome}`)], ...xs.map((x, i) => [10 ** x, ...curvas.map(k => 10 ** k.ys[i])])];
  }

  function graficoPH(modelo, dados, r) {
    um("q-ph").hidden = !solido.metal;
    if (!solido.metal) return;
    const xs = graus(0, 14, 140);
    const ys = xs.map(pH => Math.log10(Calculo.solubilidade(solido, { ...dados, completa: true, pH }).s)).map(y => y > 2 ? NaN : y);
    const marca = modelo.completa && r.s > 0 && Math.log10(r.s) < 2 ? [{ x: modelo.pH, y: Math.log10(r.s), nome: "esta conta" }] : [];
    const [menor, maior] = limitesLog(ys);
    Grafico.montar(um("g-ph"), {
      eixoX: "pH", eixoY: "s (mol/L)", x: [0, 14], y: [menor, Math.min(2, maior)], logY: true, series: [{ nome: "s", xs, ys }], pontos: marca,
      leitura: x => { const i = Math.round(x * 10); return { ys: [ys[i]], texto: `pH ${xs[i].toFixed(1).replace(".", ",")}\ns = ${Number.isFinite(ys[i]) ? `${n(10 ** ys[i], 3)} mol/L` : "muito alta"}` }; }
    });
    const minimo = ys.reduce((melhor, y, i) => y < ys[melhor] || !Number.isFinite(ys[melhor]) ? i : melhor, 0);
    const meio = minimo > 2 && minimo < 138 && ys[140] - ys[minimo] > 0.3;
    um("txt-ph").textContent = `Modelo com pH e complexos, mesmo se o resultado acima usa só o Kps. ${meio ? `A solubilidade é mínima perto de pH ${xs[minimo].toFixed(1).replace(".", ",")}: em meio mais ácido ou mais básico, o sólido se dissolve mais.` : ""} A curva acompanha só este sólido, sem trocar por outro que se forme no caminho. Valores acima de 1 mol/L são só indicação.`;
    guardados.ph = [["pH", "s (mol/L)"], ...xs.map((x, i) => [x, Number.isFinite(ys[i]) ? 10 ** ys[i] : ""])];
  }

  const simboloTex = (simbolo, z, indice = "") => `[${ionTex(simbolo, z)}]${indice}`;
  const potencia = (base, k) => k === 1 ? base : `${base}^{${k}}`;
  function dissolucao(s) {
    const coef = k => k === 1 ? "" : `${k}\\,`;
    const lado = s.formula ? formulaTex(s.formula.replace(/(\d)\.(\d)/g, "$1,$2")) : `\\mathrm{M${s.m > 1 ? formula(`x${s.m}`).slice(1) : ""}X${s.x > 1 ? formula(`x${s.x}`).slice(1) : ""}}`;
    return `$${lado}\\,\\mathrm{(s)} \\rightleftharpoons ${coef(s.m)}${ionTex(s.simboloM, s.zM)} + ${coef(s.x)}${ionTex(s.simboloX, s.zX)}`;
  }
  const expressaoK = s => `K_{ps} = ${potencia(simboloTex(s.simboloM, s.zM), s.m)}\\,${potencia(simboloTex(s.simboloX, s.zX), s.x)}`;

  function passosSolubilidade(modelo, qual, c, r) {
    const { m, x } = solido;
    const K = 10 ** r.logK;
    const lista = [passo("Dissolução e Kps", dissolucao(solido), `$${expressaoK(solido)} = ${nt(10 ** solido.log, 3)}`)];
    if (modelo.ativ) {
      const gama = z => 10 ** Calculo.logGama(z, r.usada);
      lista.push(passo("Força iônica", "A equação de Davies dá o coeficiente de atividade de cada íon. A conta se repete até a força iônica não mudar mais.",
        `$\\log\\gamma = -0,509\\,z^2\\left(\\frac{\\sqrt{I}}{1+\\sqrt{I}} - 0,3\\,I\\right) \\quad I = ${nt(r.usada, 3)}\\,\\mathrm{mol/L}`,
        `$\\gamma_{\\mathrm{${nomeM(solido)}}} = ${nt(gama(solido.zM), 3)} \\quad \\gamma_{\\mathrm{${nomeX(solido)}}} = ${nt(gama(solido.zX), 3)}`,
        `$K_{ps}' = \\frac{K_{ps}}{${potencia(`\\gamma_{\\mathrm{${nomeM(solido)}}}`, m)}\\,${potencia(`\\gamma_{\\mathrm{${nomeX(solido)}}}`, x)}} = ${nt(K, 3)}`));
    }
    const linha = modelo.ativ ? "K_{ps}'" : "K_{ps}";
    const coef = k => k === 1 ? "" : k;
    if (modelo.completa) {
      const totalM = r.especies.filter(e => e.i).slice(0, 5);
      const totalX = r.especies.filter(e => e.j).slice(0, 5);
      lista.push(passo("Balanço do metal", "Soma de todas as formas dissolvidas do metal. Aparecem as cinco maiores.", `$${m === 1 ? "s" : `${m}\\,s`}${qual === "M" ? ` + ${nt(c, 3)}` : ""} = ${totalM.map(e => `${coef(e.i)}[${ionTex(e.nome, e.z)}]`).join(" + ")} + \\text{...}`,
        `$${m === 1 ? "s" : `${m}\\,s`}${qual === "M" ? ` + ${nt(c, 3)}` : ""} = ${nt(r.especies.reduce((t, e) => t + e.i * e.valor, 0), 3)}\\,\\mathrm{mol/L}`));
      if (!solido.hidroxido) lista.push(passo("Balanço do ânion", `$${x === 1 ? "s" : `${x}\\,s`}${qual === "X" ? ` + ${nt(c, 3)}` : ""} = ${totalX.map(e => `${coef(e.j)}[${ionTex(e.nome, e.z)}]`).join(" + ")} + \\text{...}`));
      else lista.push(passo("OH⁻ pelo pH", `$[\\mathrm{OH⁻}] = ${nt(r.X, 3)}\\,\\mathrm{mol/L}`));
      lista.push(passo("Resolver os balanços", "Os balanços e o Kps têm uma solução só, achada por bisseção.", `$s = ${nt(Math.max(0, r.s), 3)}\\,\\mathrm{mol/L}`));
    } else if (solido.hidroxido) {
      lista.push(passo("Carga elétrica", "O OH⁻ vem do sólido, da água e do que foi acrescentado. A parte da água importa quando o sólido é muito pouco solúvel.",
        `$[\\mathrm{OH⁻}] = ${coef(x)}\\,s${qual === "X" ? ` + ${nt(c, 3)}` : ""} + [\\mathrm{H⁺}] \\quad ${simboloTex(solido.simboloM, solido.zM)} = ${coef(m)}\\,s${qual === "M" ? ` + ${nt(c, 3)}` : ""}`),
      passo("Resolver", `$[\\mathrm{OH⁻}] = ${nt(r.X, 3)} \\quad ${simboloTex(solido.simboloM, solido.zM)} = \\frac{${linha}}{[\\mathrm{OH⁻}]^{${x}}} = ${nt(r.M, 3)}`, `$s = ${nt(Math.max(0, r.s), 3)}\\,\\mathrm{mol/L}`));
    } else {
      const ladoM = `${qual === "M" ? `(${nt(c, 3)} + ${coef(m)}s)` : m === 1 ? "s" : `(${m}s)`}`;
      const ladoX = `${qual === "X" ? `(${nt(c, 3)} + ${coef(x)}s)` : x === 1 ? "s" : `(${x}s)`}`;
      const partes = [`$${linha} = ${potencia(ladoM, m)}${potencia(ladoX, x)} = ${nt(K, 3)}`];
      if (qual === "nada" || c === 0) {
        const fator = m ** m * x ** x;
        partes.push(m + x === 2 ? `$s = \\sqrt{${linha}}` : `$${fator}\\,s^{${m + x}} = ${linha} \\Rightarrow s = \\left(\\frac{${linha}}{${fator}}\\right)^{1/${m + x}}`);
      } else partes.push("Com o íon comum, a equação é resolvida por bisseção, sem desprezar s.");
      lista.push(passo("Tudo em função de s", ...partes, `$s = ${nt(r.s, 3)}\\,\\mathrm{mol/L}`));
    }
    if (solido.massa && r.s > 0) lista.push(passo("Em gramas por litro", `$${nt(r.s, 3)} \\times ${nt(solido.massa, 5)} = ${nt(r.s * solido.massa, 3)}\\,\\mathrm{g/L}`));
    um("passos-sol").replaceChildren(...lista);
  }

  // ---- Mistura
  function mistura() {
    const quadro = um("res-mis");
    quadro.replaceChildren();
    um("passos-mis").replaceChildren();
    solido = lerSolido();
    const modelo = lerModelo();
    if (!solido) return;
    const [nm, nx] = [nomeM(solido), nomeX(solido)];
    const fixo = solido.hidroxido && modelo?.completa;
    um("r-c1").textContent = `${nm} na solução 1 (mol/L)`;
    um("r-c2").textContent = `${nx} na solução 2 (mol/L)`;
    um("c2").disabled = Boolean(fixo);
    const c1 = lerCampo("c1", { nome: "a concentração", min: 0, max: 10, aberto: true });
    const c2 = fixo ? 0 : lerCampo("c2", { nome: "a concentração", min: 0, max: 10, aberto: true });
    const [v1, v2] = [lerCampo("v1", { nome: "o volume", min: 0, max: 1e6, aberto: true }), lerCampo("v2", { nome: "o volume", min: 0, max: 1e6, aberto: true })];
    if (!modelo || [c1, c2, v1, v2].includes(null)) return;
    const total = v1 + v2;
    const [a, b] = [c1 * v1 / total, c2 * v2 / total];
    const r = Calculo.mistura(solido, { ...modelo, a, b });
    const mmol = r.formado * total;
    const igual = Math.abs(r.logQ - r.logK) < 1e-9;
    quadro.append(...[
      criar("p", { classe: `veredito${modelo.ativ && r.usada > 0.5 ? " fora" : ""}` }, r.forma ? `Precipita ${textoFormula(solido)}` : igual ? "No limite: solução saturada" : "Não precipita"),
      criar("p", {}, `Q = ${n(10 ** r.logQ, 3)} ${r.forma ? ">" : igual ? "=" : "<"} Kps = ${n(10 ** r.logK, 3)}${modelo.ativ ? " (em concentrações, nesta força iônica)" : ""}.`),
      numeros(r.forma ? [
        ["Sólido formado", `${n(mmol, 3)} mmol`],
        solido.massa ? ["Massa do sólido", `${n(mmol * solido.massa, 3)} mg`] : null,
        [`${nm} precipitado`, `${n(100 * solido.m * r.formado / a, 4)}%`],
        r.Xfim !== null ? [`${nx} precipitado`, `${n(100 * solido.x * r.formado / b, 4)}%`] : null,
        [`${nm} que resta`, `${n(r.Mfim, 3)} mol/L`, "todas as formas dissolvidas"],
        r.Xfim !== null ? [`${nx} que resta`, `${n(r.Xfim, 3)} mol/L`, "todas as formas dissolvidas"] : null
      ] : [
        [`${nm} total`, `${n(a, 3)} mol/L`],
        fixo ? null : [`${nx} total`, `${n(b, 3)} mol/L`],
        [`${nx} livre para começar`, `${n(r.Xminimo, 3)} mol/L`, "com este metal"]
      ]),
      fixo ? criar("p", { classe: "limite" }, "Com o pH fixo, é ele que decide [OH⁻]. A concentração da solução 2 não entra, só o volume.") : null,
      avisoForca(r.I, modelo.ativ),
      r.forma ? aviso({ M: r.livreM, usada: r.Ifim, especies: [] }, modelo) : modelo.completa ? null : aviso({ M: r.livreM, especies: [] }, modelo)
    ].filter(Boolean));
    const KK = modelo.ativ ? "K_{ps}'" : "K_{ps}";
    um("passos-mis").replaceChildren(...[
      passo("Diluição ao misturar", `$${simboloTex(solido.simboloM, solido.zM)} = \\frac{${nt(c1, 4)} \\times ${nt(v1, 4)}}{${nt(total, 4)}} = ${nt(a, 4)}\\,\\mathrm{mol/L}`,
        fixo ? null : `$${simboloTex(solido.simboloX, solido.zX)} = \\frac{${nt(c2, 4)} \\times ${nt(v2, 4)}}{${nt(total, 4)}} = ${nt(b, 4)}\\,\\mathrm{mol/L}`),
      modelo.completa || solido.hidroxido ? passo("Íons livres antes de precipitar", modelo.completa ? "Uma parte de cada íon está em complexos ou protonada neste pH." : "O OH⁻ inclui o da própria água.", `$${simboloTex(solido.simboloM, solido.zM)} = ${nt(r.Mantes, 4)} \\quad ${simboloTex(solido.simboloX, solido.zX)} = ${nt(r.Xantes, 4)}`) : null,
      passo("Comparar Q com o Kps", `$Q = ${potencia(`(${nt(r.Mantes, 4)})`, solido.m)}\\,${potencia(`(${nt(r.Xantes, 4)})`, solido.x)} = ${nt(10 ** r.logQ, 3)}`, `$${KK} = ${nt(10 ** r.logK, 3)} \\quad Q ${r.forma ? ">" : igual ? "=" : "<"} ${KK}`),
      r.forma ? passo("Quanto precipita", `Saem p mol/L de sólido até Q voltar a ser igual ao Kps${modelo.completa ? ", com todas as espécies em equilíbrio" : ""}.`, `$p = ${nt(r.formado, 4)}\\,\\mathrm{mol/L} \\quad n = p \\times ${nt(total, 4)}\\,\\mathrm{mL} = ${nt(mmol, 4)}\\,\\mathrm{mmol}`, solido.massa ? `$${nt(mmol, 4)} \\times ${nt(solido.massa, 5)} = ${nt(mmol * solido.massa, 3)}\\,\\mathrm{mg}` : null) : null
    ].filter(Boolean));
  }

  // ---- Seletiva
  const EXEMPLOS = [
    { nome: "Iodeto e cloreto com Ag⁺", agente: "metal:Ag", ions: [["I", "0,01"], ["Cl", "0,01"]] },
    { nome: "Método de Mohr: Cl⁻ e CrO₄²⁻ com Ag⁺", agente: "metal:Ag", ions: [["Cl", "0,05"], ["CrO4", "0,005"]] },
    { nome: "Fe³⁺ e Mg²⁺ com OH⁻", agente: "anion:OH", ions: [["Fe3", "0,1"], ["Mg", "0,1"]] },
    { nome: "Cd²⁺ e Zn²⁺ com S²⁻", agente: "anion:S", ions: [["Cd", "0,01"], ["Zn", "0,01"]] },
    { nome: "Ba²⁺, Sr²⁺ e Ca²⁺ com SO₄²⁻", agente: "anion:SO4", ions: [["Ba", "0,01"], ["Sr", "0,01"], ["Ca", "0,01"]] },
    { nome: "Ba²⁺ e Sr²⁺ com CrO₄²⁻", agente: "anion:CrO4", ions: [["Ba", "0,01"], ["Sr", "0,01"]] }
  ];
  const nomeDe = (tipo, codigo) => { const [simbolo, z] = tipo === "anion" ? Dados.anions[codigo] : Dados.metais[codigo]; return ion(simbolo, z); };
  const oposto = tipo => tipo === "anion" ? "metal" : "anion";
  const agenteAtual = () => { const [tipo, codigo] = um("agente").value.split(":"); return { tipo, codigo }; };
  let contador = 0;
  function linhaIon(codigo, valor) {
    const agente = agenteAtual();
    const possiveis = Calculo.paresDe(agente.tipo, agente.codigo);
    const id = `ion-${contador++}`;
    const escolha = criar("select", { "aria-label": "Íon" }, possiveis.map(p => criar("option", { value: p }, nomeDe(oposto(agente.tipo), p))));
    if (possiveis.includes(codigo)) escolha.value = codigo;
    const linha = criar("div", { classe: "linha-ion" }, criar("label", {}, "Íon ", escolha), criar("label", {}, "mol/L ", criar("input", { id, classe: "numero", value: valor })),
      criar("button", { type: "button", classe: "pequeno", "aria-label": "Retirar este íon", aoclick: () => { linha.remove(); seletiva(); } }, "×"));
    return linha;
  }
  function usarExemplo(indice) {
    const exemplo = EXEMPLOS[indice];
    if (!exemplo) return;
    um("agente").value = exemplo.agente;
    um("ions").replaceChildren(...exemplo.ions.map(([codigo, valor]) => linhaIon(codigo, valor)));
  }
  function trocarAgente() {
    const agente = agenteAtual();
    const possiveis = Calculo.paresDe(agente.tipo, agente.codigo);
    um("ions").replaceChildren(...possiveis.slice(0, 2).map(codigo => linhaIon(codigo, "0,01")));
  }
  function seletiva() {
    const quadro = um("res-sel");
    quadro.replaceChildren();
    um("passos-sel").replaceChildren();
    um("leg-sel").replaceChildren();
    Grafico.limpar(um("g-sel"));
    const linhas = [...um("ions").children];
    um("mais-ion").disabled = linhas.length >= 6;
    linhas.forEach(linha => { linha.querySelector("button").disabled = linhas.length <= 1; });
    const agente = agenteAtual();
    const ions = linhas.map(linha => ({ codigo: linha.querySelector("select").value, c: lerCampo(linha.querySelector("input").id, { nome: "a concentração", min: 0, max: 5, aberto: true }) }));
    const I = lerCampo("i-sel", { nome: "a força iônica", min: 0, max: 0.5 });
    if (I === null || ions.some(({ c }) => c === null)) return;
    if (new Set(ions.map(({ codigo }) => codigo)).size < ions.length) {
      quadro.append(criar("p", { classe: "alerta" }, "O mesmo íon aparece duas vezes. Some as concentrações em uma linha só."));
      return;
    }
    const { lista, resta } = Calculo.seletiva(agente, ions, I);
    const np = nomeDe(agente.tipo, agente.codigo);
    const extra = agente.codigo === "OH" ? ["pH", p => Calculo.pHdoHidroxido(p, I).toFixed(2).replace(".", ",").replace("-", "−")] : agente.codigo === "S" ? ["pH com H₂S 0,1 mol/L", p => Calculo.pHdoSulfeto(p).toFixed(2).replace(".", ",").replace("-", "−")] : null;
    const nome = item => nomeDe(oposto(agente.tipo), item.codigo);
    const [primeiro, segundo] = lista;
    const porcento = item => 100 * item.restaNoSeguinte / item.c;
    quadro.append(...[
      criar("p", { classe: "veredito" }, `${nome(primeiro)} precipita primeiro`),
      segundo ? criar("p", {}, primeiro.separa ? `Dá para separar: quando o ${nome(segundo)} começa a precipitar, resta ${n(porcento(primeiro), 2)}% do ${nome(primeiro)} em solução.`
        : `Não separa bem: quando o ${nome(segundo)} começa a precipitar, ainda resta ${n(Math.min(100, porcento(primeiro)), 3)}% do ${nome(primeiro)} em solução. O critério aqui é 0,1%.`) : null,
      tabela(["Íon", "Sólido", `[${np}] em que começa`, ...(extra ? [extra[0]] : []), "Resta quando o seguinte começa"], lista.map(item => [
        nome(item), textoFormula(item.solido), `${n(10 ** item.comeca, 3)} mol/L`, ...(extra ? [extra[1](item.comeca)] : []), item.restaNoSeguinte === null ? "último" : `${n(item.restaNoSeguinte, 3)} mol/L (${n(Math.min(100, porcento(item)), 3)}%)`
      ]), { nome: "Ordem de precipitação" }),
      criar("p", { classe: "limite" }, `Só Kps: [${np}] é a concentração livre, não o total adicionado. Não conta complexos nem coprecipitação. De cada par, entra a forma mais solúvel da lista, que costuma ser a que precipita.${agente.codigo === "S" ? " O pH supõe solução saturada de H₂S, com 0,1 mol/L." : ""}`)
    ].filter(Boolean));
    const de = Math.floor(Math.min(...lista.map(i => i.comeca)) - 1);
    const ate = Math.min(1, Math.ceil(Math.max(...lista.map(i => i.comeca)) + 2));
    const xs = graus(de, Math.max(ate, de + 3), 400);
    const fim = xs[xs.length - 1];
    const series = lista.map((item, i) => ({ nome: nome(item), xs, ys: xs.map(x => Math.log10(resta(item, x))), traco: i, inteira: true }));
    const topo = Math.ceil(Math.log10(Math.max(...lista.map(i => i.c))) + 0.3);
    Grafico.montar(um("g-sel"), {
      eixoX: `[${np}] livre (mol/L)`, eixoY: "Íon em solução (mol/L)", x: [de, fim], y: [topo - 9, topo], logX: true, logY: true, series,
      faixas: segundo && primeiro.separa ? [{ de: primeiro.completa, ate: segundo.comeca, nome: "separação" }] : [],
      verticais: lista.map(item => ({ x: item.comeca, nome: `${nome(item)} começa` })),
      leitura: x => ({ ys: lista.map(item => Math.log10(resta(item, x))), texto: [`${np}: ${n(10 ** x, 2)} mol/L${extra ? ` · pH ${extra[1](x)}` : ""}`, ...lista.map(item => `${nome(item)}: ${n(resta(item, x), 3)} mol/L`)].join("\n") })
    });
    um("leg-sel").replaceChildren(Grafico.legenda(series));
    const colchete = (tipo, codigo) => { const [s, z] = tipo === "anion" ? Dados.anions[codigo] : Dados.metais[codigo]; return simboloTex(s, z); };
    const raiz = (dentro, q) => q === 1 ? dentro : q === 2 ? `\\sqrt{${dentro}}` : `\\left(${dentro}\\right)^{1/${q}}`;
    um("passos-sel").replaceChildren(...lista.map(item => {
      const outro = colchete(oposto(agente.tipo), item.codigo);
      return passo(`${textoFormula(item.solido)} começa a precipitar`, `$${expressaoK(item.solido)} = ${nt(10 ** item.logK, 3)}`,
        `$${colchete(agente.tipo, agente.codigo)} = ${raiz(`\\frac{K_{ps}}{${potencia(outro, item.n)}}`, item.q)} = ${raiz(`\\frac{${nt(10 ** item.logK, 3)}}{${potencia(`(${nt(item.c, 3)})`, item.n)}}`, item.q)} = ${nt(10 ** item.comeca, 3)}\\,\\mathrm{mol/L}`);
    }), ...(segundo ? [passo(`O que resta do ${nome(primeiro)}`, `Quando o ${nome(segundo)} começa a precipitar, [${np}] = ${n(10 ** segundo.comeca, 3)} mol/L.`,
      `$${colchete(oposto(agente.tipo), primeiro.codigo)} = ${raiz(`\\frac{${nt(10 ** primeiro.logK, 3)}}{${potencia(`(${nt(10 ** segundo.comeca, 3)})`, primeiro.q)}}`, primeiro.n)} ${primeiro.restaNoSeguinte < primeiro.c ? `= ${nt(primeiro.restaNoSeguinte, 3)}\\,\\mathrm{mol/L}` : `\\ge ${nt(primeiro.c, 3)}`}`)] : []));
  }

  // ---- Ligações
  function atualizar() {
    if (aba === "aba-sel") seletiva();
    else if (aba === "aba-mis") mistura();
    else solubilidade();
  }
  const logo = Comum.depois(atualizar);
  Comum.abas(document.querySelector(".abas"), nova => {
    aba = nova;
    // O quadro do sólido é um só: muda de aba junto com a pessoa, com o que já foi digitado.
    if (nova === "aba-sol") um("lado-sol").prepend(um("solido"));
    if (nova === "aba-mis") um("lado-mis").prepend(um("solido"));
    atualizar();
  });
  const grupo = (titulo, tipo, tabelaDe) => criar("optgroup", { label: titulo }, Object.keys(tabelaDe).filter(codigo => Calculo.paresDe(tipo, codigo).length > 1).map(codigo => criar("option", { value: `${tipo}:${codigo}` }, `${nomeDe(tipo, codigo)}, ${tabelaDe[codigo][2]}`)));
  um("agente").append(grupo("Ânions, para separar metais", "anion", Dados.anions), grupo("Metais, para separar ânions", "metal", Dados.metais));
  um("ex-sel").append(...EXEMPLOS.map((e, i) => criar("option", { value: i }, e.nome)), criar("option", { value: "x" }, "Montar a minha mistura"));
  um("filtro").addEventListener("input", () => { montarLista(); logo(); });
  um("ex-sel").addEventListener("change", () => { usarExemplo(um("ex-sel").value); seletiva(); });
  um("agente").addEventListener("change", () => { um("ex-sel").value = "x"; trocarAgente(); seletiva(); });
  um("mais-ion").addEventListener("click", () => {
    const usados = [...um("ions").querySelectorAll("select")].map(s => s.value);
    const agente = agenteAtual();
    um("ions").append(linhaIon(Calculo.paresDe(agente.tipo, agente.codigo).find(p => !usados.includes(p)), "0,01"));
    um("ex-sel").value = "x";
    seletiva();
  });
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
    form.addEventListener("input", logo);
  });
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv-comum").addEventListener("click", () => Comum.csv("solubilidade-ion-comum.csv", guardados.comum));
  um("csv-ph").addEventListener("click", () => Comum.csv("solubilidade-ph.csv", guardados.ph));
  for (const [botao, desenho, nome] of [["svg-comum", "g-comum", "solubilidade-ion-comum.svg"], ["svg-ph", "g-ph", "solubilidade-ph.svg"], ["svg-sel", "g-sel", "precipitacao-seletiva.svg"]]) um(botao).addEventListener("click", () => Comum.svg(nome, um(desenho)));
  montarLista();
  um("sal").value = String(Dados.solidos.findIndex(linha => linha[0] === "AgCl"));
  usarExemplo(0);
  atualizar();
})();
