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
5. Medir a cor da bebida na foto real com o branco corrigido pela tampa (`wb.py`).
   - O ChatGPT satura a bebida (90% ou mais).
   - Se passar de uns 75%, pedir no mesmo chat "Edite a última imagem e mude só a cor da bebida…", com o hex da foto real.
   - Não recolorir por código (dono: "parecendo fake").
6. Recortar com `matte.py <png> <saída> <linha da base> croma 0.5 <fim da tampa> 150 reto`:
   - para bebida escura, usar `roxo` no lugar de `croma`;
   - o 6º argumento deixa a tampa opaca (as linhas do mapa apareciam através dela);
   - o 7º argumento deixa só a sombra de contato perto da base (a textura do fundo do ChatGPT virava névoa cinza em volta da tampa);
   - o 8º argumento, `reto`, deixa os lados da tampa retos e tira o degrau do ombro transparente (riscos horizontais na Maçã). Sem ele, os recortes antigos saem byte a byte iguais.
   - Linha da base e fim da tampa: `base.py` e `perfil.py` (scratch); a tampa acaba onde a luminosidade cai abaixo de uns 200.
   - Conferir o recorte sobre fundo escuro e sobre fundo claro, de perto, antes de usar.
7. Medir a largura do corpo ÷ a altura da garrafa. Referência: 0,336 no Blueberry aprovado. Se passar disso, ajustar `sx`.
8. Passar pela autocrítica e pelo revisor. Só então a peça vai para a fila.

## Por sabor

### Uva

- Data: 05/12.
- Chat: projeto Kombú.
- Recorte: `uva-gpt-recorte.png`, 509×1303 px. Garrafa de 1241 px, com centro em x 230 e base em y 1266.
- Rótulo: o real, refeito em 07/12 (500 ml sem serifa, rodapé sem a barra).
- Matte: linha da base 1336, sem modo de cor.
- Largura do corpo ÷ altura: 0,322. `sx` 1.
- Situação: aprovada. Usada nos posts 54 e 33/6 (publicado em 07/12).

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
- Matte: `1442 croma 0.5 120 150`.
- Largura do corpo ÷ altura: 0,335. `sx` 1.
- Rótulo: conferido (500 ml; rodapé com a barra).
- Situação: v5 aprovada (6ª rodada) e publicada em 07/12. Posts 33/1, 50/3, 51/1 e 60.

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
- Recorte: `pera-gpt-recorte.png`, 613×1486 px. Matte `1484 croma 0.5 122 150`. Razão 0,329, `sx` 1.
- Versão 2: recusada pelo revisor no 56/1 (média 4,4). Abaixo do rótulo a bebida ficou apagada: 37–38°/54–56%, contra 33–34°/59–64% na real.
- Pedida no ChatGPT a versão 3: só a bebida abaixo do rótulo, perto de #D69C50; em cima fica #EECC84.
- Post: 56.

### Maçã & Canela

- Data: 07/12.
- Chat: `6b170667…`.
- Rótulo real: fundo vermelho-alaranjado, ícones coloridos, KOMBÚ creme; rodapé com a barra.
- Versão 1: #e6a332 (78%) e #e59a1e (87%). Saturada demais.
- Versão 2 (cor editada no ChatGPT): #eaac5b (61%) e #e3983b (74%). Na real: #EDB361 (59%) e #EA9B3F (73%).
- Recorte: `maca-gpt-recorte.png`, 569×1460 px. Garrafa de 1372 px, com centro em x 241 e base em y 1396.
- Matte: `1453 croma 0.5 124 150 reto`.
- Largura do corpo ÷ altura: 0,316. `sx` 1,06.
- Situação: em revisão (7ª rodada). Post 57.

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
- Situação: em revisão (7ª rodada). Post 63/2.

## Faltam

- Frutas Vermelhas e Imunidade: não há foto legível. Pedir as fotos ao dono.
- Cardápio (posts 38 a 41): o gerador ainda usa os renders.
