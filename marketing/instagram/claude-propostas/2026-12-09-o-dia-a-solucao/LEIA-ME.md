# "O dia / A solução" (09/12/2026)

## Pedido do dono

Ele mandou três lâminas de um carrossel da Kibon. Cada lâmina é dividida ao meio: em cima o calor ("O dia"), embaixo o produto ("A solução").

> "Ideia de carrosell bacana que consegue ser adaptado a nossa marca e localização (manaus) - calor é um problema seríssimo. Assim conseguumos trabalhar a associação da marca como solucao ao calor e etc. Interessante para associar a atividades fisicas nesse estilo tambem"

A mecânica vem da Kibon; a arte não vem.

## Situação

- **Na fila como `65-o-dia-a-solucao`, previsto para 18/12/2026.** Entrou com `frente: true`, na primeira vaga que respeita o rodízio: a Maracujá do 50 sai em 12/12 e a do 60 em 24/12. Assim, o `64-como-servir` foi para 27/12.
  - Pages 796884d4 e Worker db7a55ee.
  - As três lâminas respondem 200, e o md5 da 2 é igual ao local.
- **Par de palavras:** "O dia / A solução", escolha do dono em 09/12, em todas as lâminas.
  - O revisor tinha aprovado "O calor / A solução" (51/55) e recusado "O dia" (48/55, nota 2 em Texto por copiar a frase).
  - O dono viu as duas lado a lado e escolheu "O dia". Arquivos em `saida/dia/`; renderize com `node gerar.mjs dia`.
- **Revisão final:** rodada 2 do revisor independente, todas APROVA.
  - Capa: 5,00. Lâmina 2: 4,92. Lâmina 3: 5,00.
  - O conjunto e a legenda também passaram.

## Um carrossel só (o treino entra como cenário)

A primeira versão tinha duas direções: "O dia" e "O treino / A solução". O revisor recusou a do treino: pôr o treino como problema faz a Kombú ler como recuperação ou hidratação, o que a IN MAPA 41/2019 e o SISTEMA EDITORIAL proíbem. O esporte entra só como cenário do calor.

1. Termômetro de rua a 34 °C, com sol estourado. Embaixo, a Maracujá em contraluz, sobre folhagem escura.
2. Corrida ao sol na orla do rio: só as pernas e os tênis, sem logo. Embaixo, a Pêra & Alecrim, amarelo-claro e nunca verde, com os pedaços de pera.
3. Beach tennis na areia quente: raquete, bola e rede, sem pessoas. Embaixo, a Hibisco & Anis Estrelado, sem flor vermelha ao fundo.

Nas metades de baixo:
- mesma folhagem escura, mesma mesa e luz vindo de trás à direita;
- ninguém bebendo e nada que sugira recuperação.

## Composição (1080 × 1350, `gerar.mjs`)

- **Metades:** a de cima vai de 0 a 620 px e a de baixo de 620 a 1350 px, com corte seco.
- **Texto:** Playfair Display itálica 600, 100 px, alinhado à esquerda. A tinta começa em x 89, e o "A" vai 13 px para a direita por compensação ótica.
  - Em cima, em y 200: verde-escuro #16352A sobre o céu claro.
  - Embaixo, em y 820: creme #F8F1E7 sobre a folhagem escura.
  - É o mesmo pixel nas três lâminas.
- **Garrafa:** fica na mesma caixa nas três (o `ALVO` do gerador): centro em x 707, tampa em y 678,5 e altura de 620 px.
  - O gerador calcula o zoom e a âncora a partir de onde a garrafa está em cada cena (`garrafa: {fx, topo, base}`, medido em grade).
  - O copo varia de lugar (x 843, 865 e 854), porque vem da própria cena.
- **Céu:** névoa quente em screen, que some antes do totem. Nas lâminas 2 e 3 ela fica só no céu (`nevoa: <fração>`, uma máscara vertical até o horizonte).
- **Assinatura:** não tem. O KOMBÚ do rótulo se lê na miniatura, e uma assinatura pequena seria "marca pequena".

## Tratamentos nas cenas (`ferramentas/`)

- `remendo.py` (capa): o círculo laranja com flor do rótulo saiu como rabisco no ChatGPT e foi trocado pelo da garrafa de estúdio aprovada.
- `estreitar.py` (capa): a garrafa saiu 5% larga demais (0,351) e foi estreitada para 0,336, só na faixa dela.
- `pedacos.py` (lâmina 2): o ChatGPT tirou os pedaços de pera.
  - Eles voltam pelo passa-alta da garrafa de estúdio, reduzido e somado à bebida, com ganho 2,4.
  - Nada acima de y 744 da cena muda, então o rótulo fica intacto.
  - A bebida abaixo do rótulo ficou ×0,88 mais escura (V de 83 para o 72 da real).
- `pele.py` (lâmina 2): a pele das pernas estava com saturação de 89–96%. Ficou em 60–64%, com o brilho mantido.
- `contraste.py` (lâmina 3): a metade de cima estava lavada. Uma curva gama de 1,5 escurece só o chão, abaixo do horizonte.
- `medir-garrafa.py` e `caixa.py`: medem a garrafa (largura do corpo, tampa) na lâmina final e na imagem de estúdio.
- **Cenas finais:**
  - `cenas/a1-cima.png` = `candidatas/a1-cima-v2`;
  - `a1-baixo` = `a1-baixo-v5-estreita`;
  - `a2-cima` = `a2-cima-v2-pele`;
  - `a2-baixo` = `a2-baixo-v4-pedacos`;
  - `a3-cima` = `a3-cima-v2-contraste`;
  - `a3-baixo` = `a3-baixo-v2`.
  - As candidatas, a rodada 2 e as descartadas ficam só no disco, fora do git.

## Fatos usados

- **34 °C:** média das máximas de Manaus em setembro e outubro, segundo o INMET (boletim WIEGO "Clima e Catadores" nº 5, dez/2025). O recorde de 2026 é 37,3 °C, em 31/08 (NC News).
- **0 a 5 °C:** impresso no rótulo ("Conservar entre 0-5 °C").
- **30 kcal:** cerca de 30 kcal por copo de 200 ml, contra 85 kcal do refrigerante de cola (SISTEMA EDITORIAL). Maracujá, Pêra & Alecrim e Hibisco & Anis Estrelado têm tabela.

## Legenda (`legenda.txt`; aprovada pelo revisor na rodada 2)

> Lá fora, 34 °C. Na geladeira, entre 0 e 5 °C, está a Kombú, um chá fermentado por uma cultura viva 🧊
>
> Um copo de 200 ml tem cerca de 30 kcal. O mesmo copo de refrigerante de cola tem 85.
>
> #kombucha #manaus #corrida #beachtennis #kombuchaartesanal

Passe de texto:
- abertura concreta, sem demora;
- nenhum "não é X, é Y", tríade ou travessão.

A primeira versão empilhava três fatos soltos e foi recusada por falta de coesão. O 🧊 saiu de depois de "tem 85" porque parecia ser do refrigerante.

## Histórico das revisões (09/12)

1. **Capa, rodada 1:** quatro capas (A e B, cada uma em Jakarta e em Playfair), todas recusadas.
   - A: 4,0 a 4,1.
   - B: 2,7, pelo risco de saúde, pela legibilidade e pela cor da Pêra.
2. **Capa, rodada 2:** recusada com 4,0. Céu de banco de imagem, helicônias vermelhas e texto sobre bokeh.
3. **Capa, rodada 3:** cenas novas, com sol estourado e contraluz. 48/55 e, depois das 4 correções, 51/55: APROVA.
4. **Carrossel, rodada 1:** a lâmina 3 foi aprovada (4,73). A lâmina 2 foi recusada por Prova 3, já que faltavam os pedaços de pera. A legenda foi recusada por falta de coesão. A garrafa mudava de lugar entre as lâminas.
5. **Carrossel, rodada 2:** depois dos tratamentos acima e da mesma caixa para a garrafa, tudo APROVA.
