(() => {
  const { um, criar, lerCampo, avisar, n, nt, numeros, passo, tabela, maisMenos, maisMenosTex } = Comum;
  const D = Distribuicoes;
  const pTexto = p => p < 1e-4 ? "p < 0,0001" : `p = ${n(p, 2)}`;
  const pCurto = p => p < 1e-4 ? "< 0,0001" : n(p, 2);
  const glTexto = gl => Math.abs(gl - Math.round(gl)) < 1e-9 ? String(Math.round(gl)) : n(gl, 3);
  const pct = conf => `${Math.round(100 * conf)}%`;
  const com = (texto, unidade) => !unidade ? texto : unidade === "%" ? `${texto.includes("±") ? `(${texto})` : texto}%` : `${texto} ${unidade}`;
  const guardados = {};
  let aba = "aba-int";

  // ---- Entrada: uma série de medidas ou média, s e n.
  function lerSerie(id, minimo = 2) {
    const campo = um(id);
    if (!campo.value.trim()) { avisar(campo, `Digite pelo menos ${minimo} medidas.`); return null; }
    const { valores, erro } = Leitura.lerLista(campo.value);
    const falha = erro || (valores.length < minimo ? `São precisas pelo menos ${minimo} medidas.` : "");
    avisar(campo, falha);
    return falha ? null : Calculo.resumo(valores);
  }
  function lerResumo(media, s, quantas) {
    const m = media ? lerCampo(media, { nome: "a média" }) : 0;
    const d = lerCampo(s, { nome: "o desvio padrão", min: 0, aberto: true });
    let q = lerCampo(quantas, { nome: "o número de medidas", min: 2, max: 1e5 });
    if (q !== null && !Number.isInteger(q)) { avisar(um(quantas), "Precisa ser um número inteiro."); q = null; }
    return m === null || d === null || q === null ? null : { media: m, s: d, n: q };
  }
  function mostraModo(id, painel) {
    const lista = um(id).value === "lista";
    um(painel).querySelectorAll("[data-lista]").forEach(e => { e.hidden = !lista; });
    um(painel).querySelectorAll("[data-resumo]").forEach(e => { e.hidden = lista; });
    return lista;
  }
  // Medidas iguais têm s que é só ruído da conta com vírgula flutuante.
  const semDispersao = a => !(a.s > 1e-12 * Math.max(Math.abs(a.media), 1e-300));

  // ---- Gráficos
  const limites = (valores, folga = .12) => { const [a, b] = [Math.min(...valores), Math.max(...valores)]; const s = (b - a || Math.abs(b) || 1) * folga; return [a - s, b + s]; };
  // Colunas de pontos, uma por grupo, com a média e o intervalo ao lado.
  function desenhaGrupos(svg, grupos, conf, eixoY = "Medida") {
    const ics = grupos.map(g => g.n > 1 ? Calculo.intervalo(g, conf).ic : 0);
    const corta = nome => { const cabe = Math.max(4, Math.floor(((svg.parentElement.clientWidth || 600) - 90) / grupos.length / 7.5)); return nome.length > cabe ? `${nome.slice(0, cabe - 1)}…` : nome; };
    Grafico.montar(svg, {
      altura: 320, eixoX: "", eixoY, x: [.4, grupos.length + .6], y: limites(grupos.flatMap((g, i) => [...(g.valores || []), g.media - ics[i], g.media + ics[i]])), marcasX: grupos.map((g, i) => ({ x: i + 1, nome: corta(g.nome) })),
      pontos: grupos.flatMap((g, i) => [...(g.valores || []).map(y => ({ x: i + 1 - .12, y, cor: "suave" })), { x: i + 1 + .12, y: g.media, erro: ics[i], cor: "destaque" }])
    });
  }
  function desenhaCurva(svg, f, [de, ate], { zonas, valor, critico, letra, doisLados }) {
    const q = 240;
    const pontos = (a, b) => { const xs = Array.from({ length: q + 1 }, (_, i) => a + (b - a) * i / q); return { xs, ys: xs.map(f) }; };
    const tudo = pontos(de, ate);
    const topo = Math.max(...tudo.ys.filter(y => Number.isFinite(y) && y < 5)) * 1.12;
    Grafico.montar(svg, {
      altura: 300, eixoX: letra, eixoY: "Densidade", x: [de, ate], y: [0, topo],
      series: [{ nome: "curva", ...tudo, traco: 1 }, ...zonas.filter(([a, b]) => b > a).map(([a, b]) => ({ nome: "rejeição", ...pontos(a, b), traco: 0, area: true }))],
      verticais: [{ x: valor, nome: `${letra} calculado ${n(valor, 3)}`, cor: "destaque" }, { x: critico, nome: `crítico ${n(critico, 3)}` }, ...(doisLados ? [{ x: -critico }] : [])]
    });
  }
  function desenhaT(svg, r) {
    const alcance = Math.max(4, Math.abs(r.t) * 1.15, Math.abs(r.critico) * 1.25);
    const zonas = r.lado === "dois" ? [[-alcance, -r.critico], [r.critico, alcance]] : r.lado === "maior" ? [[r.critico, alcance]] : [[-alcance, -r.critico]];
    desenhaCurva(svg, t => D.densidadeT(t, r.gl), [-alcance, alcance], { zonas, valor: r.t, critico: r.lado === "menor" ? -r.critico : r.critico, letra: "t", doisLados: r.lado === "dois" });
  }
  const regraT = r => r.lado === "dois" ? `|t| ${r.rejeita ? ">" : "≤"} t crítico` : r.lado === "maior" ? `t ${r.rejeita ? ">" : "≤"} t crítico` : `t ${r.rejeita ? "<" : "≥"} −t crítico`;
  const passoDecisao = r => passo("Decisão", `${glTexto(r.gl)} ${r.gl === 1 ? "grau" : "graus"} de liberdade, teste ${r.lado === "dois" ? "dos dois lados" : "de um lado só"}.`, `$t_{crit} = ${nt(r.critico, 4)} \\quad ${r.lado === "dois" ? `|t| = ${nt(Math.abs(r.t), 4)}` : `t = ${nt(r.t, 4)}`} ${(r.lado === "dois" ? Math.abs(r.t) : r.t) > (r.lado === "menor" ? -r.critico : r.critico) ? ">" : "\\le"} ${nt(r.lado === "menor" ? -r.critico : r.critico, 4)}`, `${regraT(r)}, com ${pTexto(r.p)}: ${r.rejeita ? "a diferença é significativa" : "a diferença cabe no acaso"}.`);

  // ---- Média e intervalo
  function media() {
    const quadro = um("res-int");
    quadro.replaceChildren();
    const lista = mostraModo("n-modo", "aba-int");
    const a = lista ? lerSerie("n-lista") : lerResumo("n-media", "n-s", "n-n");
    const ref = lerCampo("n-ref", { nome: "o valor", vazio: NaN });
    const alvo = lerCampo("n-alvo", { nome: "o intervalo", min: 0, aberto: true, vazio: NaN });
    const conf = Number(um("n-conf").value);
    const un = um("n-un").value.trim();
    um("resto-int").hidden = true;
    if (!a) return;
    if (semDispersao(a)) { quadro.append(criar("p", { classe: "veredito" }, com(n(a.media, 4), un)), criar("p", { classe: "alerta" }, "As medidas são todas iguais. Sem dispersão, não há como estimar o intervalo: o aparelho pode não ter casas suficientes.")); return; }
    um("resto-int").hidden = false;
    const i = Calculo.intervalo(a, conf);
    const temRef = Number.isFinite(ref);
    const r = temRef ? Calculo.contraValor(a, ref, 1 - conf, um("n-lado").value) : null;
    const q = Number.isFinite(alvo) ? Calculo.quantas(a.s, alvo, conf) : null;
    const lado = um("n-lado").value;
    const FRASE = { dois: ["A média é diferente do valor de referência.", "A diferença para o valor de referência cabe no acaso."], maior: ["A média é maior que o valor de referência.", "Não dá para afirmar que a média é maior que o valor de referência."], menor: ["A média é menor que o valor de referência.", "Não dá para afirmar que a média é menor que o valor de referência."] };
    quadro.append(...[
      criar("p", { classe: "veredito" }, com(maisMenos(a.media, i.ic), un)),
      criar("p", {}, `Média de ${a.n} medidas, com o intervalo de ${pct(conf)} de confiança.`),
      numeros([["Desvio padrão (s)", com(n(a.s, 3), un)], a.media ? ["Desvio relativo", `${n(100 * a.s / Math.abs(a.media), 2)}%`] : null, ["Erro padrão (s/√n)", com(n(i.erro, 3), un)], ["t de Student", n(i.t, 4), `${i.gl} ${i.gl === 1 ? "grau" : "graus"} de liberdade`], r ? ["Diferença para a referência", com(n(r.dif, 3), un), pTexto(r.p)] : null]),
      r ? criar("p", {}, criar("b", {}, FRASE[lado][r.rejeita ? 0 : 1]), r.rejeita && lado === "dois" ? " Pode haver um erro sistemático." : "") : null,
      Number.isFinite(alvo) ? criar("p", {}, q === null ? "Para esse intervalo seriam precisas mais de 10 mil medidas. É melhor diminuir o desvio padrão." : `Para chegar a ± ${com(um("n-alvo").value.trim(), un)}, faça ${q} medidas no total, se o desvio padrão continuar este.`) : null,
      a.n < 4 ? criar("p", { classe: "limite" }, "Com tão poucas medidas, o t é grande e o intervalo fica largo.") : null
    ].filter(Boolean));
    um("q-gint").hidden = !lista;
    if (lista) Grafico.montar(um("g-int"), {
      altura: 300, eixoX: "Ordem da medida", eixoY: com("Medida", un && `(${un})`), x: [.5, a.n + .5], y: limites([...a.valores, a.media - i.ic, a.media + i.ic, ...(temRef && Math.abs(ref - a.media) < 20 * a.s ? [ref] : [])]), marcasX: a.valores.map((_, k) => ({ x: k + 1, nome: a.n <= 25 || (k + 1) % Math.ceil(a.n / 20) === 0 ? String(k + 1) : "" })),
      horizontais: [{ y: a.media, nome: "média", cor: "destaque" }, { y: a.media + i.ic }, { y: a.media - i.ic, nome: "" }, ...(temRef ? [{ y: ref, nome: "referência", cor: "texto" }] : [])], pontos: a.valores.map((y, k) => ({ x: k + 1, y, cor: "texto" }))
    });
    um("passos-int").replaceChildren(...[
      lista ? passo("Média e desvio padrão", `$\\bar{x} = \\frac{\\sum x_i}{n} = ${nt(a.media, 5)} \\quad s = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n - 1}} = ${nt(a.s, 4)}`) : null,
      passo("Intervalo de confiança", `t para ${pct(conf)} e n − 1 = ${i.gl}.`, `$\\bar{x} \\pm \\frac{t\\,s}{\\sqrt{n}} = ${nt(a.media, 5)} \\pm \\frac{${nt(i.t, 4)} \\times ${nt(a.s, 4)}}{\\sqrt{${a.n}}} = ${maisMenosTex(a.media, i.ic)}`),
      r ? passo("t contra a referência", `$t = \\frac{\\bar{x} - \\mu}{s/\\sqrt{n}} = \\frac{${nt(a.media, 5)} - ${ref < 0 ? `(${nt(ref, 5)})` : nt(ref, 5)}}{${nt(r.erro, 4)}} = ${nt(r.t, 4)}`) : null,
      r ? passoDecisao(r) : null
    ].filter(Boolean));
  }

  // ---- Duas médias
  const EX_T = [
    { nome: "Massa de moedas, duas séries (Harvey)", a: "3,080 3,094 3,107 3,056 3,112 3,174 3,198", b: "3,052 3,141 3,083 3,083 3,048" },
    { nome: "Pureza por dois analistas (Harvey)", a: "86,82 87,04 86,93 87,01 86,20 87,00", b: "81,01 86,15 81,73 83,19 80,27 83,93" },
    { nome: "Dois métodos nas mesmas amostras (Harvey)", tipo: "par", a: "129,5 89,6 76,6 52,2 110,8 50,4 72,4 141,4 75,0 34,1 60,3", b: "132,3 91,0 73,6 58,2 104,2 49,9 82,1 154,1 73,4 38,1 60,1" }
  ];
  function duas() {
    const quadro = um("res-t");
    quadro.replaceChildren();
    const par = um("t-tipo").value === "par";
    if (par) um("t-modo").value = "lista";
    um("c-tmodo").hidden = um("c-var").hidden = par;
    const lista = mostraModo("t-modo", "aba-t");
    const A = lista ? lerSerie("t-a1") : lerResumo("t-am", "t-as", "t-an");
    const B = lista ? lerSerie("t-b1") : lerResumo("t-bm", "t-bs", "t-bn");
    um("resto-t").hidden = true;
    if (!A || !B) return;
    if (par && A.n !== B.n) { avisar(um("t-b1"), `A tem ${A.n} medidas e B tem ${B.n}. Nos pares, as duas precisam ter a mesma quantidade, na mesma ordem.`); return; }
    const conf = Number(um("t-conf").value);
    const lado = um("t-lado").value;
    const r = par ? Calculo.pareado(A.valores, B.valores, 1 - conf, lado) : Calculo.duasMedias(A, B, 1 - conf, lado, um("t-var").value);
    if (!Number.isFinite(r.t) || (par ? r.d.s <= 1e-12 * Math.max(Math.abs(A.media), Math.abs(B.media)) : semDispersao(A) && semDispersao(B))) { quadro.append(criar("p", { classe: "alerta" }, par ? "A diferença é a mesma em todos os pares. Sem dispersão, o teste t não se aplica." : "As medidas são todas iguais dentro de cada série. Sem dispersão, o teste t não se aplica.")); return; }
    um("resto-t").hidden = false;
    const FRASE = { dois: ["As médias são diferentes", "Sem diferença significativa"], maior: ["A é maior que B", "Não dá para afirmar que A é maior"], menor: ["A é menor que B", "Não dá para afirmar que A é menor"] }[lado];
    quadro.append(...[
      criar("p", { classe: `veredito${r.rejeita ? "" : " fora"}` }, FRASE[r.rejeita ? 0 : 1]),
      criar("p", {}, r.rejeita ? `O acaso sozinho daria uma diferença assim em menos de ${pct(1 - conf)} das vezes (${pTexto(r.p)}).` : `O acaso sozinho explica a diferença (${pTexto(r.p)}). Isso não prova que as médias são iguais.`),
      numeros([["Diferença A − B", maisMenos(par ? r.d.media : r.dif, r.ic), `± ${pct(conf)} de confiança`], ["t calculado", n(r.t, 4)], ["t crítico", n(lado === "menor" ? -r.critico : r.critico, 4), `${glTexto(r.gl)} ${r.gl === 1 ? "grau" : "graus"} de liberdade`], ["Média A", n(A.media, 5), `s = ${n(A.s, 3)}, n = ${A.n}`], ["Média B", n(B.media, 5), `s = ${n(B.s, 3)}, n = ${B.n}`]]),
      par ? criar("p", { classe: "limite" }, "Nos pares, o teste olha só a diferença dentro de cada amostra.") : criar("p", { classe: "limite" }, r.juntas ? `Variâncias juntadas${um("t-var").value === "f" ? `, porque o teste F não viu diferença entre elas (${pTexto(r.f.p)})` : ""}.` : `Variâncias separadas, teste de Welch${um("t-var").value === "f" && r.f ? `, porque o teste F viu diferença entre elas (${pTexto(r.f.p)})` : ""}.`),
      !par && um("t-var").value === "juntas" && r.f?.rejeita ? criar("p", { classe: "alerta" }, `O teste F diz que as variâncias são diferentes (${pTexto(r.f.p)}). Use a opção de Welch.`) : null
    ].filter(Boolean));
    desenhaGrupos(um("g-ts"), par ? [{ nome: "Diferença A − B", ...r.d }] : [{ nome: "Série A", ...A }, { nome: "Série B", ...B }], conf, par ? "A − B" : "Medida");
    um("txt-ts").textContent = par ? "Se os dois jeitos dessem o mesmo resultado, as diferenças ficariam em torno de zero." : `Em destaque, a média de cada série com o intervalo de ${pct(conf)}.`;
    desenhaT(um("g-t"), r);
    um("passos-t").replaceChildren(...(par ? [
      passo("Diferenças", "Uma para cada par.", `$d_i = A_i - B_i \\quad \\bar{d} = ${nt(r.d.media, 4)} \\quad s_d = ${nt(r.d.s, 4)} \\quad n = ${r.d.n}`),
      passo("t", `$t = \\frac{\\bar{d}}{s_d/\\sqrt{n}} = \\frac{${nt(r.d.media, 4)}}{${nt(r.d.s, 4)}/\\sqrt{${r.d.n}}} = ${nt(r.t, 4)}`), passoDecisao(r)
    ] : [
      r.f && um("t-var").value === "f" ? passo("Teste F das variâncias", `$F = \\frac{s_{${r.f.trocou ? "B" : "A"}}^2}{s_{${r.f.trocou ? "A" : "B"}}^2} = ${nt(r.f.F, 4)} \\quad F_{crit} = ${nt(r.f.critico, 4)}`, r.f.rejeita ? "F passou do crítico: as variâncias ficam separadas." : "F não passou do crítico: as variâncias podem ser juntadas.") : null,
      r.juntas ? passo("Desvio padrão combinado", `$s_p = \\sqrt{\\frac{(n_A - 1)s_A^2 + (n_B - 1)s_B^2}{n_A + n_B - 2}} = ${nt(r.sp, 4)}`) : passo("Graus de liberdade", "Pela fórmula de Welch. Alguns livros arredondam.", `$\\nu = \\frac{(s_A^2/n_A + s_B^2/n_B)^2}{\\frac{(s_A^2/n_A)^2}{n_A - 1} + \\frac{(s_B^2/n_B)^2}{n_B - 1}} = ${nt(r.gl, 4)}`),
      passo("t", r.juntas ? `$t = \\frac{\\bar{x}_A - \\bar{x}_B}{s_p\\sqrt{1/n_A + 1/n_B}} = \\frac{${nt(r.dif, 4)}}{${nt(r.erro, 4)}} = ${nt(r.t, 4)}` : `$t = \\frac{\\bar{x}_A - \\bar{x}_B}{\\sqrt{s_A^2/n_A + s_B^2/n_B}} = \\frac{${nt(r.dif, 4)}}{${nt(r.erro, 4)}} = ${nt(r.t, 4)}`), passoDecisao(r)
    ]).filter(Boolean));
  }

  // ---- F
  function precisoes() {
    const quadro = um("res-f");
    quadro.replaceChildren();
    const lista = mostraModo("f-modo", "aba-f");
    const A = lista ? lerSerie("f-a1") : lerResumo(null, "f-as", "f-an");
    const B = lista ? lerSerie("f-b1") : lerResumo(null, "f-bs", "f-bn");
    um("resto-f").hidden = true;
    if (!A || !B) return;
    if (lista && (semDispersao(A) || semDispersao(B))) { quadro.append(criar("p", { classe: "alerta" }, "Uma das séries tem todas as medidas iguais. Sem dispersão, o teste F não se aplica.")); return; }
    um("resto-f").hidden = false;
    const conf = Number(um("f-conf").value);
    const r = Calculo.testeF(A, B, 1 - conf);
    const [maior, menor] = r.trocou ? ["B", "A"] : ["A", "B"];
    quadro.append(
      criar("p", { classe: `veredito${r.rejeita ? "" : " fora"}` }, r.rejeita ? `${menor} é mais precisa que ${maior}` : "Sem diferença significativa de precisão"),
      criar("p", {}, r.rejeita ? `As dispersões são diferentes demais para ser acaso (${pTexto(r.p)}).` : `O acaso explica a diferença entre os desvios padrão (${pTexto(r.p)}). Com poucas medidas, só diferenças grandes aparecem.`),
      numeros([["F calculado", n(r.F, 4)], ["F crítico", n(r.critico, 4), `${r.g1} e ${r.g2} graus de liberdade`], ["s de A", n(A.s, 3), `n = ${A.n}`], ["s de B", n(B.s, 3), `n = ${B.n}`]])
    );
    const alcance = Math.min(Math.max(r.F, r.critico) * 1.2, Math.max(r.F * 1.2, 60));
    desenhaCurva(um("g-f"), x => D.densidadeF(x, r.g1, r.g2), [0, alcance], { zonas: [[r.critico, alcance]], valor: r.F, critico: r.critico, letra: "F" });
    um("passos-f").replaceChildren(
      passo("F", "A maior variância vai em cima, então F nunca é menor que 1.", `$F = \\frac{s_{${maior}}^2}{s_{${menor}}^2} = \\frac{${nt(r.trocou ? B.s : A.s, 4)}^2}{${nt(r.trocou ? A.s : B.s, 4)}^2} = ${nt(r.F, 4)}`),
      passo("Decisão", `Teste dos dois lados: cada lado fica com metade de ${pct(1 - conf)}.`, `$F_{crit} = ${nt(r.critico, 4)} \\quad ${nt(r.F, 4)} ${r.rejeita ? ">" : "\\le"} ${nt(r.critico, 4)}`)
    );
  }

  // ---- Valor suspeito
  function valorSuspeito() {
    const quadro = um("res-q");
    quadro.replaceChildren();
    const a = lerSerie("q-lista", 3);
    um("resto-q").hidden = true;
    if (!a) return;
    if (a.n > 30) { avisar(um("q-lista"), "O teste Q vale até 30 medidas."); return; }
    if (semDispersao(a)) { quadro.append(criar("p", {}, "As medidas são todas iguais. Não há suspeito.")); return; }
    um("resto-q").hidden = false;
    const conf = Number(um("q-conf").value);
    const r = Calculo.suspeito(a.valores, 1 - conf);
    const mostra = v => Numeros.fixar(v, Math.min(8, Math.max(...a.valores.map(x => (String(x).split(".")[1] || "").length))));
    const mesmo = r.q.valor === r.g.valor;
    // Duas iguais e uma diferente: Q = 1 vem do arredondamento das leituras, e não prova nada.
    const empate = r.n === 3 && r.q.Q > 1 - 1e-9;
    const fora = r.q.rejeita && !empate;
    quadro.append(...[
      criar("p", { classe: `veredito${fora ? "" : " fora"}` }, empate ? "Não dá para decidir com estas três" : fora ? `${mostra(r.q.valor)} pode ser rejeitado` : `Mantenha ${mostra(r.q.valor)}`),
      criar("p", {}, empate ? "Duas medidas iguais e uma diferente dão sempre Q = 1, mesmo quando está tudo bem. Faça mais medidas." : fora ? `Está longe demais dos outros para ser acaso (${pTexto(r.q.p)}).` : `O valor mais afastado ainda cabe no acaso (${pTexto(r.q.p)}).`),
      numeros([["Q calculado", n(r.q.Q, 3)], ["Q crítico", n(r.q.critico, 3), `${r.n} medidas`], [`Grubbs, para ${mostra(r.g.valor)}`, n(r.g.G, 3), `crítico ${n(r.g.critico, 3)}, ${pTexto(r.g.p)}`], ["Média com todas", n(r.r.media, 4), `s = ${n(r.r.s, 2)}`], fora && mesmo ? ["Média sem o suspeito", n(r.sem.media, 4), `s = ${n(r.sem.s, 2)}`] : null]),
      !empate && mesmo && r.q.rejeita !== r.g.rejeita ? criar("p", { classe: "alerta" }, `Os dois testes discordam: Grubbs ${r.g.rejeita ? "rejeitaria" : "manteria"} este valor. O caso está no limite, então procure a causa antes de decidir.`) : null,
      !mesmo && (r.q.rejeita || r.g.rejeita) ? criar("p", { classe: "alerta" }, `Os testes apontam valores diferentes: Q olha ${mostra(r.q.valor)} e Grubbs olha ${mostra(r.g.valor)}. Pode haver mais de um valor estranho.`) : null,
      fora ? criar("p", { classe: "limite" }, "Rejeitar pede um motivo: procure um erro de pesagem, de leitura ou de anotação. Use o teste uma vez só em cada série, e diga no relatório que um valor saiu.") : null,
      r.n === 3 && !empate ? criar("p", { classe: "limite" }, "Com três medidas, o teste quase nunca consegue rejeitar. Faça mais medidas.") : null
    ].filter(Boolean));
    Grafico.montar(um("g-q"), { altura: 300, eixoX: "Ordem da medida", eixoY: "Medida", x: [.5, a.n + .5], y: limites(a.valores), marcasX: a.valores.map((_, k) => ({ x: k + 1, nome: String(k + 1) })), horizontais: [{ y: r.r.media, nome: "média" }], pontos: a.valores.map((y, k) => ({ x: k + 1, y, cor: y === r.q.valor ? "destaque" : "texto", oco: y === r.q.valor, nome: y === r.q.valor ? "suspeito" : undefined })) });
    um("passos-q").replaceChildren(
      passo("Q de Dixon", "A distância até o vizinho, dividida pela faixa toda.", `$Q = \\frac{|${nt(r.q.valor, 5)} - ${nt(r.q.vizinho, 5)}|}{${nt(r.faixa, 4)}} = ${nt(r.q.Q, 3)} \\quad Q_{crit} = ${nt(r.q.critico, 3)}`),
      passo("G de Grubbs", "A distância até a média, em desvios padrão.", `$G = \\frac{|${nt(r.g.valor, 5)} - ${nt(r.r.media, 5)}|}{${nt(r.r.s, 4)}} = ${nt(r.g.G, 3)} \\quad G_{crit} = ${nt(r.g.critico, 3)}`)
    );
  }

  // ---- ANOVA
  const EX_A = [
    { nome: "Sulfanilamida por quatro analistas (Harvey)", dados: "A: 94,09 94,64 95,08 94,54 95,38 93,62\nB: 99,55 98,24 101,1 100,4 100,1\nC: 95,14 94,62 95,28 94,59 94,24\nD: 93,88 94,23 96,05 93,89 94,95 95,49" },
    { nome: "Resistividade do silício, cinco aparelhos (NIST)", dados: "1º: 196,3052 196,1240 196,1890 196,2569 196,3403\n2º: 196,3042 196,3825 196,1669 196,3257 196,0422\n3º: 196,1303 196,2005 196,2889 196,0343 196,1811\n4º: 196,2795 196,1748 196,1494 196,1485 195,9885\n5º: 196,2119 196,1051 196,1850 196,0052 196,2090" }
  ];
  function grupos() {
    const quadro = um("res-a");
    quadro.replaceChildren();
    const lido = Leitura.lerGrupos(um("a-dados").value, um("a-sentido").value);
    const g = lido.grupos;
    const curto = g.find(x => x.valores.length < 2);
    const falha = lido.erro || (g.length < 2 ? "Digite pelo menos dois grupos." : g.length > 12 ? "Até 12 grupos de cada vez." : curto ? `${curto.nome}: são precisas pelo menos duas medidas.` : "");
    avisar(um("a-dados"), falha);
    um("resto-a").hidden = true;
    if (falha) return;
    const conf = Number(um("a-conf").value);
    const r = Calculo.anova(g, 1 - conf);
    if (!(r.s > 1e-12 * Math.max(...r.g.map(x => Math.abs(x.media)), 1e-300))) { quadro.append(criar("p", { classe: "alerta" }, "As medidas são todas iguais dentro de cada grupo. Sem dispersão, a ANOVA não se aplica.")); return; }
    um("resto-a").hidden = false;
    const tk = Calculo.tukey(r, 1 - conf);
    const disp = Calculo.dispersoes(g, .05);
    const quais = tk.pares.filter(p => p.rejeita);
    quadro.append(...[
      criar("p", { classe: `veredito${r.rejeita ? "" : " fora"}` }, r.rejeita ? "Pelo menos um grupo é diferente" : "Sem diferença significativa entre os grupos"),
      criar("p", {}, r.rejeita ? `As médias estão mais espalhadas do que o erro das medidas explica (${pTexto(r.p)}).` : `O erro das medidas explica a diferença entre as médias (${pTexto(r.p)}).`),
      numeros([["F calculado", n(r.F, 4)], ["F crítico", n(r.critico, 4), `${r.g1} e ${r.g2} graus de liberdade`], ["s dentro dos grupos", n(r.s, 3), "erro das medidas"], ["s entre os grupos", r.sEntre ? n(r.sEntre, 3) : "0", r.sEntre ? "além do erro das medidas" : "nada além do erro"]]),
      r.rejeita ? criar("p", {}, quais.length ? `Pares que diferem: ${quais.slice(0, 8).map(p => `${p.a} e ${p.b}`).join("; ")}${quais.length > 8 ? " e outros" : ""}.` : "O teste de Tukey não aponta nenhum par sozinho. O caso está no limite.") : null,
      disp?.rejeita ? criar("p", { classe: "alerta" }, `As dispersões dos grupos parecem diferentes (${pTexto(disp.p)}, teste de Brown-Forsythe). A ANOVA supõe que são iguais, então leia o resultado com cuidado.`) : null
    ].filter(Boolean));
    desenhaGrupos(um("g-a"), r.g, conf);
    const sinal = p => ({ celulas: [`${p.a} e ${p.b}`, maisMenos(p.dif, p.ic), pCurto(p.p), p.rejeita ? "sim" : "não"], classe: p.rejeita ? "escolhida" : undefined });
    um("tab-pares").replaceChildren(tabela(["Par", "Diferença", "p", "Diferem?"], tk.pares.map(sinal), { nome: "Comparação dos pares" }));
    um("tab-a").replaceChildren(tabela(["Origem", "Soma de quadrados", "Graus de liberdade", "Quadrado médio", "F"], [["Entre os grupos", n(r.entre, 4), String(r.g1), n(r.qe, 4), n(r.F, 4)], ["Dentro dos grupos", n(r.dentro, 4), String(r.g2), n(r.qd, 4), ""], ["Total", n(r.total, 4), String(r.N - 1), "", ""]], { nome: "ANOVA" }));
    guardados.a = [["Grupo", "n", "Média", "s"], ...r.g.map(x => [x.nome, x.n, x.media, x.s]), [], ["Origem", "Soma de quadrados", "gl", "Quadrado médio", "F", "p"], ["Entre", r.entre, r.g1, r.qe, r.F, r.p], ["Dentro", r.dentro, r.g2, r.qd], [], ["Par", "Diferença", "IC", "p", "Diferem"], ...tk.pares.map(p => [`${p.a} e ${p.b}`, p.dif, p.ic, p.p, p.rejeita ? "sim" : "não"])];
    um("passos-a").replaceChildren(
      passo("Média geral", `$\\bar{x} = ${nt(r.geral, 5)} \\quad N = ${r.N} \\quad k = ${r.g.length}`),
      passo("Entre os grupos", "Quanto cada média se afasta da média geral.", `$SQ_E = \\sum n_i(\\bar{x}_i - \\bar{x})^2 = ${nt(r.entre, 4)} \\quad QM_E = \\frac{SQ_E}{k - 1} = ${nt(r.qe, 4)}`),
      passo("Dentro dos grupos", "Quanto as medidas se afastam da média do próprio grupo.", `$SQ_D = \\sum\\sum (x_{ij} - \\bar{x}_i)^2 = ${nt(r.dentro, 4)} \\quad QM_D = \\frac{SQ_D}{N - k} = ${nt(r.qd, 4)}`),
      passo("F", `$F = \\frac{QM_E}{QM_D} = ${nt(r.F, 4)} ${r.rejeita ? ">" : "\\le"} F_{crit} = ${nt(r.critico, 4)}`),
      passo("Pares (Tukey-Kramer)", "Um par difere quando a diferença passa desta margem.", `$q_{crit}\\sqrt{\\frac{QM_D}{2}\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)} \\quad q_{crit} = ${nt(tk.critico, 4)}`)
    );
  }

  const atualizar = () => ({ "aba-int": media, "aba-t": duas, "aba-f": precisoes, "aba-q": valorSuspeito, "aba-a": grupos })[aba]();
  const logo = Comum.depois(atualizar);
  Comum.abas(document.querySelector(".abas"), nova => { aba = nova; atualizar(); });
  const exemplos = (id, lista) => um(id).append(...lista.map((e, i) => criar("option", { value: i }, e.nome)), criar("option", { value: "x" }, "As minhas medidas"));
  exemplos("t-ex", EX_T);
  exemplos("a-ex", EX_A);
  const usarT = e => { um("t-tipo").value = e.tipo || "f"; um("t-modo").value = "lista"; um("t-a1").value = e.a.replace(/ /g, "\n"); um("t-b1").value = e.b.replace(/ /g, "\n"); um("t-var").value = "f"; };
  const usarA = e => { um("a-dados").value = e.dados; um("a-sentido").value = "linha"; };
  um("t-ex").addEventListener("change", () => { const e = EX_T[um("t-ex").value]; if (e) usarT(e); duas(); });
  um("a-ex").addEventListener("change", () => { const e = EX_A[um("a-ex").value]; if (e) usarA(e); grupos(); });
  for (const id of ["t-a1", "t-b1"]) um(id).addEventListener("input", () => { um("t-ex").value = "x"; });
  um("a-dados").addEventListener("input", () => { um("a-ex").value = "x"; });
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", evento => { evento.preventDefault(); atualizar(); });
    form.addEventListener("input", logo);
  });
  Comum.arrumarCampos(document.querySelector("main"));
  um("csv-a").addEventListener("click", () => Comum.csv("anova.csv", guardados.a));
  um("svg-a").addEventListener("click", () => Comum.svg("grupos.svg", um("g-a")));
  usarT(EX_T[0]);
  usarA(EX_A[0]);
  atualizar();
})();
