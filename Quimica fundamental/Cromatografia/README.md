# Cromatografia

Retenção, pratos, resolução, van Deemter e índice de retenção.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

- **Do cromatograma**: tempo morto e, para cada pico, tempo e largura. A largura pode ser da base, da meia altura ou de 10% da altura, e a terceira coluna é a assimetria.
- **Melhorar a separação**: equação de Purnell, com os dois picos desenhados e o efeito de N, k e α.
- **van Deemter**: a partir de A, B e C ou ajustada às medidas de u e H.
- **Índice de retenção**: Kováts, isotérmico, ou van den Dool e Kratz, com rampa.

## Modelo e limites

Picos gaussianos, menos quando a largura é a de 10% e há assimetria: aí os pratos saem por Foley e Dorsey. Em gradiente ou rampa, k muda na corrida, e pratos e resolução servem só de guia.

Os testes usam os exemplos do livro e o NumPy no ajuste de van Deemter.

## Fontes e licenças

- Equações: [D. Harvey, Analytical Chemistry 2.1](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)), seção 12.2. Foley e Dorsey, [Anal. Chem. 1983, 55, 730](https://doi.org/10.1021/ac00255a033). van den Dool e Kratz, [J. Chromatogr. A 1963, 11, 463](https://doi.org/10.1016/S0021-9673(01)80947-X). Os números que já vêm nos campos são inventados.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
