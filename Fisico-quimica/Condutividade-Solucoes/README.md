# Condutividade de soluções

Da leitura do condutivímetro até Λ° e Ka, em água a 25 °C.

Abra [index.html](index.html) com dois cliques, sem servidor e sem internet. Para verificar o cálculo, abra [testes/testes.html](testes/testes.html).

## Uso

- **Medida e célula**: condutividade molar a partir de κ, resistência ou condutância, com a constante da célula digitada ou calibrada com KCl, e desconto da água.
- **Lei de Kohlrausch**: cole concentração e leitura. Sai Λ° com incerteza, a inclinação e a comparação com a teoria de Onsager. Avisa quando o eletrólito é fraco.
- **Λ° pelos íons**: soma dos íons, parte da corrente que cada um leva, e Λ° de um ácido fraco a partir de três sais.
- **Ka de ácido fraco**: grau de dissociação e Ka de cada solução, com ou sem correção pelas forças entre os íons, e a reta de Ostwald.

## Modelo e limites

Só água a 25 °C. A inclinação teórica, 60,65 + 0,2300 Λ°, vale para eletrólito 1:1 diluído. O Ka corrigido usa a condutividade dos íons livres e a equação de Debye-Hückel, e supõe ácido monoprótico com menos de 0,01 mol/L de íons.

Os testes recuperam Λ° publicado de quatro eletrólitos dentro de 0,3%. Com as medidas de Barnes para o ácido acético, o Ka corrigido fica em 1,74 × 10⁻⁵ de 0,4 a 4 mmol/L, a menos de 1% do 1,75 × 10⁻⁵ aceito. Os λ° foram conferidos com os coeficientes de difusão do PHREEQC: a maior diferença é de 3,5%, no CO₃²⁻.

## Fontes e licenças

- λ° dos íons: [tabela de Adamson, 1973](https://en.wikipedia.org/wiki/Conductivity_(electrolytic)), e valores correntes de manuais. Ácido mandélico: [Indiana Academy of Science](https://journals.indianapolis.iu.edu/index.php/ias/article/download/8615/8718).
- KCl, NaCl, HCl e acetato de sódio: [P. Vanýsek, CRC Handbook](https://diverdi.colostate.edu/all_courses/CRC%20reference%20data/equivalent%20conductivity%20of%20electrolytes.pdf).
- Ácido acético: [D. J. Barnes, Memorial University](https://research.library.mun.ca/7079/), tabela XIII, média das células, com a concentração passada para mol/L.
- Padrões de KCl: [NIST SP 260-142](https://www.nist.gov/document-10357). A leitura do ácido fórmico é inventada.
- Tema local do Hub e IBM Plex Sans sob [SIL Open Font License](visual/LICENCA-IBM-Plex.txt). Sem bibliotecas externas.
