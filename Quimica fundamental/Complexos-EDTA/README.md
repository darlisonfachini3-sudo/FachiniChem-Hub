# Complexos e titulação com EDTA

Curva de titulação, constante condicional, formas do EDTA e do metal contra o pH, e o resultado da bureta, para 19 metais ou um log Kf digitado.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

- **Curva de titulação**: metal, pH, força iônica, NH₃ do tampão e volumes. Mostra log K′f, o salto na equivalência e, com o log K′ do indicador, o erro da titulação.
- **Espécies e pH**: formas do EDTA, formas do metal e log K′f de pH 0 a 14.
- **Que metais titular**: todos os metais no pH escolhido e a faixa de pH de cada um.
- **Resultado e dureza**: um metal, retorno, dureza, ou cálcio e magnésio com duas titulações.

## Modelo e limites

25 °C, pH e força iônica fixos. Davies é grosseira para Y⁴⁻ e íons 3+: conte com alguns décimos em log K. O log Kf calculado em I = 0,1 fica a até 0,4 do valor do livro nos metais que os dois têm. Não entram outros ligantes nem a velocidade da reação; Al³⁺ e Cr³⁺ são lentos.

A curva do cádmio com NH₃ confere com o exemplo do livro.

## Fontes e licenças

- Complexos e hidróxidos: recorte modificado de minteq.v4.dat, do [PHREEQC](https://www.usgs.gov/software/phreeqc-version-3) (USGS). Aviso em [docs/AVISO-USGS.txt](docs/AVISO-USGS.txt).
- pKa do EDTA, log Kf do bário e constantes com NH₃: [D. Harvey, Analytical Chemistry 2.1](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)), que cita Martell e Smith. As mudanças estão no começo de [dados.js](js/dados.js).
- Classes de dureza: [USGS](https://www.usgs.gov/water-science-school/science/hardness-water). Massas atômicas: as da Tabela Periódica do Hub.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
