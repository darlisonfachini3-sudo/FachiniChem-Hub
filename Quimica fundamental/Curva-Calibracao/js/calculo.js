// Reta de calibração por mínimos quadrados, com ou sem pesos, e o que se tira dela. Não toca na tela.
const Calculo = (() => {
  const { tDe, caudas, media, desvio } = Estatistica;
  const soma = (lista, f) => lista.reduce((total, item, i) => total + f(item, i), 0);

  /* Lê uma tabela colada: na 1ª coluna o x, nas outras os sinais. Aceita tabulação, ponto e vírgula ou espaço,
     vírgula decimal e LaTeX. Devolve { linhas: [[x, ...ys]], erro }. */
  function lerTabela(texto, { colunas = 2 } = {}) {
    const linhas = [];
    const brutas = texto.split(/\r?\n/);
    for (let i = 0; i < brutas.length; i++) {
      const linha = brutas[i].trim();
      if (!linha) continue;
      const junta = linha.replace(/\{,\}/g, ",").replace(/\\(?:times|cdot)(?![a-z])/g, "×").replace(/\s*[×*]\s*(?=10)/g, "×").replace(/\{\s*([+-]?)\s*(\d+)\s*\}/g, "{$1$2}").replace(/(\d)\s+x\s+(?=10)/gi, "$1×");
      const partes = (/[\t;]/.test(junta) ? junta.split(/\s*[\t;]\s*/) : /,\s/.test(junta) ? junta.split(/,?\s+/) : junta.split(/\s+/)).filter(p => p !== "");
      const valores = partes.map(Numeros.ler);
      // Uma primeira linha sem nenhum número é o cabeçalho.
      if (!linhas.length && valores.every(v => v === null)) continue;
      if (valores.includes(null)) return { linhas: [], erro: `Linha ${i + 1}: não entendi "${partes[valores.indexOf(null)].slice(0, 20)}".` };
      if (valores.length < colunas) return { linhas: [], erro: `Linha ${i + 1}: falta o sinal. Cada linha precisa da concentração e de pelo menos um sinal.` };
      linhas.push(valores);
    }
    return { linhas, erro: linhas.length ? "" : "Cole os pontos: uma linha para cada padrão." };
  }
  // Uma lista solta de leituras: "0,211 0,213 0,209".
  function lerLista(texto) {
    const { linhas, erro } = lerTabela(texto, { colunas: 1 });
    return { valores: linhas.flat(), erro };
  }

  /* linhas: [[x, y1, y2, ...]]. Cada leitura conta como um ponto.
     peso: "1" | "1/x" | "1/x2" | "replicas" (1/s² das leituras do padrão) | "coluna" (a última coluna é o s do sinal).
     Lança um texto em português quando não dá para ajustar. */
  function ajustar(linhas, { origem = false, peso = "1" } = {}) {
    const pontos = [];
    const desvios = [];
    for (const [x, ...resto] of linhas) {
      const ys = peso === "coluna" ? resto.slice(0, -1) : resto;
      let w = 1;
      if (peso === "1/x" || peso === "1/x2") {
        if (!(x > 0)) throw "Com este peso, todas as concentrações precisam ser maiores que zero. Retire o branco ou escolha outro peso.";
        w = peso === "1/x" ? 1 / x : 1 / x ** 2;
      } else if (peso === "replicas" || peso === "coluna") {
        if (!ys.length) throw "Com este peso, cada linha precisa de concentração, sinal e desvio padrão.";
        const s = peso === "coluna" ? resto[resto.length - 1] : ys.length > 1 ? desvio(ys) : NaN;
        if (!(s > 0)) throw peso === "coluna" ? "O desvio padrão, na última coluna, precisa ser maior que zero em todas as linhas." : "Este peso precisa de duas ou mais leituras diferentes em cada padrão.";
        w = 1 / s ** 2;
        desvios.push([x, s]);
      }
      for (const y of ys) pontos.push({ x, y, w });
    }
    const n = pontos.length;
    const niveis = new Set(pontos.map(p => p.x)).size;
    const gl = n - (origem ? 1 : 2);
    if (niveis < (origem ? 1 : 2) || gl < 1) throw origem ? "São precisas pelo menos duas leituras." : "São precisos pelo menos três pontos, com duas concentrações diferentes.";
    const fator = n / soma(pontos, p => p.w); // pesos com soma igual a n
    pontos.forEach(p => { p.w *= fator; });
    const xm = soma(pontos, p => p.w * p.x) / n;
    const ym = soma(pontos, p => p.w * p.y) / n;
    const Sxx = soma(pontos, p => p.w * (p.x - xm) ** 2);
    const Sx2 = soma(pontos, p => p.w * p.x ** 2);
    if (!(origem ? Sx2 : Sxx)) throw "As concentrações não podem ser todas iguais.";
    const a = origem ? soma(pontos, p => p.w * p.x * p.y) / Sx2 : soma(pontos, p => p.w * (p.x - xm) * (p.y - ym)) / Sxx;
    const b = origem ? 0 : ym - a * xm;
    for (const p of pontos) p.r = p.y - a * p.x - b;
    const sy = Math.sqrt(soma(pontos, p => p.w * p.r ** 2) / gl);
    const Syy = soma(pontos, p => p.w * (p.y - ym) ** 2);
    const pesoEm = x => {
      if (peso === "1/x") return x > 0 ? fator / x : NaN;
      if (peso === "1/x2") return x > 0 ? fator / x ** 2 : NaN;
      if (!desvios.length) return 1;
      // Entre dois padrões, o desvio do sinal é interpolado.
      const ordem = [...desvios].sort((p, q) => p[0] - q[0]);
      if (x <= ordem[0][0]) return fator / ordem[0][1] ** 2;
      for (let i = 1; i < ordem.length; i++) if (x <= ordem[i][0]) {
        const k = (x - ordem[i - 1][0]) / (ordem[i][0] - ordem[i - 1][0] || 1);
        return fator / (ordem[i - 1][1] + k * (ordem[i][1] - ordem[i - 1][1])) ** 2;
      }
      return fator / ordem[ordem.length - 1][1] ** 2;
    };
    return {
      a, b, sy, sa: sy / Math.sqrt(origem ? Sx2 : Sxx), sb: origem ? 0 : sy * Math.sqrt(1 / n + xm ** 2 / Sxx), r2: origem || !Syy ? NaN : 1 - soma(pontos, p => p.w * p.r ** 2) / Syy,
      n, gl, niveis, xm, ym, Sxx, Sx2, pontos, origem, peso, pesoEm, menor: Math.min(...pontos.map(p => p.x)), maior: Math.max(...pontos.map(p => p.x)), curvo: curvatura(pontos, origem)
    };
  }

  // Ajusta um termo x² a mais e testa se ele é diferente de zero. Precisa de 3 concentrações e sobra de pontos.
  function curvatura(pontos, origem) {
    const colunas = origem ? 2 : 3;
    const n = pontos.length;
    if (n <= colunas || new Set(pontos.map(p => p.x)).size < 3) return null;
    const escala = Math.max(...pontos.map(p => Math.abs(p.x))) || 1;
    const base = p => { const u = p.x / escala; return origem ? [u, u * u] : [1, u, u * u]; };
    const M = Array.from({ length: colunas }, (_, i) => [...Array.from({ length: colunas }, (_, j) => soma(pontos, p => p.w * base(p)[i] * base(p)[j])), soma(pontos, p => p.w * base(p)[i] * p.y), ...Array.from({ length: colunas }, (_, j) => i === j ? 1 : 0)]);
    for (let i = 0; i < colunas; i++) {
      let melhor = i;
      for (let k = i; k < colunas; k++) if (Math.abs(M[k][i]) > Math.abs(M[melhor][i])) melhor = k;
      [M[i], M[melhor]] = [M[melhor], M[i]];
      if (Math.abs(M[i][i]) < 1e-12) return null;
      const d = M[i][i];
      M[i] = M[i].map(v => v / d);
      for (let k = 0; k < colunas; k++) if (k !== i) { const f = M[k][i]; M[k] = M[k].map((v, j) => v - f * M[i][j]); }
    }
    const c = M.map(linha => linha[colunas]);
    const gl = n - colunas;
    const s2 = soma(pontos, p => p.w * (p.y - base(p).reduce((s, v, i) => s + v * c[i], 0)) ** 2) / gl;
    const ultimo = colunas - 1;
    const erro = Math.sqrt(s2 * M[ultimo][colunas + 1 + ultimo]);
    if (!(erro > 1e-12 * Math.abs(c[ultimo]))) return null;
    const t = c[ultimo] / erro;
    return { t, gl, p: caudas(t, gl), sentido: Math.sign(c[ultimo]) };
  }

  // Concentração de uma amostra lida m vezes, com o intervalo de confiança.
  function inverso(reta, leituras, confianca) {
    const m = leituras.length;
    const y = media(leituras);
    const x = (y - reta.b) / reta.a;
    const w = reta.pesoEm(x);
    const s = reta.sy / Math.abs(reta.a) * Math.sqrt(1 / (m * w) + (reta.origem ? x ** 2 / reta.Sx2 : 1 / reta.n + (y - reta.ym) ** 2 / (reta.a ** 2 * reta.Sxx)));
    const t = tDe(confianca, reta.gl);
    return { x, y, m, w, s, t, ic: t * s, sAmostra: m > 1 ? desvio(leituras) : NaN };
  }

  // Limites de detecção e de quantificação: 3,3 s/a e 10 s/a (ICH Q2).
  const limites = (reta, s) => ({ s, lod: 3.3 * s / Math.abs(reta.a), loq: 10 * s / Math.abs(reta.a) });

  /* Adição de padrão. linhas: [[volume de padrão, leituras...]], cp: concentração do padrão, va: volume da amostra.
     "igual": todos os balões são completados a vf. "seguidas": tudo no mesmo recipiente, que começa com v0.
     Nas adições seguidas, o sinal é corrigido pela diluição: y (v0 + v)/v0. */
  function adicao(linhas, { modo, cp, va, v }, confianca) {
    const novas = linhas.map(([volume, ...ys]) => modo === "igual" ? [cp * volume / v, ...ys] : [cp * volume / v, ...ys.map(y => y * (v + volume) / v)]);
    const reta = ajustar(novas);
    const x0 = reta.b / reta.a;
    const s0 = reta.sy / Math.abs(reta.a) * Math.sqrt(1 / reta.n + reta.ym ** 2 / (reta.a ** 2 * reta.Sxx));
    const t = tDe(confianca, reta.gl);
    const fator = v / va;
    return { reta, x0, s0, t, fator, c: x0 * fator, s: s0 * fator, ic: t * s0 * fator, linhas: novas };
  }

  // A = ε b c. Calcula o que falta.
  function beer(falta, { A, e, b, c }) {
    return { A: () => e * b * c, e: () => A / (b * c), b: () => A / (e * c), c: () => A / (e * b) }[falta]();
  }
  const transmitancia = A => 100 * 10 ** -A;
  const absorbancia = T => -Math.log10(T / 100);

  return { lerTabela, lerLista, ajustar, inverso, limites, adicao, beer, transmitancia, absorbancia };
})();
