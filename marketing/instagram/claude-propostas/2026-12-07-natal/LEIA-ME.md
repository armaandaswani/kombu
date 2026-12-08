# Natal 2026 (dias 24 e 25 de dezembro)

## Pedido do dono, 07/12/2026

- Dia 24: o post 61 ("Kombucha é o nome da bebida. Kombú é a nossa.") sai da fila. O dono: "Não gostei, o texto me parece forçado".
- Dia 25: entra antes do 62 (Divina Terra), que vai para 26/12. O dono pediu "uma arte pro natal - use o chat gpt para criar algo legal, interativo, imersivo, que converse com os nossos clientes e continue seguindo os guidelines da marca".
- Os dois são visual novo: só entram na fila depois de o dono ver.

## Peças

`node gerar.mjs` gera `saida/vespera/` e `saida/especiarias/`. As cenas do ChatGPT ficam em `cenas/`:
- `vespera.png`: Rosas & Cardamomo servida na taça;
- `capa.png`: ceia com Hibisco, Rosas e Maçã.

**24/12, véspera: uma imagem**

- Título: "Na ceia, cerca de 30 kcal por taça."
- Frase: "Em 200 ml, o refrigerante de cola tem 85 kcal." (uma linha só: a mão que serve e a tampa da garrafa ficam logo abaixo do texto)
- O número vale para os 8 sabores com tabela, e Rosas & Cardamomo é um deles.

**25/12, Natal: carrossel de 5**

1. Cena da ceia: "Qual Kombú vai na sua mesa de Natal?" / "Anis-estrelado, cardamomo e canela: as especiarias da ceia também estão na Kombú."
2. Anis-estrelado.
3. Cardamomo.
4. Canela.
5. "Qual vai na sua mesa? Comente 1, 2 ou 3."

Fatos das especiarias:
- O anis-estrelado (*Illicium verum*) é o fruto de uma árvore do sul da China e do nordeste do Vietnã. Entra no vinho quente.
- O cardamomo é nativo do sul da Índia. Entra no pão de Natal nórdico (pulla, julekake).
- A canela é a casca interna de árvores do gênero *Cinnamomum*. É ela que cobre a rabanada.

## Legendas

24/12:
> Hoje tem ceia. Uma taça de 200 ml de Kombú tem cerca de 30 kcal; o mesmo volume de refrigerante de cola, 85.
>
> Kombucha é chá fermentado por uma cultura viva: ácida, refrescante e gaseificada naturalmente. Sirva bem gelada 🌿
>
> #kombucha #manaus #ceiadenatal #kombuchaartesanal

25/12:
> Feliz Natal! 🎄
>
> Anis-estrelado, cardamomo e canela: as especiarias da ceia também estão na Kombú, com hibisco, rosas e maçã. Kombucha é chá fermentado por uma cultura viva, gaseificada naturalmente, com cerca de 30 kcal por taça de 200 ml.
>
> Qual vai na sua mesa? Comente 1, 2 ou 3.
>
> #kombucha #manaus #natal #kombuchaartesanal

## Data

O Worker publica o primeiro post não publicado da ordem do `calendar.json` e não tem como fixar data. Em 23/12, a rodada das 20h confere se o post de Natal cai em 25/12. Se a fila atrasou um dia, ela tira um post comum de antes do Natal.
