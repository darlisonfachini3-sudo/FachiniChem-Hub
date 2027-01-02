// Lê números colados do Excel ou digitados. Não toca na tela.
const Leitura = (() => {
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

  /* Vários grupos de medidas. "linha": cada linha é um grupo; "coluna": cada coluna é um grupo.
     O nome do grupo é opcional, no começo. Os grupos podem ter tamanhos diferentes. */
  function lerGrupos(texto, sentido) {
    const linhas = texto.split(/\r?\n/).filter(linha => linha.trim());
    const excel = linhas.some(linha => /[\t;]/.test(linha));
    let quadro = linhas.map(linha => {
      if (excel) return linha.split(/[\t;]/).map(celula => celula.trim());
      // Sem tabulação, o nome termina em dois-pontos e pode ter espaços: "Analista A: 94,1 94,6".
      const nome = linha.match(/^\s*([^:]*[^\d\s:,.][^:]*):\s*(.*)$/);
      const resto = (nome ? nome[2] : linha).trim().split(/,?\s+/);
      return nome ? [nome[1].trim(), ...resto] : resto;
    });
    if (sentido === "coluna") {
      const largura = Math.max(0, ...quadro.map(linha => linha.length));
      // Uma linha de nomes, sem números, e colunas vazias à direita não contam.
      quadro = Array.from({ length: largura }, (_, j) => quadro.map(linha => linha[j] || ""));
    }
    const grupos = [];
    for (const celulas of quadro) {
      const cheias = celulas.filter(celula => celula !== "");
      if (!cheias.length) continue;
      const temNome = Numeros.ler(cheias[0].replace(/:$/, "")) === null;
      const valores = (temNome ? cheias.slice(1) : cheias).map(Numeros.ler);
      const nome = temNome ? cheias[0].replace(/:$/, "") : `Grupo ${grupos.length + 1}`;
      const ruim = valores.indexOf(null);
      if (ruim >= 0) return { grupos: [], erro: `${nome}: não entendi "${(temNome ? cheias.slice(1) : cheias)[ruim].slice(0, 20)}".` };
      if (valores.length) grupos.push({ nome, valores });
    }
    return { grupos, erro: "" };
  }
  return { lerTabela, lerLista, lerGrupos };
})();
