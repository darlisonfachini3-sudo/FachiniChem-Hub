// Peças de tela iguais nas ferramentas de Análises clássicas. O original é o mesmo em todas as pastas.
const Comum = (() => {
  const um = id => document.getElementById(id);

  // Cria um elemento. Texto entra sempre como texto, nunca como HTML.
  function criar(nome, atributos = {}, ...filhos) {
    const item = document.createElement(nome);
    for (const [chave, valor] of Object.entries(atributos)) {
      if (valor === undefined || valor === null || valor === false) continue;
      if (chave === "classe") item.className = valor;
      else if (chave.startsWith("ao")) item.addEventListener(chave.slice(2), valor);
      else item.setAttribute(chave, valor === true ? "" : valor);
    }
    item.append(...filhos.flat().filter(filho => filho !== null && filho !== undefined && filho !== false));
    return item;
  }

  // ---- Química escrita: Ca3(PO4)2:4H2O vira Ca₃(PO₄)₂·4H₂O e Ca+2 vira Ca²⁺.
  const BAIXOS = "₀₁₂₃₄₅₆₇₈₉";
  const ALTOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const formula = texto => texto
    .replace(/:/g, "·")
    .replace(/([A-Za-z)\]])(\d+)/g, (tudo, antes, numero) => antes + [...numero].map(n => BAIXOS[n]).join(""));
  const carga = valor => valor === 0 ? "" : `${Math.abs(valor) === 1 ? "" : [...String(Math.abs(valor))].map(n => ALTOS[n]).join("")}${valor > 0 ? "⁺" : "⁻"}`;
  const ion = (texto, valor) => formula(texto) + carga(valor);
  // A mesma coisa para as contas em LaTeX.
  const formulaTex = texto => `\\mathrm{${formula(texto)}}`;
  const ionTex = (texto, valor) => `\\mathrm{${ion(texto, valor)}}`;

  // ---- Campos
  // Lê um número. Em caso de erro, explica embaixo do campo e devolve null.
  function lerCampo(id, { nome, min = -Infinity, max = Infinity, aberto = false, vazio, unidades = [] }) {
    const campo = um(id);
    const texto = campo.value.trim();
    if (!texto && vazio !== undefined) { avisar(campo, ""); return vazio; }
    const valor = Numeros.ler(unidades.length ? Numeros.semUnidade(texto, ...unidades) : texto);
    const fora = valor === null || valor > max || (aberto ? valor <= min : valor < min);
    if (fora) { avisar(campo, mensagem(texto, nome, valor, { min, max, aberto })); return null; }
    avisar(campo, /^[+-]?\d{1,3}\.\d{3}$/.test(texto) ? `Lido como ${Numeros.escrever(texto)}: o ponto é decimal.` : "", true);
    return valor;
  }
  function mensagem(texto, nome, valor, { min, max, aberto }) {
    const mostra = numero => Numeros.formatar(numero, 4).replace(/,0+(?=$| ×)/, "").replace(/(,\d*[1-9])0+(?=$| ×)/, "$1");
    const faixa = Number.isFinite(min) && Number.isFinite(max) ? `${aberto ? "maior que" : "de"} ${mostra(min)} ${aberto ? "e até" : "a"} ${mostra(max)}`
      : Number.isFinite(min) ? `${aberto ? "maior que" : "a partir de"} ${mostra(min)}` : Number.isFinite(max) ? `até ${mostra(max)}` : "";
    if (!texto) return `Digite ${nome}${faixa ? `: ${faixa}` : ""}.`;
    if (valor === null) return `Não entendi este número. Escreva, por exemplo, 0,01 ou 1 \\times 10^{-2}.`;
    return `Aceita ${faixa}.`;
  }
  function avisar(campo, texto, leve = false) {
    const rotulo = campo.closest("label") || campo.parentElement;
    let nota = rotulo.querySelector(":scope > .nota-campo");
    if (!nota) {
      if (!texto) { campo.removeAttribute("aria-invalid"); return; }
      nota = criar("small", { classe: "nota-campo", role: "alert" });
      rotulo.append(nota);
    }
    nota.textContent = texto;
    nota.classList.toggle("leve", leve);
    campo.setAttribute("aria-invalid", String(Boolean(texto) && !leve));
  }
  // Ao sair do campo, 1 \times 10^{-5} aparece como 1 × 10⁻⁵.
  const arrumarCampos = raiz => raiz.addEventListener("focusout", ({ target }) => {
    if (target.matches?.("input.numero")) target.value = Numeros.escrever(target.value.trim());
  });

  // Recalcula um pouco depois da última tecla.
  function depois(funcao, espera = 120) {
    let relogio = 0;
    return () => { clearTimeout(relogio); relogio = setTimeout(funcao, espera); };
  }

  // ---- Abas: botões com aria-controls e painéis com o id correspondente. As setas do teclado trocam de aba.
  function abas(lista, aoTrocar) {
    const botoes = [...lista.querySelectorAll("[role=tab]")];
    const escolher = (botao, foco) => {
      for (const outro of botoes) {
        const certo = outro === botao;
        outro.setAttribute("aria-selected", String(certo));
        outro.tabIndex = certo ? 0 : -1;
        um(outro.getAttribute("aria-controls")).hidden = !certo;
      }
      if (foco) botao.focus();
      aoTrocar?.(botao.getAttribute("aria-controls"));
    };
    lista.addEventListener("click", ({ target }) => { const botao = target.closest("[role=tab]"); if (botao) escolher(botao); });
    lista.addEventListener("keydown", evento => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!passo) return;
      evento.preventDefault();
      escolher(botoes[(botoes.indexOf(document.activeElement) + passo + botoes.length) % botoes.length], true);
    });
    return { escolher: id => escolher(botoes.find(botao => botao.getAttribute("aria-controls") === id)) };
  }

  // ---- Resultados
  const numeros = pares => criar("dl", { classe: "numeros" }, pares.filter(Boolean).map(([nome, valor, dica]) =>
    criar("div", {}, criar("dt", {}, nome), criar("dd", {}, valor), dica ? criar("dd", { classe: "dica" }, dica) : null)));
  const tabela = (cabecalho, linhas, atributos = {}) => criar("div", { classe: "rolagem", tabindex: 0, role: "region", "aria-label": atributos.nome || "Tabela" }, criar("table", {},
    criar("thead", {}, criar("tr", {}, cabecalho.map(texto => criar("th", { scope: "col" }, texto)))),
    criar("tbody", {}, linhas.map(linha => criar("tr", { classe: linha.classe }, (linha.celulas || linha).map(celula => criar("td", {}, celula)))))));
  // Um passo da conta: título, explicação e linhas em LaTeX.
  const passo = (titulo, ...partes) => criar("li", {}, criar("h3", {}, titulo), partes.flat().filter(Boolean).map(parte =>
    typeof parte === "string" && parte.startsWith("$") ? criar("div", { classe: "conta rolagem" }, Formula.desenhar(parte.slice(1), true)) : criar("p", {}, parte)));

  // ---- Arquivos
  function baixar(nome, conteudo, tipo) {
    const endereco = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    criar("a", { href: endereco, download: nome }).click();
    setTimeout(() => URL.revokeObjectURL(endereco), 1000);
  }
  // CSV para o Excel em português: ponto e vírgula, vírgula decimal e proteção contra fórmula escondida em texto.
  function csv(nome, linhas) {
    const celula = valor => {
      if (typeof valor === "number") return Number.isFinite(valor) ? String(valor).replace(".", ",") : "";
      const texto = /^[=+\-@]/.test(valor) ? `'${valor}` : String(valor);
      return /[;"\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
    };
    baixar(nome, "\uFEFF" + linhas.map(linha => linha.map(celula).join(";")).join("\r\n"), "text/csv;charset=utf-8");
  }
  const svg = (nome, desenho) => baixar(nome, new XMLSerializer().serializeToString(desenho), "image/svg+xml");

  // Escreve o número com os algarismos pedidos, como texto e como LaTeX.
  const n = (valor, algarismos = 4) => Numeros.formatar(valor, algarismos);
  const nt = (valor, algarismos = 4) => Formula.numero(n(valor, algarismos));
  // Valor e incerteza com as mesmas casas, a incerteza com dois algarismos: (3,80 ± 0,13) × 10⁻³.
  function maisMenos(valor, incerteza) {
    if (!(incerteza > 0) || !Number.isFinite(incerteza)) return n(valor, 4);
    const maior = Math.max(Math.abs(valor), incerteza);
    const ordem = Math.floor(Math.log10(maior));
    // O arredondamento pode subir uma ordem: 0,0996 com dois algarismos é 0,10.
    const ordemU = Number(incerteza.toExponential(1).split("e")[1]);
    const comum = ordem < -3 || ordem >= 5 || ordemU > 1 ? ordem : 0;
    const casas = Math.max(0, 1 - ordemU + comum);
    const escreve = x => (x / 10 ** comum).toFixed(Math.min(20, casas)).replace(".", ",").replace("-", "−");
    return comum ? `(${escreve(valor)} ± ${escreve(incerteza)}) × ${Numeros.escrever(`10^${comum}`)}` : `${escreve(valor)} ± ${escreve(incerteza)}`;
  }
  const maisMenosTex = (valor, incerteza) => Formula.numero(maisMenos(valor, incerteza)).replace("±", "\\pm");
  return { maisMenos, maisMenosTex, um, criar, formula, carga, ion, formulaTex, ionTex, lerCampo, avisar, arrumarCampos, depois, abas, numeros, tabela, passo, csv, svg, baixar, n, nt };
})();
