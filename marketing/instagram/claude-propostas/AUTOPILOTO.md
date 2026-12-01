# Piloto automático do Instagram da Kombú (Claude)

Pedido do dono, 03/11/2026: "Tudo isso tem que ser automatizado. Eu não consigo ficar em cima de você o tempo todo."

Claude cria os posts, confere e coloca na fila. O Worker `kombu-instagram` publica sozinho:
- feed e Reels às 09:00 de Manaus, a cada dois dias;
- três Stories por dia, às 07:00, 07:05 e 07:10 (dono, 30/11/2026; antes eram cinco).

O dono não aprova post a post. A garantia de qualidade são as regras abaixo e a revisão independente do passo 4. Post que não passa não entra.

## Antes de escrever qualquer coisa (dono, 01/12/2026)
1. Leia `Kombu New Site/.agents/product-marketing.md` (posicionamento, voz, palavras proibidas, Learnings) e o vault `10 Estratégia/Plano de marketing.md`. A pauta segue os 6 pilares do plano: o que é (sem alegação), cor e sabor, onde encontrar, bastidores do lote, gente, rituais.
2. **Teste da informação.** Toda frase de arte, legenda ou Story precisa dizer algo que a imagem não diz e que o cliente quer saber: onde, quando, que gosto tem, o que é, o que é limitado. Se não diz, **apague a frase, não reescreva**. Uma arte pode ter só nome, lugar e garrafa.
   - Recusados pelo dono em 01/12, com raiva: "a Kombú leva o rótulo da casa", "a Kombú acompanha as pizzas e os salgados", "Também no Solar Café Regional", "Pergunte em cada lugar quais sabores estão disponíveis", "Arraste para ver".
   - O dono: "filler words em frases que não adicionam absolutamente nenhuma informação... assusta o cliente... nitidamente IA".
3. **Portão de 3 perguntas** (skill copywriting, marketingskills): dá para imaginar? Dá para provar? Um concorrente escreveria a mesma frase? A frase precisa passar nas três.
4. **Nunca "a única", "a primeira", "a melhor" nem "do Norte".** A pesquisa de 01/12 achou outras kombuchas artesanais ativas em Manaus. Use "feita em Manaus desde 2017".
5. O leitor sem contexto do passo 4 recebe esta seção e **recusa toda frase que não traga informação nova**. Em 01/12 ele deixou passar frases vazias porque o prompt não pedia isso.

A tarefa agendada `kombu-instagram-piloto` roda este roteiro todo dia às 20:00 de Manaus. O app do Claude precisa estar aberto. Se estiver fechado, a tarefa roda quando o app abrir.

## Divisão com o Codex

O Codex continua com:
- o publicador: Worker, crons, KV e segredos;
- a rotina das 06:30 que prepara e confere os Stories do dia.

Claude escreve em:
- `claude-propostas/`;
- novas entradas no fim de `calendar.json`, via `integrar.mjs`, só posts não publicados;
- dias novos de Stories em `stories-calendar.json`, só datas que ainda não existem.

Sempre:
- releia o arquivo antes de editar;
- commit só dos seus arquivos;
- `git push origin HEAD:main` apenas fast-forward;
- nunca desfazer trabalho do Codex.

Se o Codex estiver no meio de uma mudança no mesmo arquivo (diff não commitado em `calendar.json` ou `stories-calendar.json`), não mexa no arquivo e deixe para a próxima rodada.

## Motor

Fica em `claude-propostas/2026-11-03-direcao-criativa/render/`:

| Arquivo | Para quê |
|---|---|
| `estado.mjs` | Só leitura. Mostra o que já saiu, o que falta, quantos dias de feed restam e até quando há Stories. |
| `fila.json` + `pos/<post>.json` | Os posts do Claude, na ordem, com `hero` (sabor principal). |
| `cenas.json`, `../cenas/` | As cenas geradas. |
| `render.mjs`, `luz.mjs` | Garrafa oficial na cena, luz integrada, texto e logo (`BRIEF-AGENTES.md`, passos 1 a 9). |
| `legendas.mjs` / `legendas.json` | As legendas por post. Para posts novos, escreva direto no `legendas.json`. |
| `integrar.mjs` | Copia os JPGs para `assets/partners/feed-<post>-<n>.jpg`, escreve as entradas `art` no `calendar.json` e roda a revisão do `render.mjs`. Se a revisão falhar, desfaz. Use `PUBLICADOS=<ids>` com a lista do `estado.mjs`. |

## Rodada diária

### 1. Estado
Rode `node estado.mjs`. Se o KV falhar por autenticação, rode `wrangler whoami` e tente de novo. Se ainda falhar, registre no diário e pare a rodada sem mexer na fila.

### 2. Precisa de posts novos?
Se `diasDeFeed < 16` (menos de 8 posts na fila), produza um lote de 6 posts. Se não, vá para o passo 6.

### 3. Pauta do lote (6 posts)
Antes de criar, leia o vault (`~/Documents/Kombú Vault`):
- `02 Marca/Palavras certas e palavras proibidas.md` e `Voz e tom.md`;
- `03 Produto/Sabores.md`;
- `04 Público/Perfis de cliente.md`;
- `05 Processos/Parcerias.md` e `Revenda.md`;
- `07 Instagram e Conteúdo/Regras de post.md`;
- `08 Decisões/Log de decisões do dono.md` (as decisões mais novas valem mais).

Use as skills `content-calendar-sms`, `caption-writer-sms` e `carousel-writer-sms`.

**Aprenda com os números.** Rode `node ../comentarios/comentarios.mjs insights`, que salva em `comentarios/insights/<data>.json`. Para cada post, compare:
- alcance (`reach`);
- compartilhamentos (`shares`);
- salvamentos (`saved`);
- interações (`total_interactions`).

Dê mais espaço no lote ao assunto, formato e tipo de cena que funcionaram melhor. Em 03/11, por exemplo, o carrossel com fotos reais da Dolce Vita foi o maior alcance (449). Nunca descarte de vez um assunto por causa de um só post. Registre no diário a leitura que guiou o lote.

Mistura de cada lote:
- **2 de sabor:** sabores que não saíram nos últimos 6 posts.
- **1 de ocasião ou serviço:** como servir, harmonização, momento do dia, onde comprar.
- **1 de parceiro real** da lista de Parceiros do site, com o @ certo. Confira o @ no site ao vivo, sem copiar de post antigo. Não afirme estoque nem sabor disponível no parceiro.
- **1 de revenda** (cafés, empórios, academias, hotéis), chamando para `/revenda`.
- **1 de parcerias**, em rodízio pelo público do formulário de parcerias:
  1. nutricionistas e nutrólogos;
  2. personal trainers;
  3. professores de yoga, pilates e meditação;
  4. fisioterapeutas e terapeutas;
  5. influenciadores de Manaus ("Você é influenciador em Manaus?");
  6. eventos.

  Chamar para Parcerias, no site. Profissional de saúde não recebe promessa de comissão nem de cachê. Nunca perguntar o preço da consulta ou do ingresso.

Variedade:
- nenhum sabor repetido em 6 posts seguidos;
- nunca o mesmo layout (A a G) em dois posts seguidos;
- mais ou menos metade em carrossel, e nunca 4 seguidos no mesmo formato;
- presença humana alternada (mão, pessoa de lado, ninguém).

Engajamento:
- em cerca de um terço das legendas, uma pergunta real ou um convite para marcar alguém, no tom do VOICE PROFILE;
- nunca "Responda este Story" em todos.

### 4. Produção e conferência
Para cada post, siga `BRIEF-AGENTES.md`. Pode dividir em até 3 agentes, cada um com seu design de trabalho no Canva (`DAHZ5W65N64`, `DAHZ5e6UBzU`, `DAHZ5eQOrek`, `DAHZ5Rfk8Ko`).

Regras do dono que não negociam:
- **Toda arte com cena tem a garrafa oficial, sempre em pé, nunca deitada e nunca em cena vista de cima.**
  - apoiada numa superfície real;
  - em escala certa com o copo;
  - com a luz da cena;
  - com respiro;
  - rótulo oficial restaurado pelo `luz.mjs`, com correlação ≥ 0.7, conferido letra por letra.
- **Texto:**
  - sem "!" e sem travessão;
  - sem alegação de saúde (detox, imunidade como benefício, intestino, probiótico, emagrecer);
  - nunca "sem açúcar" e sem preço;
  - "gás", nunca "bolha";
  - nunca "família" nem "nossa família";
  - nunca o tipo de chá;
  - sem superlativo;
  - nada inventado sobre a marca.
  - Imunidade é só nome de sabor, mas nunca escreva "Imunidade é nome de sabor". O dono, em 07/11: "que pessoa normal fala isso?".
  - **Nunca "polpa".** A Kombú usa a fruta: "feita com a fruta de verdade".
  - **Siga o VOICE PROFILE abaixo.** Antes de renderizar, passe todos os textos (títulos, legendas, Stories, respostas) pela skill `humanizer`. O dono considera falha grave pular essa etapa. Recusados por ele em 07/11:
    - frase-rótulo sem verbo: "Maracujá com semente e tudo.", "Goiaba, de pertinho.", "Doze sabores, cinco perfis.";
    - fragmento de efeito: "Nenhum corante.";
    - "X ou Y?" seco: "Herbal ou frutado?".
  - Frases que se completam, sem soar robótico.

### VOICE PROFILE (dono, 30/11/2026)
Pedido do dono: "um posicionamento que seja mais premium, e mais elegante, só que faça sentido". Ele chamou de "toddler" os Stories de 20/11 a 03/12, que repetiam três fórmulas. A regra antiga "prefira pergunta direta" virou fórmula e saiu.

**Tom:** calmo, seguro e adulto, como a Kombucha Artesanal Premium de Manaus. Fala de sabor, ingrediente, lugar, momento e de como servir. Trata por "você"; "a Kombú" como sujeito; "a gente" só de vez em quando.

**Faz sentido:** cada frase é verdadeira, literal e entendida na primeira leitura. Nada de metáfora vaga ("um pedaço de quem você é", "força natural") nem de detalhe sensorial que o dono não confirmou. Se não há fato, a frase fica simples.

**Como escrever:**
- frases inteiras, com verbo, de 6 a 16 palavras; no máximo um adjetivo por frase;
- afirmar mais do que perguntar: no máximo uma pergunta por dia de Stories, e só pergunta real que alguém responderia;
- "para", nunca "pra"; sem diminutivo ("azedinha", "sementinhas"), sem gíria ("desce bem", "não dá trégua"), sem "linda";
- interação com elegância: "Mande a sua combinação por mensagem.", "Conte por mensagem como você serve a sua.".

**Fórmulas banidas como abertura** (de Story, título ou legenda): "Já provou...", "Já reparou...", "Sabia que...", "[dia da semana] pede...", "Vai passar...". Nenhuma estrutura de frase se repete em dois Stories do mesmo dia nem em dias seguidos.

**Escreva assim** (aprovados pelo leitor sem contexto, 01 a 03/12/2026 e posts 30 a 33):
- "A Kombú de Hibisco & Anis Estrelado tem um sabor aromático." / "O final é levemente adocicado, e ela fica melhor bem gelada."
- "A Kombú também está na Gelateria Dolce Vita." / "Na próxima visita, peça uma Kombú para acompanhar o seu sorvete."
- "A Kombú é feita em Manaus, em pequenos lotes, desde 2017."
- "Você encontra a Kombú na Divina Terra." / "Pergunte no balcão quais sabores estão disponíveis."
- "Você prefere a sua Kombú com gelo ou sem gelo?"

**Recusados pelo leitor sem contexto em 30/11** (não repetir):
- "Dezembro começa com uma Kombú de..." (fórmula de calendário, sem sentido literal);
- "Peça uma gelada..." ("uma gelada" é cerveja);
- "Na Divina Terra, você compra a Kombú por unidade." (soa como regra de atacado);
- "Pergunte quais sabores estão gelados hoje." repetido em todo post (virou fórmula; varie ou use "disponíveis");
- opções de enquete que não respondem à pergunta;
- "Depois do treino" com cena de academia (alegação de saúde implícita).

**Amostras antigas do dono** que valem como tom (legendas antes do piloto): "Uma pausa bem gelada no calor de Manaus."; "Na próxima visita à @ladolcevitagelataria, vale deixar espaço para conhecer a Kombú também."; "Se você está procurando uma bebida diferente para acompanhar seu gelato, peça uma Kombú gelada". Delas não se copiam as alegações de saúde, os emojis nem "a única".

**Leitor sem contexto:** todo texto novo (feed e Stories) passa por um agente revisor sem contexto desta conversa antes de entrar na fila. Ele recebe as artes e esta seção e recusa o que soar infantil, vago ou fora de sentido.
  - **O título de cada slide faz sentido sozinho**, lido por quem não viu a legenda. O dono recusou em 03/11 "No almoço, a Kombú de Maracujá vai com a polpa e as sementes da fruta". Nada de negação dupla ("não leva: nenhum...").
  - O revisor lê cada título em voz alta e pergunta: um cliente entende o que isso quer dizer na primeira leitura?
- **Hashtags:** até 5, sempre com #manaus, e abertura da legenda com no máximo 125 caracteres.

Depois de renderizar, chame um agente revisor independente, sem contexto desta conversa. Passe a ele:
- os JPGs;
- as legendas;
- a lista de regras acima.

Ele devolve aprovado ou recusado por post, com o motivo. Recusado:
- refaça no máximo 2 vezes;
- se continuar recusado, o post não entra e fica registrado no diário.

### 5. Entrar na fila e publicar o pacote
Os comandos rodam em `marketing/instagram`. Wrangler com `CI=1` e `CLOUDFLARE_ACCOUNT_ID=d96b1341ef54c6d28ad6415f18220aaf`.

1. Acrescente os posts aprovados ao fim de `fila.json`, com `hero`, e as legendas em `legendas.json`.
2. `PUBLICADOS=<ids do estado> node integrar.mjs`. Ele aborta se algo faltar.
3. `node render.mjs`: só os posts não publicados, inclusive os `art`.
4. `node prepare-publish.mjs`.
5. `npx --yes wrangler@4.156.0 pages deploy .render/publish --project-name kombu-social --branch main`.
6. `cd worker && npx --yes wrangler@4.156.0 deploy`. O calendário vai embutido no Worker.
7. Confira por leitura que `https://kombu-social.pages.dev/<post>/1.jpg` responde 200 para os novos.
8. Commit só de `calendar.json`, `assets/partners/feed-*` e `claude-propostas/`, direto sobre `origin/main` por índice temporário (`GIT_INDEX_FILE` num arquivo temporário, `git read-tree origin/main`, `git update-index --cacheinfo` para cada arquivo, `git write-tree`, `git commit-tree -p origin/main`), sem trocar o branch do checkout, que pode ser de outra sessão. Depois `git push origin <commit>:refs/heads/main`, só fast-forward. No zsh, escreva `"${C}:refs/heads/main"` com chaves: `$C:r` vira modificador. Se o git do checkout der "mmap failed: Operation timed out" (iCloud tirou os objetos do disco), faça o mesmo num clone fora do iCloud: `git clone --depth 1 --filter=blob:none --no-checkout` no scratchpad, `git hash-object -w` dos arquivos do checkout, `git write-tree --missing-ok` e `GIT_NO_LAZY_FETCH=1 git push`.

**Post de collab com parceiro** (dono, 30/11/2026): no `calendar.json`, o campo `collaborators` (lista de até 3 @) faz o Worker convidar o parceiro como coautor do post de feed ou carrossel (não vale para Stories). Se a Meta recusar, o Worker publica sem collab, mantém a marcação e avisa o dono pelo ntfy. Todo post de parceiro do lote leva o @ dele em `collaborators` (no `fila.json`; o `integrar.mjs` leva ao calendário). Post urgente leva `"frente": true` no `fila.json`: o `integrar.mjs` o põe o mais cedo possível sem repetir sabor principal em 6 posts seguidos, contando os já publicados.

### 6. Stories
Pedido do dono (04/11): "não pode ficar repetindo a mesma coisa todo santo dia. Tem que dar uma variada."

Os Stories são feitos pelo motor `claude-propostas/stories/stories.mjs`. Nunca use os modelos antigos de garrafa sobre fundo liso.

**Formatos:** cena, revista, enquete, fato, parceiro, detalhe, lista, pergunta e feed. O motor garante:
- 3 Stories por dia (dono, 30/11/2026), com 3 formatos diferentes: ao menos 1 de foto e 1 de interação;
- nenhum formato no mesmo horário do dia anterior;
- um sabor por Story, nenhum repetido do dia anterior;
- cenas menos usadas;
- parceiro em dias alternados, em rodízio, incluindo os novos (@salgadosveganosmanaus, @mesa_verde_restaurante_vegano, @anntipastti). O Solar Café Regional fica fora do destaque.
- Ordem do dia: foto primeiro, parceiro no meio, interação por último.

O Worker aceita de 3 a 5 artes por dia (versão b1fda2e8, 30/11/2026). Dias até 30/11 saíram com cinco.

Mantenha sempre **5 dias de Stories prontos**. Em 06/11 uma rodada falhou e quase faltou Story. Se `stories-calendar.json` não tiver os próximos 5 dias:
1. `cd claude-propostas/stories && node stories.mjs biblioteca`. Atualiza a lista de cenas: entra toda cena nova do feed.
2. `node stories.mjs planejar <dia> <n>`. Salve cada dia em `dias/<data>.json`.
3. Escreva os textos de cada arte (`title`, `body`, e também `kicker`, `cta`, `itens`, `opcoes` quando o formato usar).
   - Escreva no VOICE PROFILE do passo 4 (os exemplos de 01 a 03/12 estão lá) e passe os textos pela skill `humanizer`. As fórmulas banidas valem aqui também.
   - Varie as chamadas de interação ("Mande a sua escolha por mensagem.", "Conte por mensagem..."). Nunca "Responda este Story".
   - Nos formatos parceiro e pergunta, siga `2026-11-03-direcao-criativa/STORIES-INTERACAO.md`, mas com a voz nova.
   - Em parceiro, nunca afirme que um sabor está disponível; endereço só se estiver no vault. Nunca escreva "vegano" (vale só como parte do nome ou do @ do parceiro).
4. `node stories.mjs render dias/<data>.json`. Olhe as 3 artes: rótulo visível, texto legível, nada cobrindo a garrafa. Título com mais de 3 linhas na enquete empurra a chamada para cima da foto: encurte.
   Depois, o leitor sem contexto (VOICE PROFILE) revisa as artes. Recusado: refaça até 2 vezes.
5. `node stories.mjs inserir dias/<data>.json`. O dia entra como `art`, com `partner`, e o Worker marca o parceiro sozinho.
6. Em `marketing/instagram`: `node render-stories.mjs --date=<data>`, `node prepare-publish.mjs` e o deploy do Pages.

**Cenas novas.** Uma vez por semana, gere 3 cenas novas em 9:16 (Canva `aspectRatio: "PORTRAIT_9_16"`), com a garrafa integrada pelo mesmo processo do feed, e registre cada uma em `stories/cenas-extra.json` (`id`, `file`, `sabor`, `x` e `y` do centro da garrafa em %). Assim os Stories não ficam presos às cenas do feed.
- O rótulo é restaurado com `stories/luz-916.mjs` (cópia do `luz.mjs` para 1080 × 1920): `node luz-916.mjs <slug> <x%> <base%> <h px> <entrada.png> <saida.png> ['{"dir":"esquerda",...,"rotulo":[0.28,0.83]}'] ['[occluders]']`. Use a faixa de rótulo [0.28, 0.83] para restaurar também a linha de baixo.
- Garrafa de 500 ml mais alta que o copo (1,2 a 1,4 vez) e rótulo legível sem zoom; o copo com a cor real da bebida (vault, `03 Produto/Sabores.md`).
- Campos opcionais que o planejador respeita: `"texto": "baixo"` (no formato cena, o texto vai embaixo) e `"evitar": ["detalhe"]` (formatos em que a cena não serve).
- Primeiras cenas (30/11/2026): `extra-uva-1`, `extra-frutas-vermelhas-1` e `extra-rosas-cardamomo-1`.
- Cenas de parceiro do feed (06, 10, 13, 30, 31, 32) só saem com o próprio parceiro. As de 17, 20, 25 e 26 ficam fora da biblioteca.

Um dia já existente só pode ser trocado se ainda não começou, com `--substituir`. Nunca altere um Story publicado.

### 7. Seguidores e diário
Rode `node ../comentarios/comentarios.mjs conta` e acrescente uma linha à tabela de `~/Documents/Kombú Vault/07 Instagram e Conteúdo/Curva de seguidores.md`: data, seguidores, novos no dia, alcance do dia anterior e visitas ao perfil em 28 dias. Só registre; não prometa número ao dono.

Escreva uma linha por rodada em `~/Documents/Kombú Vault/07 Instagram e Conteúdo/Diário do piloto automático.md`:
- data;
- seguidores;
- dias de feed na fila;
- o que entrou;
- o que foi recusado e por quê;
- falhas.

Se nada mudou, escreva só "fila ok, N dias".

## Nunca
- Ler, imprimir ou pedir o token.
- Chamar a API do Instagram à mão.
- Mexer em crons, KV ou segredos.
- Publicar à tarde ou à noite.
- Republicar ou apagar o que já saiu.
- Apagar `assets/menu-bottles/`.
