// Ler e mostrar números em português, também escritos em LaTeX.
const Numeros = (() => {
  const EXPOENTES = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const NUMERO = String.raw`[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)`;

  // Tira o que no LaTeX é só aparência e troca os comandos pelo sinal que eles desenham.
  function semLatex(texto) {
    return texto
      .replace(/\\[()[\]]|\$/g, "")
      .replace(/\\(?:left|right|displaystyle)(?![a-z])/gi, "")
      .replace(/\\(?:[,;:! ]|quad(?![a-z])|thinspace(?![a-z]))|~/gi, " ")
      .replace(/\\num\s*\{([^{}]*)\}/g, "$1")
      .replace(/\{,\}/g, ",")
      .replace(/\\(?:times|cdot|ast)(?![a-z])/g, "×")
      .replace(/\\(?:mathrm|text|rm|mathit|mathbf|textrm)\s*\{([^{}]*)\}/g, "$1")
      .replace(/−/g, "-");
  }

  // Separa em número e expoente de 10, guardando os algarismos como foram digitados. Devolve null se não for um número.
  function partes(texto) {
    const limpo = semLatex(texto)
      .replace(/⁻/g, "^-").replace(/⁺/g, "^+")
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (sinais, lugar, tudo) => (/\^[+-]$/.test(tudo.slice(0, lugar)) ? "" : "^") + [...sinais].map(sinal => EXPOENTES.indexOf(sinal)).join(""))
      .replace(/\^\s*\{\s*([+-]?)\s*(\d+)\s*\}/g, "^$1$2")
      .trim();
    const inteiro = valor => Number(valor.replace(/\s/g, ""));
    let achado = limpo.match(new RegExp(`^(${NUMERO})\\s*[x×*·]\\s*10\\s*\\^?\\s*([+-]?\\d+)$`, "i"));
    if (achado) return { numero: achado[1], expoente: inteiro(achado[2]) };
    achado = limpo.match(/^([+-]?)10\s*\^\s*([+-]?\d+)$/);
    if (achado) return { numero: `${achado[1]}1`, expoente: inteiro(achado[2]), soPotencia: true };
    achado = limpo.match(new RegExp(`^(${NUMERO})(?:e([+-]?\\d+))?$`, "i"));
    if (achado) return { numero: achado[1], expoente: achado[2] === undefined ? null : inteiro(achado[2]) };
    return null;
  }

  // Aceita vírgula, ponto, sinal "−", 1e-3, 2 x 10^3, 10⁻⁵ e LaTeX, como 1{,}5 \times 10^{-5} e \frac{1}{2}.
  // Devolve null se não for um número.
  function ler(texto) {
    const fracao = semLatex(texto).trim().match(/^([+-]?)\s*\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}$/);
    if (fracao) {
      const [cima, baixo] = [ler(fracao[2]), ler(fracao[3])];
      return cima === null || !baixo ? null : (fracao[1] === "-" ? -1 : 1) * cima / baixo;
    }
    const lido = partes(texto);
    if (!lido) return null;
    const numero = Number(`${lido.numero.replace(",", ".")}e${lido.expoente || 0}`);
    return Number.isFinite(numero) ? numero : null;
  }

  // O mesmo número, com os mesmos algarismos, em escrita comum: 1e-5 e 1 \times 10^{-5} viram 1 × 10⁻⁵.
  function escrever(texto) {
    const lido = partes(texto);
    if (!lido || ler(texto) === null) return texto;
    const numero = lido.numero.replace(".", ",").replace("-", "−");
    if (lido.expoente === null) return numero;
    const potencia = `10${sobrescrito(lido.expoente)}`;
    return lido.soPotencia ? numero.replace("1", potencia) : `${numero} × ${potencia}`;
  }

  // Só para mostrar na tela. As contas usam sempre o valor completo.
  function formatar(numero, algarismos = 4) {
    if (!Number.isFinite(numero)) throw new Error("Só números finitos podem ir para a tela.");
    if (numero === 0) return "0";
    const [parte, expoente] = numero.toExponential(algarismos - 1).split("e");
    const potencia = Number(expoente);
    const cientifica = potencia < -3 || potencia >= Math.max(algarismos, 4);
    const texto = cientifica
      ? `${parte} × 10${sobrescrito(potencia)}`
      : numero.toFixed(Math.max(0, algarismos - 1 - potencia));
    return texto.replace(".", ",").replace("-", "−");
  }

  // Quantas casas um número tem na escrita comum: 435.93 tem 2.
  const contarCasas = numero => (String(Math.abs(numero)).match(/^\d+\.(\d+)$/)?.[1] || "").length;

  // Números da mesma lista ou coluna, todos com as casas do que tem mais, até o limite.
  // Um valor grande ou pequeno demais para isso aparece com potência de 10.
  function alinhar(numeros, limite = 3, minimo = 0) {
    const casas = Math.max(minimo, ...numeros.map(numero => Math.min(limite, contarCasas(numero))));
    return numeros.map(numero => fixar(numero, casas));
  }
  function fixar(numero, casas) {
    const modulo = Math.abs(numero);
    if (modulo >= 1e7 || (modulo && modulo < 0.5 / 10 ** casas)) return formatar(numero, 6);
    const texto = numero.toFixed(casas);
    return (Number(texto) === 0 ? texto.replace("-", "") : texto).replace(".", ",").replace("-", "−");
  }

  // Tira do fim do texto a unidade do próprio campo, como em "44,012 kJ/mol" ou "44{,}012\\,\\text{kJ/mol}".
  function semUnidade(texto, ...unidades) {
    const limpo = semLatex(texto).trim().replace(/\^\{?-1\}?|⁻¹/g, "⁻¹");
    const plano = unidade => unidade.replace(/\s/g, "");
    const achada = unidades.find(unidade => plano(limpo).endsWith(plano(unidade)) && plano(limpo) !== plano(unidade));
    if (!achada) return texto;
    // Conta de trás para a frente, para não depender dos espaços dentro da unidade.
    let falta = plano(achada).length;
    let fim = limpo.length;
    while (falta) if (!/\s/.test(limpo[--fim])) falta--;
    return limpo.slice(0, fim).trim();
  }

  function sobrescrito(inteiro) {
    const sinais = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
    return [...String(inteiro)].map(sinal => sinais[sinal]).join("");
  }

  return { ler, partes, limpar: semLatex, escrever, formatar, fixar, alinhar, semUnidade };
})();
