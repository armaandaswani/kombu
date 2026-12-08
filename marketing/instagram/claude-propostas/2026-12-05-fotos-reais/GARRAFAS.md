# Garrafas realistas do ChatGPT: registro por sabor

O dono pediu em 05/12/2026: "usa o chat gpt para gerar a imagem, é a melhor rota". Em 07/12/2026 pediu: "faz outras garrafas pelo chatgpt para ficarem realisticas".

Vale o rótulo impresso na garrafa real, não o PDF (dono, 07/12/2026: "O rotulo real.").

## Uso

A tabela que os geradores usam está em `garrafas-reais.mjs`, com `produtoReal()`. Só entra lá a garrafa que já passou pela autocrítica e pelo revisor.

## Receita

1. Abrir um chat novo no projeto Kombú do ChatGPT, no Chrome do dono.
2. Mandar a foto real (`assets/fotos-reais/2026-12-05/<slug>.jpg`, reduzida para 1800 px) e um zoom do rótulo real.
3. Pedir:
   - fundo cinza neutro #D9D9D9;
   - garrafa em pé, de frente, inteira, com margem;
   - texto do rótulo ditado palavra por palavra.
4. Conferir o rótulo contra a foto real, palavra por palavra.
5. Medir a cor da bebida e a cor de fundo do rótulo na foto real com o branco corrigido pela tampa (`ferramentas/wb.py` e `ferramentas/rotcor.py`; `ferramentas/rotulo-cmp.py` mostra real | antes | depois).
   - O ChatGPT satura a bebida (90% ou mais) e também o fundo do rótulo. O revisor recusou Maçã, Maracujá e Uva em 07/12 só pelo rótulo, de 17 a 23 pontos acima do real.
   - Se passar de uns 5 pontos, pedir a edição com o hex da foto real.
   - A edição vai pelo botão Edit da imagem de estúdio, no painel "Describe edits", sem anexo. Com foto anexada, o ChatGPT editou a foto real em vez da garrafa (Uva, 07/12).
   - Remedir a bebida depois de cada edição do rótulo: na Maracujá ela saturou 11 pontos e precisou de outra edição.
   - Não recolorir por código (dono: "parecendo fake").
6. Recortar com `matte.py <png> <saída> <linha da base> croma 0.5 <fim da tampa> 150 reto`:
   - para bebida escura, usar `roxo` no lugar de `croma`;
   - o 6º argumento deixa a tampa opaca (as linhas do mapa apareciam através dela);
   - o 7º argumento deixa só a sombra de contato perto da base (a textura do fundo do ChatGPT virava névoa cinza em volta da tampa);
   - o 8º argumento, `reto`, deixa os lados da tampa retos e tira o degrau do ombro transparente (riscos horizontais na Maçã). Sem ele, os recortes antigos saem byte a byte iguais.
   - No topo arredondado da tampa, o `reto` segue a curva real e só alarga de cima para baixo. Antes da correção de 07/12, o fundo cinza do ChatGPT virava uma cunha opaca nos dois cantos de cima.
   - Linha da base e fim da tampa: `ferramentas/base.py` e `ferramentas/perfil.py`; a tampa acaba onde a luminosidade cai abaixo de uns 200.
   - Conferir o recorte sobre fundo escuro e sobre fundo claro, de perto, antes de usar.
   - Tampa com fenda ou canto comido: `ferramentas/tampa.py <estúdio.png> <recorte.png> <dx> <dy> <saída.png>` deixa opaco o vão branco da tampa, linha a linha, com o RGB da própria imagem de estúdio.
   - Garrafa que já está na tabela e foi só editada: recortar com os mesmos argumentos e pôr o recorte na tela antiga com `ferramentas/alinhar.py`. O topo, a base e o centro ficam iguais (±1 px), e a tabela não muda.
7. Medir a largura do corpo ÷ a altura da garrafa. Referência: 0,336 no Blueberry aprovado. Se passar disso, ajustar `sx`.
8. Passar pela autocrítica e pelo revisor. Só então a peça vai para a fila.

## Por sabor

### Uva

- Data: 05/12.
- Chat: projeto Kombú.
- Recorte: `uva-gpt-recorte.png`, 509×1303 px. Garrafa de 1241 px, com centro em x 230 e base em y 1266.
- Rótulo: o real, refeito em 07/12 (500 ml sem serifa, rodapé sem a barra).
- Matte: `1336 coral 0 106`, com o recorte posto na tela antiga (o recorte antigo só sai byte a byte igual com esses argumentos).
- Largura do corpo ÷ altura: 0,322. `sx` 1.
- Fundo do rótulo: o revisor recusou na rodada 7 (#8D3198, 68%, escuro demais). Versão nova editada no ChatGPT: #D078D1 (43%). Na foto real é #D47DDA (43%). Bebida sem mudança (62% e 73%).
- O revisor achou uma fenda transparente no canto de cima da tampa (linhas 43 a 45 do recorte): no 33/6 a linha do mapa aparecia por ela. A opacidade da tampa foi refeita com `ferramentas/tampa.py`, a partir dos pixels brancos da própria imagem de estúdio, sem mudar cor. O revisor aprovou o conserto na mesma noite.
- Situação: rótulo novo aprovado (rodada 8, média 4,6) e publicado em 07/12 (Pages fd973cd9). Posts 33/6, 54/1 e 54/2.

### Blueberry & Flor Fada Azul

- Data: 06/12.
- Chat: projeto Kombú.
- Recorte: `blueberry-gpt-recorte.png`, 553×1395 px. Garrafa de 1332 px, com centro em x 274,5 e base em y 1357.
- Rótulo: conferido.
- Matte: `1364 roxo 0.5`.
- Largura do corpo ÷ altura: 0,336. `sx` 0,93.
- Situação: aprovada. Usada nos posts 44, 33/7, 51/3 e 62 (os três últimos publicados em 07/12).

### Lavanda & Limão

- Data: 07/12.
- Chat: "Gerar foto de produto" (`6b16fcb3…`).
- Versão 1: recusada pelo revisor (bebida laranja a 99%).
- Versão 2:
  - Cor corrigida no ChatGPT, cerca de #cc822f (77%).
  - Na foto real é #E09239 (75%).
- Recorte: `lavanda-gpt-recorte.png`, 557×1474 px. Garrafa de 1399 px, com centro em x 271,5 e base em y 1423.
- Matte: `1480 croma 0.5 126 150`.
- Largura do corpo ÷ altura: 0,337. `sx` 1.
- Rótulo: conferido (sem "500 ml" e sem barra no rodapé, igual ao impresso).
- Situação: aprovada (3ª rodada) e publicada em 07/12. Posts 33/3, 58/1 e 58/2.

### Maracujá

- Data: 07/12.
- Chat: `6b16fe85…`.
- Versão 1: amarela demais (#ed9503).
- 1ª edição: escura demais.
- Versão 3: bebida #d97b21. Recusada pelo revisor (laranja e saturada demais).
- Versão 4: matiz certo, mas saturação de 79–84%.
- Versão 5:
  - Bebida #edb355 (64%) em cima e #e19535 (76%) embaixo.
  - Na foto real (branco corrigido) é #F1BB5A (63%) e #DC8C38 (75%).
- Recorte: `maracuja-gpt-recorte.png`, 554×1413 px. Garrafa de 1342 px, com centro em x 263,5 e base em y 1366.
- Largura do corpo ÷ altura: 0,335. `sx` 1.
- Rótulo: conferido (500 ml; rodapé com a barra).
- v5 aprovada na 6ª rodada e publicada em 07/12. Na rodada 7 o revisor recusou o fundo do rótulo: #F9B43D (76%).
- Versão 6: rótulo corrigido, mas a bebida acima do rótulo foi de 61% a 72%.
- Versão 7 (2ª edição, só a bebida):
  - Rótulo #FDD06B (58%). Na real é #F3C461 (60%).
  - Bebida #F0B557 (64%) em cima e #E79632 (78%) embaixo. Na real é 63% e 75%.
- Matte da v7: `1441 croma 0.5 120 150 reto` (sem o `reto` aparecia o degrau do ombro). Recorte posto na tela antiga com `alinhar.py`.
- Situação: v7 aprovada (rodada 8, médias 4,6 a 4,8) e publicada em 07/12 (Pages fd973cd9). Posts 33/1, 50/3, 51/1 e 60/1.

### Rosas & Cardamomo

- Data: 07/12.
- Chat: `6b16ff43…`.
- Versão 1: laranja a 95%.
- Versão 2:
  - Cor corrigida no ChatGPT, #e28c43 (70%).
  - Na foto real é #de904e (65%).
- Recorte: `rosas-gpt-recorte.png`, 548×1369 px. Garrafa de 1305 px, com centro em x 263 e base em y 1330.
- Matte: `1442 croma 0.5 118 150`.
- Largura do corpo ÷ altura: 0,334. `sx` 1.
- Rótulo: conferido (ícones pretos; 500ml sem espaço; rodapé com a barra).
- Situação: aprovada (3ª rodada) e publicada em 07/12. Posts 33/4 e 61.

### Jasmim & Manga

- Data: 07/12.
- Chat: `6b1702fe…`.
- Rótulo real: diz "JASMIM & MANGA".
- Cor na foto real: bebida cremosa, #f4c678 em cima e #da9545 embaixo.
- Versão 1: 80% de saturação. Versão 2: cor e nome corrigidos no ChatGPT.
- Recorte: `manga-gpt-recorte.png`, 634×1440 px. Matte `1464 croma 0.5 126 150`.
- Largura do corpo ÷ altura: 0,314 (o ChatGPT afinou a garrafa). `sx` 1,07.
- Situação: aprovada (4ª rodada, média 4,6) e publicada em 07/12 no 33/8. O post 41 (cardápio) ainda usa o render.

### Goiaba

- Data: 07/12.
- Chat: `6b1703ed…`.
- Cor pedida desde o início: a da foto real, #f1b872 em cima e #e18f41 embaixo. Versão 2: cor e rosado do rótulo corrigidos.
- Recorte: `goiaba-gpt-recorte.png`, 633×1407 px. Matte `1453 croma 0.5 120 150`. Razão 0,330, `sx` 1.
- Situação: aprovada (4ª rodada, média 4,8) e publicada em 07/12. Posts 33/9 e 53/3.

### Pêra & Alecrim

- Data: 07/12.
- Chat: `6b1704f1…`.
- Versão 2: recusada pelo revisor no 56/1 (média 4,4). Abaixo do rótulo a bebida ficou apagada: 37–38°/54–56%, contra 33–34°/59–64% na real.
- Versão 3: 73–77%, passou do ponto (o texto "mais quente e mais saturado" pesou mais que o hex).
- Versão 4: 52–54%, o ChatGPT seguiu o hex #DBA764 ao pé da letra.
- Versão 5 ("perto de #D69C50, um pouco mais quente que agora, sem exagerar"):
  - #fdd37a (41°/52%) em cima.
  - #d4a057 (35°/59%) logo abaixo do rótulo.
  - #dcac61 (37°/56%) no corpo.
- Recorte: `pera-gpt-recorte.png`, 624×1477 px. Garrafa de 1420 px, com centro em x 298,5 e base em y 1444.
- Matte: `1483 croma 0.5 120 150 reto`. Razão 0,330, `sx` 1.
- O recorte é anterior à correção do canto da tampa no `reto` (07/12 à tarde). O revisor viu os cantos limpos neste.
- Situação: v5 aprovada (rodada 7, média 4,6) e publicada em 07/12. Post 56.

### Maçã & Canela

- Data: 07/12.
- Chat: `6b170667…`.
- Rótulo real: fundo vermelho-alaranjado, ícones coloridos, KOMBÚ creme; rodapé com a barra.
- Versão 1: #e6a332 (78%) e #e59a1e (87%). Saturada demais.
- Versão 2 (cor editada no ChatGPT): #eaac5b (61%) e #e3983b (74%). Na real: #EDB361 (59%) e #EA9B3F (73%).
- Recorte: `maca-gpt-recorte.png`, 569×1460 px. Garrafa de 1372 px, com centro em x 241 e base em y 1396.
- Largura do corpo ÷ altura: 0,316. `sx` 1,06.
- Rodada 7: recusada só pelo fundo do rótulo (o revisor pediu cerca de #EB553C).
- Versão 4 (editada no ChatGPT):
  - Rótulo #E65331 (79%). Na real é #EB553B (75%).
  - Bebida 66% em cima e 69% embaixo.
- Matte da v4: `1454 croma 0.5 124 150 reto`. Recorte posto na tela antiga com `alinhar.py` (dx -3, dy -1).
- Situação: v4 aprovada (rodada 8, média 4,8) e publicada em 07/12 (Pages fd973cd9). Post 57, que até então estava na fila com o render.

### Hibisco & Anis Estrelado

- Data: 07/12.
- Chat: `6b170800…`.
- Rótulo real: fundo rosa; "500 ml" sem serifa; rodapé sem a barra.
- Versão 1: rótulo magenta escuro (82%); bebida de baixo escura demais.
- Versão 2 (editada no ChatGPT):
  - Rótulo #f4536e (66%). Na real é #EB5070 (66%).
  - Bebida #b82631 em cima e #ad212f embaixo. Na real é #B72D39 e #B42B43.
- Recorte: `hibisco-gpt-recorte.png`, 561×1500 px. Garrafa de 1426 px, com centro em x 263 e base em y 1450.
- Matte: `1486 croma 0.5 132 150 reto`.
- Largura do corpo ÷ altura: 0,335. `sx` 1.
- O revisor achou uma cunha cinza nos cantos de cima da tampa, que vinha do `reto`. O recorte foi refeito com o `reto` corrigido.
- Situação: aprovada (rodada 7, média 4,6) e publicada em 07/12. Post 63/2.

## Cenas do ChatGPT (Stories e Natal)

A cena é a garrafa real dentro de um ambiente, gerada pelo ChatGPT com a foto de estúdio como referência. Ela fica em `2026-12-02-stories/cenas/` (Stories) ou `2026-12-07-natal/cenas/`. As regras de cor são as mesmas da garrafa: rótulo e bebida até cerca de 5 pontos da foto real.

- **abre-1208 (Blueberry):** aprovada e publicada em 07/12 (Pages fcca624c).
- **abre-1209 (Hibisco no café):**
  - Job A, versão 4.
  - O ChatGPT tirou o fio "—•—" que fica sob o "500 ml" no rótulo impresso. O fio foi redesenhado por código, só ele, com a geometria da foto de estúdio (`/private/tmp/claude-501/s/444728792862/scratchpad/fio.py`, creme #f7c5c4). A cor do rótulo não foi mexida.
  - Revisor: 49/55 antes do fio. Publicada em 07/12 (Pages 18b1cb0b) para 09/12, com `desce: 80`.
  - Um revisor novo recusou a versão com o fio: 48/55. Os motivos foram a faixa creme de 80 px no topo, o emblema com uma fatia no lugar da flor de 8 pétalas, as folhas cáqui e o "500 ml" branco e grosso. Saiu da fila.
  - Versão 5 (cena nova, com a foto de estúdio anexada): rótulo certo, mas a garrafa ocupava 79% da altura.
  - Versão 6 (mesmo chat, "afastar a câmera"): garrafa com 50% da altura e tampa a 24% do topo. Rótulo com 73–79% e bebida com 88%, acima da regra.
  - Versão 7 (Edit só de cor na v6): rótulo #E85568 (62–63%, o real tem 66%); bebida #AE2E32 (73%) em cima e #A1272E (75%) embaixo (o real tem cerca de 75%). Texto conferido.
  - Usada com `desce: 0`, sem faixa no topo; a tampa fica em y 321 no Story. A frase quebra depois de "chá" (espaços fixos em "com uma cultura").
  - Revisor: 50/55 com Produto 3, porque achou que as linhas pequenas do rótulo impresso eram sem serifa. Na referência de estúdio elas têm serifa; ele reconferiu e deu 52/55, APROVA.
  - Desvios que ficaram:
    - o "500 ml" saiu com serifa, e no impresso é sem serifa;
    - com 6× de zoom, o acento de "AMAZÔNIA" fica ambíguo e "GASEIFICADA" sai um pouco deformada (no celular não se vê).
    - Corrigir na próxima geração.
    - Dono, 08/12/2026: "Deixar como está". O Story de 09/12 sai com o "500 ml" serifado; na próxima cena do Hibisco, pedir o "500 ml" sem serifa já no 1º pedido.
  - Publicada em 07/12 (Pages c4eec52e). Arquivo: `cenas/abre-1209-hibisco.png`. A v4 com o fio, a v5, a v6 e a v7 estão em `cenas/candidatas/`.
- **abre-1210 (geladeira com Maçã, Goiaba e Manga):**
  - Job B, versão 3. Passou depois de gerar a cena de novo, do zero, com as três fotos de estúdio anexadas.
  - Revisor: 50/55. Publicada em 07/12 para 10/12.
- **abre-1211 (Maçã ao lado do chá gelado):**
  - Job E, versão 2: `cenas/candidatas/abre-1211-maca-v2.png`. Rótulo a cerca de 3 pontos do real, bebida cerca de 7 acima.
  - A garrafa ocupa 81% da altura e não cabe no modelo abre.
  - Versão 3 (nova geração, com a garrafa menor): tampa a 18% do topo, garrafa com 58% da altura. Rótulo 79% (o real tem 75%); bebida 66% em cima e 78% embaixo (na real, 59% e 73%). O revisor recusou com 49/55: Produto 3 por causa da bebida e a faixa creme de 40 px no topo.
  - Versão 4 (Edit no ChatGPT, só a bebida, sem anexo): bebida #E7B955 (63%) em cima e #E6A944 (70%) embaixo. O rótulo seguiu igual, conferido letra por letra. Foram cortados 31 px de cada lado (só geometria) para a foto sangrar até o topo com `desce: 0`; a tampa fica em y 258 no Story.
  - A frase passou a ser "Na fermentação, a cultura viva deixa o chá ácido e naturalmente gaseificado.", porque "gás natural" também quer dizer combustível.
  - Situação: aprovada pelo revisor com 50/55 e publicada em 07/12 (Pages 0824cc08) para 11/12. Arquivos: `cenas/abre-1211-maca.png`, com a v2, a v3 e a v4 em `cenas/candidatas/` (só no checkout da Mesa, fora do git).
  - O revisor sugeriu, sem bloquear: condensação na garrafa e a maçã e a canela ao lado dela, não do copo. Vale para a próxima cena com chá gelado.
  - Conta do modelo abre: a foto começa em y = `desce`; o texto acaba em 1580; a foto acaba 40 px antes do texto. Com título de 2 linhas e frase de 2 linhas, a garrafa precisa ter no máximo uns 65% da altura da imagem 4:5, com a tampa a pelo menos 19% do topo (com `desce` 0).
- **Natal (capa e véspera):** não aprovadas.
  - Capa: rótulos e bebidas de 17 a 29 pontos acima.
  - Véspera: o Edit escreveu "CARIAMOMO" e depois "CARLAMOMO" no rótulo, e a bebida chegou a 86%.

Lições das cenas:
- O Edit do ChatGPT muda o texto do rótulo. Na Goiaba pôs uma barra "|" no rodapé e serifa no "500 ml"; na Rosas trocou "CARDAMOMO". Reler o rótulo letra por letra depois de cada edição.
- Depois de duas edições ruins, gerar de novo do zero com as fotos de estúdio anexadas, em vez de editar mais uma vez.
- Pedir no primeiro pedido o tamanho da garrafa no quadro: tampa a cerca de 20% do topo e garrafa com 55 a 60% da altura. Com a foto de estúdio anexada, o ChatGPT faz a garrafa enorme (79–81% da altura) mesmo assim. O que funcionou, nas duas vezes, foi um segundo pedido no mesmo chat: "afastar a câmera".
- A cena gerada do zero vem saturada (bebida com 88% no Hibisco). A correção é um Edit só de cor, com o hex atual e o hex alvo no pedido.

## Faltam

- Frutas Vermelhas e Imunidade: não há foto legível. Pedir as fotos ao dono.
- Cardápio: as capas 39, 40 e 41 usam as garrafas reais desde 07/12 (Pages 18b1cb0b). A 38 sai em 08/12 com os renders. Frutas Vermelhas e Imunidade seguem em render em todas.
