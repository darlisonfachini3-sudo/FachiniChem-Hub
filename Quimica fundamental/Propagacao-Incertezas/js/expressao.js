// Lê uma fórmula em texto comum ou em LaTeX, calcula, deriva e escreve de volta em LaTeX.
// Nó: { t: "n", v } número, { t: "v", nome }, { t: "+" | "-" | "*" | "/" | "^", a, b }, { t: "f", f, a } função.
const Expressao = (() => {
  const GREGAS = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", epsilon: "ε", varepsilon: "ε", lambda: "λ", mu: "μ", nu: "ν", rho: "ρ", varrho: "ρ", sigma: "σ", tau: "τ", theta: "θ", phi: "φ", varphi: "φ", chi: "χ", omega: "ω", eta: "η", kappa: "κ", Omega: "Ω" };
  const FUNCOES = { ln: "ln", log: "log", exp: "exp", sqrt: "raiz", raiz: "raiz", sen: "sen", sin: "sen", cos: "cos", tan: "tan", tg: "tan", abs: "abs" };
  const ALTOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const LETRA = /[A-Za-zÀ-ÖØ-öø-ÿΑ-ωµ]/;

  function preparar(texto) {
    return texto
      .replace(/\\(?:left|right|displaystyle|bigl?|bigr|Bigl?|Bigr|limits)(?![a-zA-Z])/g, "")
      .replace(/\\\[|\\\]|\\\(|\\\)|\$/g, " ").replace(/\\(?:[,;:! ]|quad(?![a-z])|qquad(?![a-z]))|~/g, " ")
      .replace(/\{,\}/g, ",").replace(/\\(?:times|cdot|ast)(?![a-zA-Z])|[×·∙⋅]/g, "*").replace(/\\div(?![a-zA-Z])|÷/g, "/").replace(/[−–]/g, "-")
      .replace(/\\(?:mathrm|text|rm|mathit|mathbf|textrm|operatorname)\s*\{([^{}]*)\}/g, "$1")
      .replace(/√/g, "\\sqrt ")
      .replace(/[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, s => `^{${[...s].map(c => c === "⁻" ? "-" : c === "⁺" ? "" : ALTOS.indexOf(c)).join("")}}`)
      .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, s => `_{${[...s].map(c => "₀₁₂₃₄₅₆₇₈₉".indexOf(c)).join("")}}`);
  }

  /* Devolve { nome, no, variaveis }. nome é o que vem antes do "=", se houver. Lança um texto em português quando não entende. */
  function ler(original) {
    const partes = preparar(original).split("=");
    if (partes.length > 2) throw "Use só um sinal de igual.";
    let nome = "y";
    if (partes.length === 2) {
      const lado = analisar(partes[0], true);
      if (lado.t !== "v") throw "Antes do igual vai só o nome do resultado, como em C = m/V.";
      nome = lado.nome;
    }
    const no = analisar(partes[partes.length - 1]);
    const variaveis = [];
    (function andar(x) { if (x.t === "v" && !variaveis.includes(x.nome)) variaveis.push(x.nome); if (x.a) andar(x.a); if (x.b) andar(x.b); })(no);
    if (partes.length === 2 && variaveis.includes(nome)) throw `${nome} aparece dos dois lados do igual.`;
    return { nome, no, variaveis };
  }

  function analisar(texto) {
    let i = 0;
    const pula = () => { while (/\s/.test(texto[i] || "")) i++; };
    const ve = () => { pula(); return texto[i]; };
    const espera = sinal => { if (ve() !== sinal) throw texto[i] === undefined ? `Falta fechar com "${sinal}".` : `Esperava "${sinal}" antes de "${texto.slice(i, i + 8).trim()}".`; i++; };
    function soma() {
      let a = produto();
      while (ve() === "+" || ve() === "-") { const t = texto[i++]; a = { t, a, b: produto() }; }
      return a;
    }
    function comecaFator() {
      const c = ve();
      return c !== undefined && (/[\d.,({|[]/.test(c) || LETRA.test(c) || c === "\\");
    }
    function produto() {
      let a = sinal();
      for (;;) {
        const c = ve();
        if (c === "*" || c === "/") { i++; a = { t: c, a, b: sinal() }; }
        else if (comecaFator() && !(c === "|" && barras)) a = { t: "*", a, b: potencia() }; // produto sem sinal: 2 m V
        else return a;
      }
    }
    // O menos vale para a potência inteira: −x² é −(x²).
    function sinal() {
      const c = ve();
      if (c === "+") { i++; return sinal(); }
      if (c === "-") { i++; return { t: "*", a: { t: "n", v: -1 }, b: sinal() }; }
      return potencia();
    }
    function expoente() {
      if (ve() === "{") return entre("{", "}");
      if (texto[i] === "-" || texto[i] === "+") { const menos = texto[i++] === "-"; const x = potencia(); return menos ? { t: "*", a: { t: "n", v: -1 }, b: x } : x; }
      return potencia();
    }
    function potencia() {
      const base = primario();
      if (ve() === "^") { i++; return { t: "^", a: base, b: expoente() }; }
      return base;
    }
    let barras = 0;
    function entre(abre, fecha) {
      espera(abre);
      const antes = barras;
      barras = 0;
      if (ve() === fecha) throw "Há um par de parênteses ou chaves vazio.";
      const dentro = soma();
      barras = antes;
      espera(fecha);
      return dentro;
    }
    function subscrito() {
      i++;
      if (texto[i] === "{") {
        const fim = texto.indexOf("}", i);
        if (fim < 0) throw 'Falta fechar com "}".';
        const dentro = texto.slice(i + 1, fim).replace(/\s/g, "");
        i = fim + 1;
        if (!/^[\p{L}\d,.'+-]+$/u.test(dentro)) throw "No índice, use só letras e números.";
        return `_${dentro}`;
      }
      const junto = texto.slice(i).match(/^[\p{L}\d]+/u);
      if (!junto) throw "Falta o índice depois de _.";
      i += junto[0].length;
      return `_${junto[0]}`;
    }
    const indice = () => texto[i] === "_" ? subscrito() : "";
    function funcao(f) {
      if (f === "log" && texto[i] === "_") { const base = subscrito(); if (base !== "_10") throw "Só há log na base 10 e ln. Para outra base, use log(x)/log(base)."; }
      if (f === "raiz" && ve() === "[") { const n = entre("[", "]"); return { t: "^", a: argumento(f), b: { t: "/", a: { t: "n", v: 1 }, b: n } }; }
      // sen² x
      if (ve() === "^") { i++; const e = expoente(); return { t: "^", a: { t: "f", f, a: argumento(f) }, b: e }; }
      return { t: "f", f, a: argumento(f) };
    }
    function argumento(f) {
      const c = ve();
      if (c === "(") return entre("(", ")");
      if (c === "{") return entre("{", "}");
      if (c === undefined) throw `Falta o que vai dentro de ${f}.`;
      return sinal();
    }
    function primario() {
      const c = ve();
      if (c === undefined) throw "A fórmula termina antes da hora.";
      if (c === "(") return entre("(", ")");
      if (c === "[") return entre("[", "]");
      if (c === "{") return entre("{", "}");
      if (c === "|") { i++; barras++; const a = soma(); espera("|"); barras--; return { t: "f", f: "abs", a }; }
      const numero = texto.slice(i).match(/^(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?/);
      if (numero) { i += numero[0].length; return { t: "n", v: Number(numero[0].replace(",", ".")) }; }
      if (c === "\\") {
        const nome = texto.slice(i + 1).match(/^[a-zA-Z]+/)?.[0];
        if (!nome) throw `Não entendi "${texto.slice(i, i + 6)}".`;
        i += nome.length + 1;
        if (/^[dt]?frac$/.test(nome)) { const a = ve() === "{" ? entre("{", "}") : primario(); return { t: "/", a, b: ve() === "{" ? entre("{", "}") : primario() }; }
        if (nome === "pi") return { t: "n", v: Math.PI, pi: true };
        if (GREGAS[nome]) return { t: "v", nome: GREGAS[nome] + indice() };
        if (FUNCOES[nome]) return funcao(FUNCOES[nome]);
        throw `Não conheço o comando \\${nome}.`;
      }
      if (LETRA.test(c)) {
        const nome = texto.slice(i).match(/^[\p{L}µ][\p{L}µ\d']*/u)[0];
        i += nome.length;
        if (nome === "π") return { t: "n", v: Math.PI, pi: true };
        if (FUNCOES[nome]) return funcao(FUNCOES[nome]);
        return { t: "v", nome: nome + indice() };
      }
      if (c === ")" || c === "}" || c === "]") throw `Há um "${c}" sobrando.`;
      throw `Não entendi "${texto.slice(i, i + 6).trim()}".`;
    }
    const tudo = soma();
    if (ve() !== undefined) throw texto[i] === ")" || texto[i] === "}" ? `Há um "${texto[i]}" sobrando.` : `Não entendi "${texto.slice(i, i + 8).trim()}".`;
    return tudo;
  }

  const CONTA = { ln: Math.log, log: Math.log10, exp: Math.exp, raiz: Math.sqrt, sen: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs };
  // Vira uma função que recebe os valores na ordem de nomes. Rápida para repetir 100 mil vezes.
  function compilar(no, nomes) {
    if (no.t === "n") return () => no.v;
    if (no.t === "v") { const k = nomes.indexOf(no.nome); return x => x[k]; }
    const a = compilar(no.a, nomes);
    if (no.t === "f") { const f = CONTA[no.f]; return x => f(a(x)); }
    const b = compilar(no.b, nomes);
    return { "+": x => a(x) + b(x), "-": x => a(x) - b(x), "*": x => a(x) * b(x), "/": x => a(x) / b(x), "^": x => a(x) ** b(x) }[no.t];
  }
  const avaliar = (no, valores) => { const nomes = Object.keys(valores); return compilar(no, nomes)(nomes.map(n => valores[n])); };

  // ---- Derivada, já arrumada
  const num = v => ({ t: "n", v });
  const eh = (no, v) => no.t === "n" && no.v === v;
  const mais = (a, b) => eh(a, 0) ? b : eh(b, 0) ? a : a.t === "n" && b.t === "n" ? num(a.v + b.v) : { t: "+", a, b };
  const menos = (a, b) => eh(b, 0) ? a : eh(a, 0) ? vezes(num(-1), b) : a.t === "n" && b.t === "n" ? num(a.v - b.v) : { t: "-", a, b };
  const vezes = (a, b) => eh(a, 0) || eh(b, 0) ? num(0) : eh(a, 1) ? b : eh(b, 1) ? a : a.t === "n" && b.t === "n" && !a.pi && !b.pi ? num(a.v * b.v)
    : b.t === "n" && a.t !== "n" ? vezes(b, a) : a.t === "n" && b.t === "*" && b.a.t === "n" && !a.pi && !b.a.pi ? vezes(num(a.v * b.a.v), b.b)
      : a.t === "/" && eh(a.a, 1) ? sobre(b, a.b) : b.t === "/" && !eh(a, -1) ? sobre(vezes(a, b.a), b.b) : { t: "*", a, b };
  const sobre = (a, b) => eh(a, 0) ? num(0) : eh(b, 1) ? a : a.t === "*" && eh(a.a, -1) ? vezes(num(-1), { t: "/", a: a.b, b }) : { t: "/", a, b };
  const eleva = (a, b) => eh(b, 0) ? num(1) : eh(b, 1) ? a : { t: "^", a, b };
  const func = (f, a) => ({ t: "f", f, a });
  const tem = (no, x) => no.t === "v" ? no.nome === x : Boolean(no.a && tem(no.a, x) || no.b && tem(no.b, x));
  // x aparece uma vez só, multiplicando o resto?
  const fator = (no, x) => no.t === "v" ? no.nome === x : no.t === "*" && (fator(no.a, x) && !tem(no.b, x) || fator(no.b, x) && !tem(no.a, x));
  const aoQuadrado = (no, x) => no.t === "v" ? eleva(no, num(2)) : tem(no.a, x) ? { ...no, a: aoQuadrado(no.a, x) } : { ...no, b: aoQuadrado(no.b, x) };
  function derivar(no, x) {
    if (!tem(no, x)) return num(0);
    const { t, a, b } = no;
    if (t === "v") return num(1);
    const da = derivar(a, x);
    if (t === "f") {
      const fora = {
        ln: () => sobre(num(1), a), log: () => sobre(num(1), vezes(a, func("ln", num(10)))), exp: () => no, raiz: () => sobre(num(1), vezes(num(2), no)),
        sen: () => func("cos", a), cos: () => vezes(num(-1), func("sen", a)), tan: () => sobre(num(1), eleva(func("cos", a), num(2))), abs: () => sobre(a, no)
      }[no.f]();
      return vezes(fora, da);
    }
    const db = derivar(b, x);
    if (t === "+") return mais(da, db);
    if (t === "-") return menos(da, db);
    if (t === "*") return mais(vezes(da, b), vezes(a, db));
    // k/(x z) em relação a x: −k/(x² z), já simplificado.
    if (t === "/" && !tem(a, x) && fator(b, x)) return vezes(num(-1), sobre(a, aoQuadrado(b, x)));
    if (t === "/") return !tem(b, x) ? sobre(da, b) : !tem(a, x) ? vezes(num(-1), sobre(vezes(a, db), eleva(b, num(2)))) : sobre(menos(vezes(da, b), vezes(a, db)), eleva(b, num(2)));
    // potência
    if (!tem(b, x)) return vezes(vezes(b, eleva(a, b.t === "n" && !b.pi ? num(b.v - 1) : menos(b, num(1)))), da);
    if (!tem(a, x)) return vezes(vezes(no, func("ln", a)), db);
    return vezes(no, mais(vezes(db, func("ln", a)), sobre(vezes(b, da), a)));
  }

  // ---- De volta ao LaTeX
  const nomeTex = nome => { const [base, baixo] = nome.split("_"); const b = base.length > 1 ? `\\mathrm{${base}}` : base; return baixo ? `${b}_{\\mathrm{${baixo}}}` : b; };
  const nomeTexto = nome => { const [base, baixo] = nome.split("_"); return baixo === undefined ? base : /^\d+$/.test(baixo) ? base + [...baixo].map(d => "₀₁₂₃₄₅₆₇₈₉"[d]).join("") : nome; };
  const NIVEL = { "+": 1, "-": 1, "*": 2, "/": 4, "^": 3 };
  const nivel = no => no.t === "n" ? no.v < 0 ? 1 : 5 : no.t === "*" && eh(no.a, -1) ? 1 : NIVEL[no.t] ?? 5;
  function numeroTex(no) {
    if (no.pi) return "\\pi";
    const texto = Numeros.formatar(no.v, 10).replace(/(,\d*?)0+(?=$| ×)/, "$1").replace(/,(?=$| ×)/, "");
    return texto.replace("−", "-").replace(/ × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (tudo, altos) => ` \\times 10^{${[...altos].map(a => a === "⁻" ? "-" : ALTOS.indexOf(a)).join("")}}`);
  }
  function tex(no) {
    const dentro = (filho, minimo) => nivel(filho) < minimo ? `\\left(${tex(filho)}\\right)` : tex(filho);
    const { t, a, b } = no;
    if (t === "n") return numeroTex(no);
    if (t === "v") return nomeTex(no.nome);
    if (t === "f") return no.f === "raiz" ? `\\sqrt{${tex(a)}}` : no.f === "abs" ? `\\left|${tex(a)}\\right|` : `\\${no.f}\\left(${tex(a)}\\right)`;
    if (t === "+") return tex(b).startsWith("-") ? `${tex(a)} + \\left(${tex(b)}\\right)` : `${tex(a)} + ${tex(b)}`;
    if (t === "-") return `${tex(a)} - ${dentro(b, 2)}`;
    if (t === "*") return eh(a, -1) ? `-${dentro(b, 2)}` : `${dentro(a, 2)}${b.t === "n" || b.t === "^" && b.a.t === "n" || b.t === "*" && b.a.t === "n" ? " \\times " : "\\,"}${dentro(b, 2)}`;
    if (t === "/") return `\\frac{${tex(a)}}{${tex(b)}}`;
    return `${a.t === "n" && a.v >= 0 || a.t === "v" ? tex(a) : `\\left(${tex(a)}\\right)`}^{${tex(b)}}`;
  }

  return { ler, avaliar, compilar, derivar, tex, nomeTex, nomeTexto };
})();
