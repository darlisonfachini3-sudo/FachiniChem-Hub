# Curva de calibração e Lambert-Beer

Concentração da amostra com incerteza, por curva externa ou adição de padrão, e a conta direta de Lambert-Beer.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

- **Curva de calibração**: cole do Excel a concentração e o sinal. Leituras repetidas vão nas colunas seguintes. Há reta com pesos, reta pela origem, resíduos, teste de curvatura, limites de detecção e quantificação e ε a partir da inclinação.
- **Adição de padrão**: um balão por adição, com o mesmo volume final, ou adições seguidas no mesmo recipiente, com correção da diluição.
- **Lambert-Beer**: calcula A, ε, b ou c, com transmitância e luz espúria no gráfico.

## Modelo e limites

O erro é suposto só no sinal. Cada leitura conta como um ponto. Com peso 1/s², o s da amostra é interpolado entre os padrões. O fator de diluição não leva incerteza própria. LOD = 3,3 s/a e LOQ = 10 s/a.

Os testes comparam a reta, a amostra e a adição de padrão com exemplos do livro e com NumPy e SciPy.

## Fontes e licenças

- Fórmulas e dois dos exemplos: [D. Harvey, Analytical Chemistry 2.1](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)), seções 5.3 e 5.4. Limites: guia [ICH Q2](https://www.ich.org/page/quality-guidelines). Os exemplos marcados como inventados são do projeto.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
