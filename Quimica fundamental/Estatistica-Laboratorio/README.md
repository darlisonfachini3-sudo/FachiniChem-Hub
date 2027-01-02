# Estatística para laboratório

Intervalos e testes para decidir se uma diferença é real ou se é só o erro das medidas.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

- **Média e intervalo**: intervalo de confiança, comparação com um valor de referência e quantas medidas fazer.
- **Comparar duas médias (t)**: séries separadas, com variâncias juntadas ou teste de Welch, ou medidas aos pares.
- **Comparar precisões (F)**: qual série é mais precisa.
- **Valor suspeito (Q)**: testes de Dixon e de Grubbs.
- **Vários grupos (ANOVA)**: um fator, com os pares que diferem pelo teste de Tukey.

As medidas podem ser coladas do Excel. Nos testes t e F também dá para digitar só média, s e n.

## Modelo e limites

Supõe medidas independentes com erro normal. Q vai de 3 a 30 medidas. ANOVA de um fator, até 12 grupos. As distribuições são calculadas por integração, sem tabela.

Os testes comparam com o SciPy, com seis exemplos do livro de Harvey e com uma ANOVA certificada pelo NIST. Os valores críticos de Q diferem dos da tabela de Rorabacher em até 0,006; uma simulação confirmou os daqui.

## Fontes e licenças

- Fórmulas e exemplos: [D. Harvey, Analytical Chemistry 2.1](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)), seções 4.4, 4.6 e 14.3.
- ANOVA de conferência: [NIST StRD, SiRstv](https://itl.nist.gov/div898/strd/anova/SiRstv.html).
- Valores críticos de Q: D. B. Rorabacher, Anal. Chem. 1991, 63, 139.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
