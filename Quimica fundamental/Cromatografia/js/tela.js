(() => {
  const { um, criar, lerCampo, avisar, n, nt, numeros, tabela, passo, maisMenos } = Comum;
  const semZero = x => n(x, 4).replace(/(,\d*?)0+(?=$| ×)/, "$1").replace(/,(?=$| ×)/, "");
  // Pratos: inteiro com três ou quatro algarismos, sem potência de 10 até um milhão.
  const pratos = N => N < 1e6 ? String(Number(N.toPrecision(3))).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") : n(N, 3);
  const pratosTex = N => pratos(N).replace(/\u202f/g, "\\,");
  let aba = "aba-cro";
  const guardados = {};
  const graus = (de, ate, q) => Array.from({ length: q + 1 }, (_, i) => de + (ate - de) * i / q);
  const qualidade = Rs => Rs >= 1.5 ? "separados até a base" : Rs >= 1 ? "quase separados" : Rs >= 0.5 ? "sobrepostos" : "parecem um pico só";

  // Lê linhas de números. Devolve null e explica no campo quando não dá.
  function lerLinhas(id, { colunas, maximo = colunas, oQue }) {
    const linhas = [];
    let erro = "";
    um(id).value.split(/\r?\n/).forEach((bruta, i) => {
      const linha = bruta.trim().replace(/\{,\}/g, ",").replace(/\s*(?:\\times|\\cdot|×)\s*(?=10)/g, "×");
      if (!linha || erro) return;
      const partes = (/[\t;]/.test(linha) ? linha.split(/\s*[\t;]\s*/) : linha.split(/\s+/)).filter(Boolean);
      const valores = partes.map(Numeros.ler);
      if (!linhas.length && valores.every(v => v === null)) return; // cabeçalho
      if (valores.includes(null)) erro = `Linha ${i + 1}: não entendi "${partes[valores.indexOf(null)].slice(0, 20)}".`;
      else if (valores.length < colunas || valores.length > maximo) erro = `Linha ${i + 1}: cada linha precisa de ${oQue}.`;
      else linhas.push(valores);
    });
    if (!erro && !linhas.length) erro = `Digite ${oQue}, uma linha para cada.`;
    avisar(um(id), erro);
    return erro ? null : linhas;
  }

  // ---- Do cromatograma
  function cromatograma() {
    const quadro = um("res-cro");
    quadro.replaceChildren();
    const tm = lerCampo("tm", { nome: "o tempo morto", min: 0, max: 1e5, aberto: true });
    const col = um("col").value.trim() ? lerCampo("col", { nome: "o comprimento", min: 0, max: 1e5, aberto: true }) : undefined;
    if (col === undefined) avisar(um("col"), "");
    const onde = um("onde").value;
    let linhas = lerLinhas("picos", { colunas: 2, maximo: 3, oQue: "tempo de retenção e largura" });
    if (linhas && tm !== null) {
      const ruim = linhas.findIndex(([t, w, as]) => t <= tm || w <= 0 || (as !== undefined && (as < 0.2 || as > 10)));
      const igual = linhas.some(([t], i) => linhas.some(([u], j) => j > i && t === u));
      const erro = ruim >= 0 ? linhas[ruim][0] <= tm ? `Pico ${ruim + 1}: o tempo de retenção precisa ser maior que o tempo morto.` : linhas[ruim][1] <= 0 ? `Pico ${ruim + 1}: a largura precisa ser maior que zero.` : `Pico ${ruim + 1}: a assimetria vai de 0,2 a 10.`
        : linhas.find(([t, w]) => w >= t) ? "A largura não pode ser maior que o tempo de retenção." : igual ? "Dois picos têm o mesmo tempo de retenção." : linhas.length > 30 ? "Aceita até 30 picos." : "";
      if (erro) { avisar(um("picos"), erro); linhas = null; }
    }
    const pronto = linhas && tm !== null && col !== null;
    um("resto-cro").hidden = !pronto;
    if (!pronto) return;
    const { picos, pares } = Calculo.cromatograma(linhas.map(([t, w, as]) => ({ t, w, as })), { tm, L: col ? col * 1e4 : null, onde });
    const critico = pares.length ? pares.reduce((a, b) => b.Rs < a.Rs ? b : a) : null;
    const media = picos.reduce((s, p) => s + p.N, 0) / picos.length;
    const caudas = picos.map((p, i) => ({ ...p, i })).filter(p => p.as !== 1);
    quadro.append(...[
      critico ? criar("p", { classe: `veredito${critico.Rs >= 1.5 ? "" : " fora"}` }, `Rs = ${n(critico.Rs, 3)}`) : criar("p", { classe: "veredito" }, `N = ${pratos(picos[0].N)} pratos`),
      critico ? criar("p", {}, `É o par mais difícil, picos ${critico.a + 1} e ${critico.b + 1}: ${qualidade(critico.Rs)}.`) : criar("p", {}, "Digite outro pico para calcular a resolução."),
      numeros([critico ? ["Seletividade do par, α", n(critico.alfa, 4)] : null, ["Pratos, média dos picos", pratos(media)], col ? ["Altura do prato, média", `${n(picos.reduce((s, p) => s + p.H, 0) / picos.length, 3)} µm`] : null, critico && critico.Rs < 1.5 ? ["Pratos para Rs = 1,5", pratos(critico.Nprecisa), "com os mesmos k e α"] : null]),
      picos[0].k < 1 ? criar("p", { classe: "alerta" }, `O pico 1 tem k = ${n(picos[0].k, 2)}: sai muito perto do tempo morto, onde outras substâncias da amostra também saem.`) : null,
      picos[picos.length - 1].k > 20 ? criar("p", { classe: "limite" }, "O último pico tem k maior que 20: a corrida é longa. Um eluente mais forte, mais temperatura ou um gradiente encurtam.") : null,
      caudas.length && onde !== "dez" ? criar("p", { classe: "alerta" }, "Há picos assimétricos. Os pratos foram calculados como se o pico fosse gaussiano e saem maiores do que são. Meça a largura a 10% da altura para usar a conta com cauda.") : null
    ].filter(Boolean));
    um("tab-picos").replaceChildren(tabela(["Pico", "tR (min)", "k", "N", "N efetivo", ...(col ? ["H (µm)"] : []), "B/A"], picos.map((p, i) => [String(i + 1), n(p.t, 4), n(p.k, 3), pratos(p.N), pratos(p.Nef), ...(col ? [n(p.H, 3)] : []), n(p.as, 2)]), { nome: "Picos" }));
    um("h-pares").hidden = !pares.length;
    um("tab-pares").replaceChildren(pares.length ? tabela(["Par", "α", "Rs", "Situação"], pares.map(p => ({ classe: p === critico ? "escolhida" : "", celulas: [`${p.a + 1} e ${p.b + 1}`, n(p.alfa, 4), n(p.Rs, 3), qualidade(p.Rs)] })), { nome: "Pares vizinhos" }) : "");

    const fim = Math.max(...picos.map(p => p.t + 6 * p.sigma * Math.max(1, p.as))) * 1.02;
    // Mais pontos perto de cada pico, para um pico fino não perder o topo.
    const xs = [...graus(0, fim, 400), ...picos.flatMap(p => graus(-6, 6 * Math.max(1, p.as), 80).map(s => p.t + s * p.sigma))].filter(x => x >= 0 && x <= fim).sort((a, b) => a - b);
    const maior = Math.max(...picos.map(p => 1 / p.sigma));
    const ys = xs.map(x => picos.reduce((s, p) => s + Calculo.sinal(p, x), 0) / maior);
    const topo = Math.max(...ys);
    Grafico.montar(um("g-cro"), { eixoX: "Tempo (min)", eixoY: "Sinal", x: [0, fim], y: [0, topo * 1.16], series: [{ nome: "sinal", xs, ys, traco: 0, inteira: true }], verticais: [{ x: tm, nome: "tM" }],
      letras: picos.length <= 14 ? picos.map((p, i) => ({ x: p.t, y: picos.reduce((s, q) => s + Calculo.sinal(q, p.t), 0) / maior + topo * 0.025, texto: String(i + 1) })) : [],
      leitura: x => { const perto = picos.reduce((a, p) => Math.abs(p.t - x) < Math.abs(a.t - x) ? p : a); return { ys: [], texto: `${n(x, 3)} min · k = ${n(Math.max(0, (x - tm) / tm), 2)}\nmais perto: pico ${picos.indexOf(perto) + 1}` }; } });
    guardados.cro = [["Pico", "tR (min)", "k", "N", "N efetivo", "H (µm)", "B/A"], ...picos.map((p, i) => [i + 1, p.t, p.k, p.N, p.Nef, p.H ?? "", p.as]), [], ["Par", "alfa", "Rs"], ...pares.map(p => [`${p.a + 1} e ${p.b + 1}`, p.alfa, p.Rs])];

    const q = critico ? picos[critico.b] : picos[0];
    const iq = picos.indexOf(q) + 1;
    const o = critico ? picos[critico.a] : null;
    const contaN = { base: `N = 16\\left(\\frac{t_R}{w}\\right)^2 = 16\\left(\\frac{${nt(q.t, 4)}}{${nt(q.w, 3)}}\\right)^2`, meia: `N = 5,545\\left(\\frac{t_R}{w_{1/2}}\\right)^2 = 5,545\\left(\\frac{${nt(q.t, 4)}}{${nt(q.w, 3)}}\\right)^2`, dez: q.as !== 1 ? `N = \\frac{41,7\\,(t_R/w_{0,1})^2}{B/A + 1,25} = \\frac{41,7\\,(${nt(q.t, 4)}/${nt(q.w, 3)})^2}{${nt(q.as, 3)} + 1,25}` : `N = 18,42\\left(\\frac{t_R}{w_{0,1}}\\right)^2 = 18,42\\left(\\frac{${nt(q.t, 4)}}{${nt(q.w, 3)}}\\right)^2` }[onde];
    const fatorW = { base: null, meia: "w = 1,699\\,w_{1/2}", dez: "w = 0,932\\,w_{0,1}" }[onde];
    um("passos-cro").replaceChildren(...[
      passo(`Retenção do pico ${iq}`, `$k = \\frac{t_R - t_M}{t_M} = \\frac{${nt(q.t, 4)} - ${nt(tm, 4)}}{${nt(tm, 4)}} = ${nt(q.k, 4)}`),
      passo(`Pratos do pico ${iq}`, `$${contaN} = ${pratosTex(q.N)}`),
      col ? passo("Altura do prato", `$H = \\frac{L}{N} = \\frac{${nt(col, 4)}\\,\\mathrm{cm}}{${pratosTex(q.N)}} = ${nt(q.H, 3)}\\,\\mathrm{µm}`) : null,
      o ? passo(`Seletividade dos picos ${critico.a + 1} e ${critico.b + 1}`, `$\\alpha = \\frac{k_2}{k_1} = \\frac{${nt(q.k, 4)}}{${nt(o.k, 4)}} = ${nt(critico.alfa, 4)}`) : null,
      o ? passo("Resolução", fatorW ? "Larguras na base, calculadas a partir das medidas para um pico gaussiano." : null, fatorW ? `$${fatorW}` : null, `$R_s = \\frac{2\\,(t_2 - t_1)}{w_1 + w_2} = \\frac{2\\,(${nt(q.t, 4)} - ${nt(o.t, 4)})}{${nt(o.base, 3)} + ${nt(q.base, 3)}} = ${nt(critico.Rs, 3)}`) : null
    ].filter(Boolean));
  }

  // ---- Purnell
  function melhorar() {
    const quadro = um("res-res");
    quadro.replaceChildren();
    const N = lerCampo("r-n", { nome: "os pratos", min: 10, max: 1e7 });
    const alfa = lerCampo("r-a", { nome: "a seletividade", min: 1, max: 20, aberto: true });
    const k = lerCampo("r-k", { nome: "a retenção", min: 0, max: 100, aberto: true });
    const tm = lerCampo("r-tm", { nome: "o tempo morto", min: 0, max: 1e4, aberto: true });
    const alvo = lerCampo("r-alvo", { nome: "a resolução", min: 0.3, max: 20 });
    const pronto = ![N, alfa, k, tm, alvo].includes(null);
    um("resto-res").hidden = !pronto;
    if (!pronto) return;
    const d = { N, alfa, k };
    const Rs = Calculo.resolucao(d);
    const preciso = Calculo.pratosPara({ Rs: alvo, alfa, k });
    const pr = x => x < 1e9 ? pratos(x) : n(x, 2);
    const [p1, p2] = Calculo.par({ ...d, tm });
    quadro.append(...[
      criar("p", { classe: `veredito${Rs >= alvo ? "" : " fora"}` }, `Rs = ${n(Rs, 3)}`), criar("p", {}, `Os picos estão ${qualidade(Rs).replace("parecem", "tão juntos que parecem")}.`),
      numeros([[`Pratos para Rs = ${semZero(alvo)}`, pr(preciso), preciso > N ? `${n(preciso / N, 2)} vezes os de agora` : "menos do que os de agora"], ["Tempo do 1º pico", `${n(p1.t, 4)} min`], ["Tempo do 2º pico", `${n(p2.t, 4)} min`], ["Largura na base", `${n(4 * p2.sigma, 2)} min`]]),
      preciso > N ? criar("p", { classe: "limite" }, `Só com uma coluna mais comprida, e a mesma velocidade, a corrida também fica ${n(preciso / N, 2)} vezes mais longa.`) : null
    ].filter(Boolean));
    const de = Math.max(0, p1.t - 6 * p1.sigma);
    const ate = p2.t + 6 * p2.sigma;
    const xs = graus(de, ate, 500);
    const um1 = x => Math.exp(-((x - p1.t) ** 2) / (2 * p1.sigma ** 2));
    const um2 = x => Math.exp(-((x - p2.t) ** 2) / (2 * p2.sigma ** 2));
    const soma = xs.map(x => um1(x) + um2(x));
    Grafico.montar(um("g-par"), { altura: 280, eixoX: "Tempo (min)", eixoY: "Sinal", x: [de, ate], y: [0, Math.max(...soma) * 1.1], series: [{ nome: "soma", xs, ys: soma, traco: 0, largura: 2.6 }, { nome: "1º", xs, ys: xs.map(um1), traco: 2 }, { nome: "2º", xs, ys: xs.map(um2), traco: 3 }] });
    const que = um("r-que").value;
    const faixa = { k: [0, Math.max(10, 2 * k)], alfa: [1, Math.max(1.3, 1 + 2.5 * (alfa - 1))], N: [0, N * 4] }[que];
    const eixo = { k: "Retenção do 2º pico, k", alfa: "Seletividade, α", N: "Pratos teóricos, N" }[que];
    const gx = graus(...faixa, 160);
    const conta = x => Calculo.resolucao({ ...d, [que]: x });
    const gy = gx.map(conta);
    Grafico.montar(um("g-res"), { altura: 300, eixoX: eixo, eixoY: "Rs", x: faixa, y: [0, Math.max(alvo, ...gy) * 1.12], series: [{ nome: "Rs", xs: gx, ys: gy, traco: 0 }], horizontais: [{ y: alvo, nome: `Rs = ${semZero(alvo)}` }], pontos: [{ x: d[que], y: Rs, nome: "agora" }], leitura: x => ({ ys: [conta(x)], texto: `${eixo.split(", ").pop()} = ${n(x, 3)}\nRs = ${n(conta(x), 3)}` }) });
    const mudancas = [["Coluna com o dobro de pratos", { N: 2 * N }, 2], ["Retenção k dobrada", { k: 2 * k }, (1 + 2 * k) / (1 + k)], ["Seletividade 0,05 maior", { alfa: alfa + 0.05 }, 1]];
    um("tab-mudar").replaceChildren(tabela(["Mudança", "Rs", "Tempo da corrida"], mudancas.map(([nome, novo, tempo]) => [nome, n(Calculo.resolucao({ ...d, ...novo }), 3), tempo === 1 ? "igual" : `${n(tempo, 2)} vezes`]), { nome: "Efeito de cada mudança" }),
      criar("p", { classe: "limite" }, "A resolução cresce só com a raiz de N. Aumentar k ajuda até cerca de 5; depois, quase só alonga a corrida. Mudar a fase móvel ou a coluna para aumentar α costuma render mais."));
    um("passos-res").replaceChildren(
      passo("Equação de Purnell", "$R_s = \\frac{\\sqrt{N}}{4} \\cdot \\frac{\\alpha - 1}{\\alpha} \\cdot \\frac{k}{1 + k}", `$R_s = \\frac{\\sqrt{${pratosTex(N)}}}{4} \\times \\frac{${nt(alfa - 1, 3)}}{${nt(alfa, 4)}} \\times \\frac{${nt(k, 3)}}{${nt(1 + k, 3)}} = ${nt(Rs, 3)}`),
      passo(`Pratos para Rs = ${semZero(alvo)}`, `$N = 16\\,R_s^2\\left(\\frac{\\alpha}{\\alpha - 1}\\right)^2\\left(\\frac{1 + k}{k}\\right)^2 = ${Formula.numero(pr(preciso)).replace(/\u202f/g, "\\,")}`));
  }

  // ---- van Deemter
  function deemter() {
    const quadro = um("res-van");
    quadro.replaceChildren();
    const dados = um("v-modo").value === "dados";
    um("v-termos").hidden = dados;
    um("v-dados").hidden = !dados;
    const u = lerCampo("v-u", { nome: "a velocidade", min: 0, max: 1e4, aberto: true });
    const L = lerCampo("v-L", { nome: "o comprimento", min: 0, max: 1e5, aberto: true });
    let termos = null;
    let pontos = [];
    if (dados) {
      pontos = lerLinhas("v-pontos", { colunas: 2, oQue: "u e H" }) || [];
      if (pontos.some(([a, b]) => a <= 0 || b <= 0)) avisar(um("v-pontos"), "u e H precisam ser maiores que zero.");
      else if (pontos.length) { termos = Calculo.ajustar(pontos); if (!termos) avisar(um("v-pontos"), "São precisas pelo menos três velocidades diferentes."); }
    } else {
      const [A, B, C] = ["A", "B", "C"].map(k => lerCampo(`v-${k}`, { nome: `o termo ${k}`, min: 0, max: 1e6 }));
      if (![A, B, C].includes(null)) termos = { A, B, C };
    }
    const pronto = termos && u !== null && L !== null;
    um("resto-van").hidden = !pronto;
    if (!pronto) return;
    const o = Calculo.otimo(termos);
    const H = Calculo.vanDeemter(termos, u);
    const N = L * 1e4 / H;
    const negativos = ["A", "B", "C"].filter(k => termos[k] < 0);
    quadro.append(...[
      criar("p", { classe: `veredito${o && !negativos.length ? "" : " fora"}` }, o ? `u ótima = ${n(o.u, 3)} mm/s` : "Sem velocidade ótima"),
      criar("p", {}, o ? `Nela, a altura do prato é a menor: ${n(o.H, 3)} µm, ou ${pratos(L * 1e4 / o.H)} pratos na coluna.` : "Com B ou C igual a zero ou negativo, a curva não tem mínimo."),
      numeros([[`H em ${semZero(u)} mm/s`, H > 0 ? `${n(H, 3)} µm` : "sem sentido", o && H > 0 ? `${n(H / o.H, 3)} vezes a mínima` : undefined], H > 0 ? ["Pratos nesta velocidade", pratos(N)] : null, ["Tempo morto", `${n(L * 10 / u / 60, 3)} min`, "L/u"],
        ...(dados ? ["A", "B", "C"].map(k => [`Termo ${k}`, termos[`s${k}`] ? maisMenos(termos[k], termos[`s${k}`]) : n(termos[k], 3), { A: "µm", B: "µm mm/s", C: "µm s/mm" }[k] + (termos.s === null ? "" : ", ± 1 desvio padrão")]) : [])]),
      negativos.length ? criar("p", { classe: "alerta" }, `O ajuste deu ${negativos.join(" e ")} negativo, o que não tem sentido físico. Faltam medidas, sobretudo em velocidades baixas, ou os dados têm muito erro.`) : null,
      dados && termos.gl === 0 ? criar("p", { classe: "alerta" }, "Com três medidas, a curva passa exatamente por elas e não dá para saber a incerteza.") : null,
      o && u > o.u && H > 0 ? criar("p", { classe: "limite" }, `Usar ${semZero(u)} mm/s, e não a ótima, deixa a corrida ${n(u / o.u, 2)} vezes mais rápida e custa ${n(100 * (1 - o.H / H), 2)}% dos pratos.`) : null
    ].filter(Boolean));
    const us = pontos.map(p => p[0]);
    const fim = Math.max(u * 1.4, o ? o.u * 3 : 0, ...us.map(x => x * 1.1));
    const de = Math.min(fim / 60, ...us, u);
    const xs = graus(Math.max(de * 0.6, fim / 400), fim, 400);
    const teto = Math.max(o ? o.H * 2.6 : 0, H * 1.2, ...pontos.map(p => p[1] * 1.12), 1e-9);
    const series = [{ nome: "H", xs, ys: xs.map(x => Calculo.vanDeemter(termos, x)), traco: 0, largura: 2.6 }, { nome: "A: caminhos diferentes", xs, ys: xs.map(() => termos.A), traco: 2 }, { nome: "B/u: difusão ao longo da coluna", xs, ys: xs.map(x => termos.B / x), traco: 3 }, { nome: "C u: troca lenta entre as fases", xs, ys: xs.map(x => termos.C * x), traco: 4 }];
    Grafico.montar(um("g-van"), { eixoX: "u (mm/s)", eixoY: "H (µm)", x: [0, fim], y: [Math.min(0, termos.A * 1.1), teto], series, verticais: o ? [{ x: o.u, nome: "ótima" }] : [], pontos: [...pontos.map(([x, y]) => ({ x, y, cor: "texto" })), { x: u, y: H, nome: "usada", oco: true }],
      leitura: x => x <= 0 ? null : ({ ys: [Calculo.vanDeemter(termos, x)], texto: `u = ${n(x, 3)} mm/s\nH = ${n(Calculo.vanDeemter(termos, x), 3)} µm` }) });
    um("leg-van").replaceChildren(Grafico.legenda(series));
    guardados.van = [["u (mm/s)", "H (µm)", "A", "B/u", "C u"], ...xs.map(x => [x, Calculo.vanDeemter(termos, x), termos.A, termos.B / x, termos.C * x]), ...(pontos.length ? [[], ["u medida", "H medida"], ...pontos] : [])];
    um("passos-van").replaceChildren(...[
      dados ? passo("Ajuste", "Mínimos quadrados, com todas as medidas com o mesmo peso.", `$A = ${nt(termos.A, 3)} \\quad B = ${nt(termos.B, 3)} \\quad C = ${nt(termos.C, 3)}`) : null,
      o ? passo("Onde H é mínima", "A derivada de H em relação a u vale zero.", "$-\\frac{B}{u^2} + C = 0", `$u = \\sqrt{\\frac{B}{C}} = \\sqrt{\\frac{${nt(termos.B, 3)}}{${nt(termos.C, 3)}}} = ${nt(o.u, 3)}\\,\\mathrm{mm/s}`, `$H_{min} = A + 2\\sqrt{B\\,C} = ${nt(o.H, 3)}\\,\\mathrm{µm}`) : null,
      passo("Na velocidade usada", `$H = ${nt(termos.A, 3)} + \\frac{${nt(termos.B, 3)}}{${nt(u, 3)}} + ${nt(termos.C, 3)} \\times ${nt(u, 3)} = ${nt(H, 3)}\\,\\mathrm{µm}`, H > 0 ? `$N = \\frac{L}{H} = ${pratosTex(N)}` : null)
    ].filter(Boolean));
  }

  // ---- Índice de retenção
  function indices() {
    const quadro = um("res-ind");
    quadro.replaceChildren();
    const rampa = um("i-modo").value === "rampa";
    um("c-itm").hidden = rampa;
    const tm = rampa ? 0 : lerCampo("i-tm", { nome: "o tempo morto", min: 0, max: 1e5, aberto: true });
    let alcanos = lerLinhas("i-alc", { colunas: 2, oQue: "carbonos e tempo de retenção" });
    if (alcanos && tm !== null) {
      const ordem = [...alcanos].sort((a, b) => a[0] - b[0]);
      const erro = ordem.some(([c]) => !Number.isInteger(c) || c < 1 || c > 100) ? "O número de carbonos é um inteiro de 1 a 100." : ordem.length < 2 ? "São precisos pelo menos dois alcanos." : ordem.some(([c, t], i) => i && (c === ordem[i - 1][0] || t <= ordem[i - 1][1])) ? "Cada alcano com mais carbonos precisa sair depois do anterior." : ordem[0][1] <= tm ? "O tempo dos alcanos precisa ser maior que o tempo morto." : "";
      if (erro) { avisar(um("i-alc"), erro); alcanos = null; } else alcanos = ordem;
    }
    const textos = um("i-x").value.trim().split(/[\s;]+/).filter(Boolean);
    const ts = textos.map(Numeros.ler);
    avisar(um("i-x"), !ts.length ? "Digite um ou mais tempos." : ts.includes(null) ? `Não entendi "${textos[ts.indexOf(null)].slice(0, 20)}".` : ts.length > 40 ? "Aceita até 40 tempos." : "");
    const pronto = alcanos && tm !== null && ts.length && ts.length <= 40 && !ts.includes(null);
    um("resto-ind").hidden = !pronto;
    if (!pronto) return;
    const lidos = ts.map(t => ({ t, r: Calculo.indice(alcanos, t, { tm, rampa }) }));
    const bons = lidos.filter(l => l.r);
    quadro.append(...[
      criar("p", { classe: `veredito${bons.length ? "" : " fora"}` }, bons.length ? bons.map(l => `${Math.round(l.r.valor)}`).join(" · ") : "Fora da faixa dos alcanos"),
      tabela(["tR (min)", "Índice", "Entre"], lidos.map(({ t, r }) => [n(t, 4), r ? n(r.valor, 5).replace(/^(\d+,\d).*/, "$1") : "fora da faixa", r ? `C${r.n} e C${r.N}` : "sem alcano dos dois lados"]), { nome: "Índices de retenção" }),
      criar("p", { classe: "limite" }, "Compare com índices medidos na mesma fase estacionária. Diferenças de 5 a 10 unidades entre laboratórios são comuns, então o índice apoia uma identificação, mas não a prova sozinho."),
      alcanos.some(([c], i) => i && c - alcanos[i - 1][0] > 1) ? criar("p", { classe: "alerta" }, "Falta alcano no meio da série. Entre dois alcanos distantes, o índice fica menos exato.") : null
    ].filter(Boolean));
    const xs = graus(alcanos[0][1], alcanos[alcanos.length - 1][1], 300);
    const conta = t => Calculo.indice(alcanos, t, { tm, rampa })?.valor ?? NaN;
    Grafico.montar(um("g-ind"), { eixoX: "Tempo de retenção (min)", eixoY: "Índice", x: [alcanos[0][1], alcanos[alcanos.length - 1][1]], y: [100 * alcanos[0][0] - 30, 100 * alcanos[alcanos.length - 1][0] + 40], series: [{ nome: "índice", xs, ys: xs.map(conta), traco: 0 }],
      pontos: [...alcanos.map(([c, t]) => ({ x: t, y: 100 * c, cor: "texto", nome: `C${c}` })), ...bons.map(l => ({ x: l.t, y: l.r.valor, oco: true }))], leitura: x => ({ ys: [conta(x)], texto: `${n(x, 3)} min\níndice ${Number.isFinite(conta(x)) ? Math.round(conta(x)) : "fora"}` }) });
    um("passos-ind").replaceChildren(
      passo("Equação", rampa ? "$I = 100\\left[n + (N - n)\\,\\frac{t_x - t_n}{t_N - t_n}\\right]" : "$I = 100\\left[n + (N - n)\\,\\frac{\\log t'_x - \\log t'_n}{\\log t'_N - \\log t'_n}\\right] \\quad t' = t_R - t_M"),
      ...bons.slice(0, 4).map(({ t, r }) => passo(`Composto em ${n(t, 4)} min`, rampa ? `$I = 100\\left[${r.n} + ${r.N - r.n} \\times \\frac{${nt(t, 4)} - ${nt(r.tn, 4)}}{${nt(r.tN, 4)} - ${nt(r.tn, 4)}}\\right] = ${Math.round(r.valor)}`
        : `$I = 100\\left[${r.n} + ${r.N - r.n} \\times \\frac{\\log ${nt(t - tm, 4)} - \\log ${nt(r.tn - tm, 4)}}{\\log ${nt(r.tN - tm, 4)} - \\log ${nt(r.tn - tm, 4)}}\\right] = ${Math.round(r.valor)}`)));
  }

  const atualizar = () => ({ "aba-cro": cromatograma, "aba-res": melhorar, "aba-van": deemter, "aba-ind": indices })[aba]();
  const logo = Comum.depois(atualizar);
  Comum.abas(document.querySelector(".abas"), nova => { aba = nova; atualizar(); });
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
    form.addEventListener("input", logo);
  });
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv-cro").addEventListener("click", () => Comum.csv("cromatograma.csv", guardados.cro));
  um("csv-van").addEventListener("click", () => Comum.csv("van-deemter.csv", guardados.van));
  um("svg-cro").addEventListener("click", () => Comum.svg("cromatograma.svg", um("g-cro")));
  um("svg-van").addEventListener("click", () => Comum.svg("van-deemter.svg", um("g-van")));
  atualizar();
})();
