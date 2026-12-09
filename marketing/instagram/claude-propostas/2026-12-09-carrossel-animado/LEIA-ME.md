# Carrossel animado "Como servir a Kombú" (09/12/2026)

Primeiro carrossel da Kombú com capa animada. São seis lâminas de 1080×1350, e o sabor principal é Lavanda & Limão (`heroFlavor: "lavanda-limao"`, família `lilas`).

O dono escolheu a capa **C, flutuando** (AskUserQuestion, 09/12/2026). Na capa, seis peças (meio limão, rodela e ramo de lavanda de cada lado) flutuam espelhadas em volta da garrafa parada, num loop de 6 s. A opção D ("subindo") ficou só na prévia.

## Arquivos finais (`saida/`)

| Arquivo | O que é |
|---|---|
| `1.mp4` | Capa animada: H.264 High, 1080×1350, yuv420p, bt709, 30 fps, 180 quadros, 6,0 s. Tem faixa AAC silenciosa (48 kHz, estéreo), faststart e 1,9 MB. |
| `1.jpg` | Quadro 0 da capa: a miniatura no grid e a imagem da Agenda. |
| `2.jpg` a `6.jpg` | Passo 1 (geladeira, 0 a 5 °C), Passo 2 (não agite, com o painel do rótulo oficial), Passo 3 (garrafa ou copo), Passo 4 (combinações) e o fecho (salvar e mandar). |
| `legenda.txt` | A legenda com as hashtags. |

## Como pôr na fila (sessão KOMBÚ)

O `<id>` é o próximo da fila: o último em `calendar.json` é o 63.

**Feito em 09/12/2026, 16:29:** a sessão KOMBÚ pôs o post na fila como `64-como-servir`. Os arquivos conferem byte a byte com `saida/`, e `slides[0]` tem `video: true`. O deploy ainda está pendente.

### Pelo motor de sempre (`claude-propostas/2026-11-03-direcao-criativa/render/`)

1. Copie `saida/1.jpg` … `6.jpg` **e `saida/1.mp4`** para `claude-propostas/2026-11-03-direcao-criativa/saida/<id>/`.
   - O `integrar.mjs` lê as imagens dessa pasta.
   - Ele mesmo as copia para `assets/partners/feed-<id>-<n>.jpg`, e o vídeo para `assets/partners/feed-<id>-1.mp4`.
   - Sem o `1.mp4` na pasta, ele aborta com "falta saida/<id>/1.mp4" (a lâmina 1 tem `video: true`).
2. Ponha a legenda de `saida/legenda.txt` em `legendas.json`, com a chave `<id>`.
3. Acrescente o post ao fim de `fila.json` (`posts`) com `hero` e `family`:
   - A lâmina 1 precisa de `bottles`. Sem ela, o `integrar.mjs` aborta com "nenhuma garrafa na arte".
   - `title` e `body` servem só para a revisão de texto do `render.mjs`.

   ```json
   {"id": "<id>-como-servir", "hero": "lavanda-limao", "family": "lilas", "slides": [
     {"title": "Como servir a Kombú em quatro passos.", "body": "Ela não tem conservante, e isso muda o jeito de guardar e de servir.", "bottles": [{"slug": "lavanda-limao"}], "video": true},
     {"small": "Passo 1", "title": "Guarde a Kombú na geladeira.", "body": "Da compra até a hora de servir, ela não sai do frio. 0 a 5 °C"},
     {"small": "Passo 2", "title": "Não agite a garrafa.", "body": "O aviso vem impresso no rótulo."},
     {"small": "Passo 3", "title": "Sirva gelada, na garrafa ou em um copo."},
     {"small": "Passo 4", "title": "Combine com brunch, doces ou gelato.", "body": "Lavanda & Limão e Pêra & Alecrim vão bem com saladas e pratos leves."},
     {"title": "Salve para a próxima Kombú.", "body": "Mande para quem também tem uma na geladeira."}]}
   ```

### Duas lacunas no código: FECHADAS pela sessão KOMBÚ em 09/12/2026, 16:28

- `integrar.mjs`: guarda o `video: true` no `arte.push` (linha 68), exige `saida/<id>/<n>.mp4` (linhas 57–60) e copia o vídeo para `assets/partners/feed-<id>-<n>.mp4` (linhas 92–93).
- `prepare-publish.mjs`: usa `out/<id>/<n>.mp4` se existir; senão, busca `assets/partners/feed-<id>-<n>.mp4` (linhas 22–35).
- O `saida/1.mp4` desta pasta passa no portão de especificação do `prepare-publish.mjs` (ffprobe conferido em 09/12).
- O histórico abaixo fica só como registro.

1. **O `integrar.mjs` descartava o `"video": true`.**
   - Ele monta cada lâmina campo a campo (`type`, `image`, `bg`, `title`, `body`).
   - Sem o campo, o `videoSlides()` do Worker não acha vídeo e o post sai com a capa parada, sem erro.
   - Editar o `calendar.json` à mão não resolve: a cada rodada, o `integrar.mjs` reescreve os posts pendentes que vêm da fila.
   - Correção de uma linha no `arte.push` do `integrar.mjs`: `...(s.video ? { video: true } : {})`.
   - Alternativa: pôr o post direto no `calendar.json`, sem `fila.json`. O `integrar.mjs` mantém como está o que não é da fila.
   - No fim, o `calendar.json` tem de ter `"video": true` em `slides[0]`. É esse campo que o `prepare-publish.mjs` e o Worker leem.
2. **O `render.mjs` apaga `out/<id>/` a cada rodada** (isso continua; o que mudou é que o vídeo não depende mais de `out/`).
   - Isso acontece com todo post ainda não publicado (linhas 224–225).
   - Antes da correção, copiar `saida/1.mp4` para `out/<id>/1.mp4` depois do `render.mjs` funcionava uma vez.
   - Na rodada seguinte o vídeo sumia, e o `prepare-publish.mjs` abortava o deploy inteiro porque o ffprobe não achava o arquivo.
   - Solução durável: guardar o vídeo em `assets/partners/feed-<id>-1.mp4` e fazer o `render.mjs` (ou o `prepare-publish.mjs`) copiá-lo para `out/<id>/1.mp4` nas lâminas com `video`.

### Depois

- O `prepare-publish.mjs` confere as especificações (H.264 1080×1350 yuv420p, AAC, 3 a 60 s, até 25 MiB) e põe o vídeo ao lado do `1.jpg`.
- No Pages, o vídeo fica em `https://kombu-social.pages.dev/<id>/1.mp4`. O Worker (`worker/carousel-video.mjs`) cria o item de vídeo nas janelas de preparo das 08:50 e 08:55.
- Depois do deploy, confira que `<id>/1.mp4` responde 200 com `content-type: video/mp4`, e que `<id>/1.jpg` também responde 200.

Esta pasta não mexeu em `calendar.json`, `fila.json`, `legendas.json`, no motor, no Worker nem no Pages, e não fez commit.

## Para o dono saber

- **Lâmina 3:** o cartão mostra o rótulo impresso, e ele traz "Naturalmente gaseificado." embaixo de "NÃO AGITE". Essa frase está no rótulo (listada em `02 Marca/Rótulo 2026.md`), não na nota de conservação a que o texto se limitou. Se o dono não quiser, recorte o cartão só na linha "MANTER GELADO".
  - Conferido no vault em 09/12: a frase é linguagem aprovada pelo dono (`02 Marca/Palavras certas e palavras proibidas.md`, linha 13: "naturalmente gaseificada"; `08 Decisões/Log de decisões do dono.md`, linha 155: "gaseificada naturalmente"). O risco de veto é baixo.
  - O único ponto aberto é de rótulo, não do post: o impresso mistura "gaseificado" (painel) e "GASEIFICADA" (frente). Já está em `08 Decisões/Pendências do vault.md`, linha 36.
- **Capas A e B** (círculos de gás subindo e coroa girando): saíram na autocrítica da rodada 1. A lia como confete, e B como moldura ou carregador girando, com a garrafa pequena.
- **Lâmina 4:** usa de novo a cena `abre-1208-blueberry`, já publicada em 07/12.
- **Sem gancho de treino ou número de kcal:** o texto só podia usar fatos da nota de conservação, e a Lavanda & Limão não tem tabela nutricional.

## Origem e checagens

- **Texto:** veio só da nota `03 Produto/Conservação e serviço.md` e passou pelo passe da casa. O histórico está em `texto.md`.
- **Lâmina 3:** o cartão é um recorte do painel do rótulo oficial de Lavanda & Limão (`Downloads/KOMBÚ - (21 x 9 cm) Rótulo 500ml (3).pdf`, de 30/10/2026, página 5, em 1200 dpi). Está em `rotulo/lavanda-avisos.png`.
- **Lâmina 4:** usa a cena aprovada e publicada `abre-1208-blueberry`.
- **Revisão:** três rodadas de autocrítica e de revisor independente. Na 3ª rodada, as lâminas 2 a 6 e a capa D foram aprovadas. A capa C recebeu uma correção (o ramo da direita agora é o espelho exato do da esquerda), conferida por medição, sem uma 4ª rodada de revisor.
- **Medições da capa C:**
  - Peças ficam a pelo menos 59 px umas das outras e 70 px da garrafa. As margens laterais têm 113 e 112 px, e o logo fica a 81 px.
  - A garrafa não se mexe: a maior variação de pixel em todos os quadros é 5.
  - O loop não tem emenda.
  - A cor do líquido difere menos de 1 ponto da garrafa aprovada (#CC8330).

## Como refazer

- `node gerar.mjs capa C <pasta>` gera o projeto hyperframes da capa.
- O render, com o lançador do plugin 0.8.223, é `render . -o render-C.mp4 --fps 30 --sdr --crf 12`.
- Depois, faça o mux com AAC silencioso e `+faststart`.
- `node gerar.mjs laminas <pasta>` gera as lâminas 2 a 6.
- Para conferir a distância entre as peças pelo contorno, rode `node gerar.mjs estados C > e.json` e depois `python ferramentas/medir.py e.json ingredientes`.
