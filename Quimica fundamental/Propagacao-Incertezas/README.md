# Propagação de incertezas

O resultado com ± para qualquer fórmula, e a parte de cada medida.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

1. Escolha um exemplo ou digite a fórmula, em texto ou LaTeX: `C = \frac{1000 m P}{M V}`. Espaço ou * multiplica; letras juntas são uma medida só.
2. Preencha valor, incerteza e tipo de cada medida. Várias leituras no campo do valor viram média e s/√n.
3. Veja o resultado, as barras com o peso de cada medida, a conferência por Monte Carlo e as derivadas.

Há uma lista de tolerâncias de vidraria classe A, medidas correlacionadas, e k = 2 ou t de Student com graus de liberdade efetivos.

## Modelo e limites

Propagação linear, como no GUM. Quando a fórmula entorta dentro da faixa das incertezas, o sorteio de 100 mil repetições dá outro valor e a tela avisa. Medidas correlacionadas são sorteadas como normais. Até 15 medidas.

Os testes comparam as derivadas com diferenças finitas e a propagação com casos de resposta conhecida e com o sorteio.

## Fontes e licenças

- Método: [GUM, JCGM 100:2008 e 101:2008](https://www.bipm.org/en/committees/jc/jcgm/publications).
- Vidraria classe A: [USP 35, capítulo 31](https://www.drugfuture.com/Pharmacopoeia/USP35/data/v35300/usp35nf30s0_c31.html). Massas, leituras e incertezas dos exemplos são inventadas.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
