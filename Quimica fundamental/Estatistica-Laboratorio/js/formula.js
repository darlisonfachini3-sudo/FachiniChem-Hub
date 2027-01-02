// Transforma um pedaço de LaTeX em MathML, que o Chrome e o Firefox desenham sem biblioteca.
// Só conhece o que as contas daqui usam. Um comando desconhecido aparece escrito, sem quebrar a página.
const Formula = (() => {
  const ESPACO = "http://www.w3.org/1998/Math/MathML";
  const GREGAS = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", epsilon: "ε", varepsilon: "ε", lambda: "λ", Lambda: "Λ", mu: "μ", nu: "ν", pi: "π", rho: "ρ", sigma: "σ", Sigma: "Σ", tau: "τ", theta: "θ", phi: "φ", chi: "χ", omega: "ω", eta: "η", kappa: "κ", ell: "ℓ", infty: "∞", partial: "∂" };
  const SINAIS = { times: "×", cdot: "·", pm: "±", mp: "∓", approx: "≈", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", rightleftharpoons: "⇌", to: "→", rightarrow: "→", Rightarrow: "⇒", downarrow: "↓", sum: "∑", prod: "∏", gg: "≫", ll: "≪" };
  const NOMES = ["log", "ln", "exp", "sin", "cos", "tan", "sen", "max", "min"];

  const criar = (nome, filhos = [], atributos = {}) => {
    const item = document.createElementNS(ESPACO, nome);
    for (const [chave, valor] of Object.entries(atributos)) item.setAttribute(chave, valor);
    if (typeof filhos === "string") item.textContent = filhos;
    else item.append(...filhos);
    return item;
  };
  const grupo = itens => itens.length === 1 ? itens[0] : criar("mrow", itens);

  function ler(texto) {
    let i = 0;
    // O texto entre chaves, como está escrito, para \text e \mathrm.
    function cru() {
      if (texto[i] !== "{") return texto[i++] || "";
      let fundo = 1;
      const inicio = ++i;
      while (i < texto.length && fundo) {
        if (texto[i] === "{") fundo++;
        if (texto[i] === "}") fundo--;
        i++;
      }
      return texto.slice(inicio, i - 1);
    }
    function argumento() {
      while (texto[i] === " ") i++;
      if (texto[i] !== "{") return atomo() || criar("mrow");
      i++;
      const dentro = sequencia("}");
      i++;
      return grupo(dentro);
    }
    function comando() {
      const nome = texto.slice(i).match(/^\\([a-zA-Z]+|.)/);
      if (!nome) { i++; return criar("mrow"); }
      i += nome[0].length;
      const palavra = nome[1];
      if (palavra === "frac" || palavra === "dfrac") { const cima = argumento(); return criar("mfrac", [cima, argumento()]); }
      if (palavra === "sqrt") return criar("msqrt", [argumento()]);
      if (palavra === "bar") return criar("mover", [argumento(), criar("mo", "¯")], { accent: "true" });
      if (palavra === "text") return criar("mtext", cru());
      if (palavra === "mathrm") return criar("mi", cru(), { mathvariant: "normal" });
      if (palavra === "left") {
        // Os dois sinais ficam no mesmo grupo que o conteúdo, para crescerem até a altura dele.
        const cerca = () => { const sinal = texto[i++]; return sinal === "." ? criar("mrow") : criar("mo", sinal, { stretchy: "true", fence: "true" }); };
        const abre = cerca();
        const dentro = sequencia("\\right");
        i += 6;
        return criar("mrow", [abre, ...dentro, cerca()]);
      }
      if (GREGAS[palavra]) return criar("mi", GREGAS[palavra]);
      if (SINAIS[palavra]) return criar("mo", SINAIS[palavra]);
      if (NOMES.includes(palavra)) return criar("mrow", [criar("mi", palavra, { mathvariant: "normal" }), criar("mspace", [], { width: "0.15em" })]);
      if (palavra === "," || palavra === " " || palavra === ";") return criar("mspace", [], { width: palavra === ";" ? "0.5em" : "0.2em" });
      if (palavra === "quad") return criar("mspace", [], { width: "1.2em" });
      return criar("mtext", palavra);
    }
    function atomo() {
      const sinal = texto[i];
      if (sinal === undefined) return null;
      if (sinal === " ") { i++; return atomo(); }
      if (sinal === "\\") return comando();
      if (sinal === "{") { i++; const dentro = sequencia("}"); i++; return grupo(dentro); }
      const numero = texto.slice(i).match(/^\d+(?:(?:\{,\}|,)\d+)?/);
      if (numero) { i += numero[0].length; return criar("mn", numero[0].replace("{,}", ",")); }
      i++;
      if (/[a-zA-ZÀ-ÿΑ-ω%°‰]/.test(sinal)) return criar("mi", sinal);
      return criar("mo", sinal === "-" ? "−" : sinal, /[()[\]|]/.test(sinal) ? { stretchy: "false" } : {});
    }
    function sequencia(fim) {
      const itens = [];
      while (i < texto.length && !(fim && texto.startsWith(fim, i))) {
        let base = atomo();
        if (!base) break;
        let baixo = null;
        let cima = null;
        while (texto[i] === "_" || texto[i] === "^") {
          const qual = texto[i++];
          if (qual === "_") baixo = argumento();
          else cima = argumento();
        }
        if (baixo && cima) base = criar("msubsup", [base, baixo, cima]);
        else if (baixo) base = criar("msub", [base, baixo]);
        else if (cima) base = criar("msup", [base, cima]);
        itens.push(base);
      }
      return itens;
    }
    return sequencia(null);
  }

  // Devolve o elemento pronto para entrar na página.
  const desenhar = (texto, bloco = false) => criar("math", [criar("mrow", ler(texto))], bloco ? { display: "block" } : {});

  // Número já formatado pelo Numeros, em LaTeX: "1,80 × 10⁻¹⁰" vira 1,80 \times 10^{-10}.
  const ALTOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const numero = texto => texto
    .replace(/ × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (tudo, altos) => ` \\times 10^{${[...altos].map(a => a === "⁻" ? "-" : ALTOS.indexOf(a)).join("")}}`);
  return { desenhar, numero };
})();
