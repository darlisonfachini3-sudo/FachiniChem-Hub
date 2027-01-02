// Gráfico em SVG, com leitura sob o mouse, o dedo ou as setas do teclado. Recebe as contas prontas.
const Grafico = (() => {
  const ESPACO = "http://www.w3.org/2000/svg";
  const PONTOS = 900;
  function criar(nome, atributos, pai, texto) {
    const item = document.createElementNS(ESPACO, nome);
    for (const [chave, valor] of Object.entries(atributos)) if (valor !== undefined) item.setAttribute(chave, valor);
    if (texto !== undefined) item.textContent = texto;
    pai.append(item);
    return item;
  }
  // As cores vão escritas no SVG para o arquivo baixado abrir fora da página.
  function cores() {
    const estilo = getComputedStyle(document.documentElement);
    const cor = nome => estilo.getPropertyValue(nome).trim();
    return { fundo: cor("--fundo"), painel: cor("--painel"), grade: cor("--borda"), borda: cor("--borda-campo"), texto: cor("--texto"), suave: cor("--texto-suave"), destaque: cor("--destaque"), erro: cor("--erro") };
  }
  // Curvas diferentes têm cor e traço diferentes, porque só a cor não basta.
  const TRACOS = [["destaque", ""], ["texto", ""], ["suave", "9 4"], ["texto", "2 5"], ["destaque", "12 4 2 4"], ["suave", "3 3"], ["texto", "14 4 3 4"], ["destaque", "4 4"]];
  const traco = (indice, c) => ({ stroke: c[TRACOS[indice % TRACOS.length][0]], "stroke-dasharray": TRACOS[indice % TRACOS.length][1] || undefined, "stroke-linecap": TRACOS[indice % TRACOS.length][1] === "2 5" ? "round" : undefined });

  function passoRedondo(tamanho, marcas) {
    const bruto = tamanho / marcas;
    const potencia = 10 ** Math.floor(Math.log10(bruto));
    return potencia * [1, 2, 5, 10].find(fator => fator * potencia >= bruto * 0.999);
  }
  function escrever(valor, passo) {
    if (Math.abs(valor) < passo / 1000) return "0";
    const casas = Math.max(0, -Math.floor(Math.log10(passo) + 1e-9));
    // Algarismos suficientes para duas marcas vizinhas não ficarem iguais.
    if (casas > 4 || Math.abs(valor) >= 1e6) return Numeros.formatar(valor, Math.min(9, Math.max(2, Math.floor(Math.log10(Math.abs(valor)) + 1e-9) - Math.floor(Math.log10(passo) + 1e-9) + 1)));
    return valor.toFixed(casas).replace(".", ",").replace("-", "−");
  }
  const potencia = valor => `10${[...String(valor)].map(s => s === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[s]).join("")}`;

  /* dados: { titulo, eixoX, eixoY, x: [menor, maior], y: [menor, maior], marcasX: [{ x, nome }], logX, logY,
       series: [{ nome, xs, ys, traco, largura, area }], pontos: [{ x, y, erro, nome, oco }],
       verticais: [{ x, nome, cor }], horizontais, faixas: [{ de, ate, nome }], leitura: x => texto, altura }
     Com logX ou logY, os valores já chegam em log₁₀ e as marcas são potências de 10. */
  function desenhar(svg, dados) {
    const c = cores();
    const largura = Math.max(280, Math.round(svg.parentElement.clientWidth || 600));
    const altura = dados.altura || Math.round(Math.min(460, Math.max(290, largura * 0.62)));
    const [x0, x1, y0, y1] = [66, largura - 18, dados.titulo ? 32 : 14, altura - 48];
    const [xa, xb] = dados.x;
    const [ya, yb] = dados.y;
    const X = valor => x0 + (valor - xa) / (xb - xa) * (x1 - x0);
    const Y = valor => y1 - (valor - ya) / (yb - ya) * (y1 - y0);
    svg.replaceChildren();
    for (const [chave, valor] of Object.entries({ viewBox: `0 0 ${largura} ${altura}`, width: largura, height: altura, "font-family": "'IBM Plex Sans','Segoe UI',sans-serif", "font-size": 12.5, xmlns: ESPACO })) svg.setAttribute(chave, valor);
    criar("rect", { width: largura, height: altura, fill: c.painel }, svg);
    criar("rect", { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: c.fundo, stroke: c.borda }, svg);
    const corte = `corte-${svg.id || Math.random().toString(36).slice(2)}`;
    criar("rect", { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, criar("clipPath", { id: corte }, criar("defs", {}, svg)));
    if (dados.titulo) criar("text", { x: x0, y: 19, fill: c.suave }, svg, dados.titulo);

    const marcas = (menor, maior, quantas, log, f) => {
      const passo = log ? Math.max(1, Math.ceil((maior - menor) / quantas)) : passoRedondo(maior - menor, quantas);
      for (let i = Math.ceil(menor / passo - 1e-9); i * passo <= maior + passo * 1e-9; i++) f(i * passo, log ? potencia(Math.round(i * passo)) : escrever(i * passo, passo));
    };
    const marcarX = (valor, texto) => {
      criar("line", { x1: X(valor), x2: X(valor), y1: y0, y2: y1, stroke: c.grade, "stroke-width": 0.7 }, svg);
      criar("text", { x: X(valor), y: y1 + 18, fill: c.suave, "text-anchor": "middle" }, svg, texto);
    };
    // Com marcasX, o eixo tem nomes no lugar de números.
    if (dados.marcasX) dados.marcasX.forEach(({ x, nome }) => marcarX(x, nome));
    else marcas(xa, xb, Math.min(9, Math.floor(largura / 68)), dados.logX, marcarX);
    marcas(ya, yb, 6, dados.logY, (valor, texto) => {
      criar("line", { x1: x0, x2: x1, y1: Y(valor), y2: Y(valor), stroke: valor === 0 && !dados.logY ? c.borda : c.grade, "stroke-width": 0.7 }, svg);
      criar("text", { x: x0 - 8, y: Y(valor) + 4, fill: c.suave, "text-anchor": "end" }, svg, texto);
    });
    criar("text", { x: (x0 + x1) / 2, y: altura - 9, fill: c.suave, "text-anchor": "middle" }, svg, dados.eixoX);
    criar("text", { x: 14, y: (y0 + y1) / 2, fill: c.suave, "text-anchor": "middle", transform: `rotate(-90 14 ${(y0 + y1) / 2})` }, svg, dados.eixoY);

    const dentro = criar("g", { "clip-path": `url(#${corte})` }, svg);
    const letreiro = (x, y, texto, estilo = {}, pai = svg) => criar("text", { x, y, fill: c.texto, stroke: c.fundo, "stroke-width": 4, "paint-order": "stroke", "text-anchor": "middle", ...estilo }, pai, texto);
    for (const { de, ate, nome } of dados.faixas || []) {
      const [a, b] = [Math.max(x0, X(de)), Math.min(x1, X(ate))];
      if (b <= a) continue;
      criar("rect", { x: a, y: y0, width: b - a, height: y1 - y0, fill: c.destaque, opacity: 0.13 }, dentro);
      if (nome && b - a > nome.length * 6.5) letreiro((a + b) / 2, y1 - 12, nome, { fill: c.destaque });
    }
    (dados.series || []).forEach((serie, indice) => {
      const { xs, ys } = serie;
      const salto = Math.max(1, Math.floor(xs.length / PONTOS));
      let caminho = "";
      let solto = true;
      for (let i = 0; i < xs.length; i++) {
        if (i % salto && i !== xs.length - 1 && !serie.inteira) continue;
        if (!Number.isFinite(ys[i])) { solto = true; continue; }
        // Um valor muito fora da tela não pode estourar o número escrito no SVG.
        caminho += `${solto ? "M" : "L"}${X(xs[i]).toFixed(1)} ${Math.min(1e5, Math.max(-1e5, Y(ys[i]))).toFixed(1)}`;
        solto = false;
      }
      if (serie.area) criar("path", { d: `${caminho}L${X(xs[xs.length - 1]).toFixed(1)} ${Y(Math.max(0, ya)).toFixed(1)}L${X(xs[0]).toFixed(1)} ${Y(Math.max(0, ya)).toFixed(1)}Z`, fill: c[TRACOS[(serie.traco ?? indice) % TRACOS.length][0]], opacity: 0.14 }, dentro);
      criar("path", { d: caminho, fill: "none", "stroke-width": serie.largura || 2, "stroke-linejoin": "round", ...traco(serie.traco ?? indice, c) }, dentro);
    });
    const ocupados = [];
    for (const { x, nome, cor } of dados.verticais || []) {
      if (x < xa || x > xb) continue;
      const tinta = c[cor || "suave"];
      criar("line", { x1: X(x), x2: X(x), y1: y0, y2: y1, stroke: tinta, "stroke-width": 1.3, "stroke-dasharray": "5 4" }, dentro);
      if (!nome) continue;
      const meia = nome.length * 3.4;
      let y = y0 + 17;
      const cx = Math.min(x1 - meia - 4, Math.max(x0 + meia + 4, X(x)));
      while (ocupados.some(o => Math.abs(o.x - cx) < o.meia + meia + 6 && Math.abs(o.y - y) < 15)) y += 16;
      ocupados.push({ x: cx, y, meia });
      letreiro(cx, y, nome, { fill: tinta });
    }
    for (const { y, nome, cor } of dados.horizontais || []) {
      if (y < ya || y > yb) continue;
      criar("line", { x1: x0, x2: x1, y1: Y(y), y2: Y(y), stroke: c[cor || "suave"], "stroke-width": 1.3, "stroke-dasharray": "5 4" }, dentro);
      if (nome) letreiro(x1 - 8, Y(y) - 6, nome, { fill: c[cor || "suave"], "text-anchor": "end" });
    }
    for (const { x, y, erro, nome, oco, cor } of dados.pontos || []) {
      const tinta = c[cor || "destaque"];
      if (erro) criar("path", { d: `M${X(x)} ${Y(y - erro)}V${Y(y + erro)}M${X(x) - 4} ${Y(y - erro)}h8M${X(x) - 4} ${Y(y + erro)}h8`, stroke: tinta, "stroke-width": 1.4 }, dentro);
      criar("circle", { cx: X(x), cy: Y(y), r: 4.8, fill: oco ? c.fundo : tinta, stroke: oco ? tinta : c.fundo, "stroke-width": oco ? 2 : 1.4 }, dentro);
      if (nome) letreiro(Math.min(x1 - nome.length * 3.4 - 4, Math.max(x0 + nome.length * 3.4 + 4, X(x))), Math.max(y0 + 14, Y(y) - 11), nome);
    }
    for (const { x, y, texto, lado } of dados.letras || []) letreiro(X(x), Y(y), texto, { "text-anchor": lado || "middle" }, dentro);

    svg.onpointermove = svg.onpointerleave = svg.onkeydown = null;
    svg.removeAttribute("tabindex");
    if (!dados.leitura) return;
    // Leitura de um ponto: o mouse escolhe o x, e as setas do teclado também.
    const camada = criar("g", { "pointer-events": "none" }, svg);
    let onde = null;
    const mostrar = valor => {
      camada.replaceChildren();
      onde = valor;
      if (valor === null) return;
      const lido = dados.leitura(valor);
      if (!lido) return;
      criar("line", { x1: X(valor), x2: X(valor), y1: y0, y2: y1, stroke: c.texto, "stroke-width": 1, opacity: 0.6 }, camada);
      for (const y of lido.ys || []) if (Number.isFinite(y) && y >= ya && y <= yb) criar("circle", { cx: X(valor), cy: Y(y), r: 4, fill: c.fundo, stroke: c.texto, "stroke-width": 2 }, camada);
      const linhas = lido.texto.split("\n");
      const caixa = Math.max(...linhas.map(linha => linha.length)) * 6.9 + 18;
      const esquerda = Math.min(x1 - caixa - 4, Math.max(x0 + 4, X(valor) + (X(valor) > (x0 + x1) / 2 ? -caixa - 12 : 12)));
      const topo = y1 - linhas.length * 17 - 18;
      criar("rect", { x: esquerda, y: topo, width: caixa, height: linhas.length * 17 + 10, rx: 5, fill: c.painel, stroke: c.borda }, camada);
      linhas.forEach((linha, i) => criar("text", { x: esquerda + 9, y: topo + 18 + i * 17, fill: c.texto }, camada, linha));
    };
    svg.setAttribute("tabindex", "0");
    svg.onpointermove = evento => {
      const caixa = svg.getBoundingClientRect();
      const px = (evento.clientX - caixa.left) * largura / caixa.width;
      mostrar(px < x0 || px > x1 ? null : xa + (px - x0) / (x1 - x0) * (xb - xa));
    };
    svg.onpointerleave = () => mostrar(null);
    svg.onkeydown = evento => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!passo) return;
      evento.preventDefault();
      mostrar(Math.min(xb, Math.max(xa, (onde ?? (xa + xb) / 2) + passo * (xb - xa) / 60)));
    };
    svg.onblur = () => mostrar(null);
  }

  // Legenda com a amostra do traço de cada curva.
  function legenda(nomes) {
    const c = cores();
    const lista = document.createElement("ul");
    lista.className = "legenda";
    nomes.forEach(item => {
      const { nome, traco: indice } = item;
      const linha = document.createElement("li");
      const svg = document.createElementNS(ESPACO, "svg");
      for (const [chave, valor] of Object.entries({ width: 34, height: 10, viewBox: "0 0 34 10", "aria-hidden": "true" })) svg.setAttribute(chave, valor);
      criar("path", { d: "M1 5H33", "stroke-width": 2.4, ...traco(indice, c) }, svg);
      linha.append(svg, nome);
      lista.append(linha);
    });
    return lista;
  }

  // Redesenha quando a largura muda.
  const ativos = new Map();
  let relogio = 0;
  addEventListener("resize", () => { clearTimeout(relogio); relogio = setTimeout(() => ativos.forEach((dados, svg) => svg.parentElement.clientWidth && desenhar(svg, dados)), 120); });
  const montar = (svg, dados) => { ativos.set(svg, dados); if (svg.parentElement.clientWidth) desenhar(svg, dados); };
  const refazer = () => ativos.forEach((dados, svg) => svg.parentElement.clientWidth && desenhar(svg, dados));
  const limpar = svg => { ativos.delete(svg); svg.replaceChildren(); svg.removeAttribute("height"); };
  return { montar, refazer, limpar, legenda };
})();
