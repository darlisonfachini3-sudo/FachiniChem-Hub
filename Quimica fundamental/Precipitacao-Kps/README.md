# Precipitação e Kps

Solubilidade, íon comum, mistura de soluções e precipitação seletiva, para 150 sólidos ou para um Kps digitado.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

- **Solubilidade**: escolha o sólido. "Só o Kps" faz a conta do livro. "Com pH e complexos" inclui o ânion protonado e os complexos com o próprio ânion e com OH⁻, em pH fixo. A correção de Davies é opcional nos dois.
- **Vai precipitar?**: compara Q com o Kps depois de misturar duas soluções e calcula a massa de sólido e o que resta.
- **Precipitação seletiva**: até seis íons e um precipitante. Mostra a ordem e quanto resta de cada íon quando o seguinte começa. Separar quer dizer restar até 0,1%.

## Modelo e limites

Equilíbrio a 25 °C. Davies vale até cerca de 0,5 mol/L. Não há CO₂ do ar, reações redox, coprecipitação nem troca de um sólido por outro; a tela avisa quando o hidróxido do metal também precipitaria. A seletiva usa só o Kps e a concentração livre do precipitante.

A conta completa foi comparada com o PHREEQC 3, com o mesmo banco, em onze casos. Dez concordam em até cerca de 3%. O AgBr em Br⁻ 0,05 mol/L dá 11% a menos, porque o banco não corrige dois complexos dele pela força iônica com Davies.

## Fontes e licenças

- Constantes: recorte modificado de minteq.v4.dat, do [PHREEQC](https://www.usgs.gov/software/phreeqc-version-3) (USGS). Aviso de uso em [docs/AVISO-USGS.txt](docs/AVISO-USGS.txt). Oxalatos, tiocianatos e iodatos: [D. Harvey, Analytical Chemistry 2.1](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)), que cita Martell e Smith.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
