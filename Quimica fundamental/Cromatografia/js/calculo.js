// Contas de cromatografia em coluna. Tempos na mesma unidade entre si. Não toca na tela.
const Calculo = (() => {
  const LN2 = Math.LN2;
  // Largura medida → desvio padrão do pico gaussiano. Base: entre as tangentes, 4σ.
  const SIGMAS = { base: 4, meia: 2 * Math.sqrt(2 * LN2), dez: 2 * Math.sqrt(2 * Math.LN10) };

  /* Um pico: { t, w, as } com a largura no nível "onde". as = B/A a 10% da altura (1 = simétrico).
     A 10% da altura, os pratos saem pela equação de Foley e Dorsey, que conta a cauda. */
  function pico({ t, w, as = 1 }, { tm, L, onde }) {
    const sigma = w / SIGMAS[onde];
    const k = (t - tm) / tm;
    const N = onde === "dez" && as !== 1 ? 41.7 * (t / w) ** 2 / (as + 1.25) : (t / sigma) ** 2;
    return { t, w, as, sigma, base: 4 * sigma, ajustado: t - tm, k, N, Nef: N * (k / (1 + k)) ** 2, H: L ? L / N : null };
  }
  function cromatograma(picos, dados) {
    const lista = picos.map(p => pico(p, dados)).sort((a, b) => a.t - b.t);
    const pares = lista.slice(1).map((b, i) => {
      const a = lista[i];
      const Rs = 2 * (b.t - a.t) / (a.base + b.base);
      return { a: i, b: i + 1, alfa: b.ajustado / a.ajustado, Rs, Npara: 1.5, Nprecisa: (a.N + b.N) / 2 * (1.5 / Rs) ** 2 };
    });
    return { picos: lista, pares };
  }
  // Sinal de um pico com área igual para todos. Com cauda, um lado é mais largo que o outro, na razão as.
  function sinal({ t, sigma, as }, x) {
    const esquerda = 2 * sigma / (1 + as);
    const s = x < t ? esquerda : esquerda * as;
    return Math.exp(-((x - t) ** 2) / (2 * s * s)) / sigma;
  }

  // Equação de Purnell, com N e k do segundo pico.
  const resolucao = ({ N, alfa, k }) => Math.sqrt(N) / 4 * (alfa - 1) / alfa * k / (1 + k);
  const pratosPara = ({ Rs, alfa, k }) => 16 * Rs ** 2 * (alfa / (alfa - 1)) ** 2 * ((1 + k) / k) ** 2;
  // Dois picos que obedecem à equação de Purnell, com a mesma largura, a do segundo.
  function par({ N, alfa, k, tm }) {
    const t2 = tm * (1 + k);
    const t1 = tm * (1 + k / alfa);
    const sigma = t2 / Math.sqrt(N);
    return [{ t: t1, sigma, as: 1 }, { t: t2, sigma, as: 1 }];
  }

  // H = A + B/u + C u.
  const vanDeemter = ({ A, B, C }, u) => A + B / u + C * u;
  const otimo = ({ A, B, C }) => B > 0 && C > 0 ? { u: Math.sqrt(B / C), H: A + 2 * Math.sqrt(B * C) } : null;
  function resolver(M) {
    const n = M.length;
    for (let i = 0; i < n; i++) {
      let melhor = i;
      for (let r = i; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[melhor][i])) melhor = r;
      [M[i], M[melhor]] = [M[melhor], M[i]];
      if (Math.abs(M[i][i]) < 1e-13) return null;
      const d = M[i][i];
      M[i] = M[i].map(v => v / d);
      for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i]; M[r] = M[r].map((v, j) => v - f * M[i][j]); }
    }
    return M.map(linha => linha.slice(n));
  }
  // Mínimos quadrados nos pontos [u, H]. A escala deixa as três colunas do mesmo tamanho.
  function ajustar(pontos) {
    if (pontos.length < 3 || new Set(pontos.map(p => p[0])).size < 3) return null;
    const e = Math.exp(pontos.reduce((s, [u]) => s + Math.log(u), 0) / pontos.length);
    const base = u => [1, e / u, u / e];
    const M = [0, 1, 2].map(i => [...[0, 1, 2].map(j => pontos.reduce((s, [u]) => s + base(u)[i] * base(u)[j], 0)), pontos.reduce((s, [u, H]) => s + base(u)[i] * H, 0), ...[0, 1, 2].map(j => i === j ? 1 : 0)]);
    const r = resolver(M);
    if (!r) return null;
    const [A, b, c] = r.map(linha => linha[0]);
    const termos = { A, B: b * e, C: c / e };
    const gl = pontos.length - 3;
    const s = gl ? Math.sqrt(pontos.reduce((t, [u, H]) => t + (H - vanDeemter(termos, u)) ** 2, 0) / gl) : null;
    const erro = i => s === null ? null : s * Math.sqrt(r[i][1 + i]);
    return { ...termos, sA: erro(0), sB: gl ? erro(1) * e : null, sC: gl ? erro(2) / e : null, s, gl };
  }

  /* Índice de retenção. alcanos: [[carbonos, tR]]. isotermico: Kováts, com log do tempo ajustado.
     Com rampa de temperatura: van den Dool e Kratz, linear no tempo. */
  function indice(alcanos, t, { tm, rampa }) {
    const ordem = [...alcanos].sort((a, b) => a[1] - b[1]);
    const i = ordem.findIndex((a, j) => j < ordem.length - 1 && t >= a[1] && t <= ordem[j + 1][1]);
    if (i < 0) return null;
    const [[n, tn], [N, tN]] = [ordem[i], ordem[i + 1]];
    const f = rampa ? x => x : x => Math.log10(x - tm);
    return { valor: 100 * (n + (N - n) * (f(t) - f(tn)) / (f(tN) - f(tn))), n, N, tn, tN };
  }

  return { SIGMAS, pico, cromatograma, sinal, resolucao, pratosPara, par, vanDeemter, otimo, ajustar, indice };
})();
