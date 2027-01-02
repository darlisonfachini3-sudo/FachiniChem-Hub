# FachiniChem Hub

Página inicial que reúne ferramentas de química, física, RMN e cálculo.

Para usar, abra `index.html` com dois cliques. As ferramentas ficam ao lado da pasta `Hub`, dentro da pasta do quadro delas.

## Acrescentar uma ferramenta

A página mostra um quadro por área. Ao clicar, o quadro se abre em uma árvore com uma janela viva por ferramenta. A árvore está em `js/arvore.js`, e as animações, em `js/cenas.js`. O fundo de grafeno, que ondula devagar, está em `js/grafeno.js`. O botão "Ligar animações" / "Desligar animações" fica em `js/movimento.js`: elas sempre começam ligadas, mesmo que o sistema peça menos movimento, e a escolha da pessoa fica guardada. Desligadas, só a janela sob o mouse se mexe.

Em `js/ferramentas.js`, copie um bloco de `FERRAMENTAS` e troque o nome, a área, o resumo, o endereço e a figura. O bloco aparece sozinho na árvore. Em `tambem` vão outras palavras que a busca aceita. Sem o endereço, ele aparece como "Em breve". A animação da janela é uma função em `js/cenas.js`, com o mesmo nome da ferramenta. As de Termoquímica ficam em `js/cenas-termoquimica.js`, e as de Pourbaix, Voltametria, Destilação, Gases, Equilíbrio, Orbitais moleculares, Condutividade, Estatística, Análises clássicas e Física 3, em `js/cena.js` da própria ferramenta; o `index.html` carrega esses arquivos depois de `js/cenas.js`. Sem a animação, a janela mostra a figura parada. Cabem até 10 ferramentas em volta do quadro; com mais, ou em telas pequenas, a árvore fica na vertical.

Os quadros ficam em `AREAS`, no mesmo arquivo. Um quadro com `endereco`, como a Tabela Periódica, abre a ferramenta direto, sem árvore. O desenho que segue o mouse em cada quadro fica em `js/inicio.js`; um quadro novo, sem desenho lá, mostra a `figura` dele. Com `emBreve: true`, o quadro aparece com "Em breve" e não abre.

Uma área com muitas ferramentas pode se dividir, como a Físico-química, a Química analítica e a Física. Cada parte é um item de `AREAS` com `pai: 'fisico-quimica'`: ela não ganha quadro, aparece como janela na árvore do pai e abre a árvore das ferramentas que têm o `id` dela em `area`. A animação da janela também fica em `js/cenas.js`, com o nome da área. O link de volta de uma ferramenta usa o `id` da parte, como `#eletroquimica`. Uma parte com `emBreve: true` aparece como "Em breve" e não abre. A pasta da ferramenta não precisa ficar junto das outras da área: Soluções está em `Quimica fundamental` e aparece em Análises clássicas.

Os quadros ficam em uma fileira que gira (`js/carrossel.js`): cada clique em uma seta anda um quadro. Aparecem quatro na tela larga, três ou dois nas menores; no celular, todos ficam empilhados, sem setas. Essa quantidade é `--cabem`, em `estilo/entrada.css`. O giro precisa de pelo menos um quadro a mais do que os que aparecem.

Se a ferramenta receber algo de outra, preencha também `comMolecula` (molécula), `comSinais` (listagem de sinais) ou `comConversao` (núcleo e frequência): ela entra no botão "Abrir com" de todas. O que fazer na ferramenta está em `ferramentas/LEIA.md`.

## Mudar o visual

As cores ficam em `estilo/entrada.css`. Depois de mudar esse arquivo ou usar classes novas, gere o estilo de novo (precisa do Node.js):

```
npm install
npm run estilo
```

## Testes

`npm run testes` (precisa do Playwright).

## Créditos

daisyUI e Tailwind CSS (MIT). RDKit (BSD), que desenhou a vanilina e calculou a geometria 3D da cafeína. Fonte IBM Plex Sans (OFL). A lista completa, com as ferramentas, está em `creditos.html`; ao acrescentar uma ferramenta, atualize essa página. Logo do LaCiQ usada com autorização do laboratório.
