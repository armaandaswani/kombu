# Instagram da Kombú (@kombukombucha.am): publicação automática

Gêmeo do publicador da Reveja. Um post por dia, às 09:00 de Manaus (desde 01/12/2026; antes era a cada dois dias).

## Como funciona
- `calendar.json`: os posts, em ordem, com slides e legendas. As regras de conteúdo estão no topo do arquivo.
- `render.mjs`: gera as imagens 1080×1350 (JPEG) em `out/`. Antes de desenhar, revisa o calendário e
  **para** se encontrar alegação de saúde, preço, "sem açúcar", nome de sabor fora do oficial, mais de
  5 hashtags, falta de #manaus ou dois posts seguidos na mesma família de cor.
- As imagens ficam em `https://kombu-social.pages.dev/<post>/<n>.jpg` (Cloudflare Pages). A API do
  Instagram exige URL pública; não usamos o domínio .com.br para que um vencimento de domínio não
  derrube a publicação.
- Worker Cloudflare `kombu-instagram` (pasta `worker/`): sem URL pública, publica às 09:00
  de Manaus (13:00 UTC), sem tentativa de publicação à tarde ou à noite. Publica **o próximo post da fila** quando já se
  passaram ~16 h do último (`everyDays` 1 no `calendar.json`). Se começar atrasado, não dispara posts acumulados.
- Estado no KV `KOMBU_IG_STATE` (id `b59df63d5f8d4b91a087a818f4252c3e`): `published:<id>`, `last`,
  `token` (renovado a cada 30 dias, sozinho), `user`, `log`.
- Antes de publicar, o worker confere as últimas 25 publicações da conta: se a legenda já existe
  (post feito à mão), registra e não repete.

## Conectar a conta (ação do titular, uma vez)
1. A conta @kombukombucha.am precisa ser **profissional** (já é).
2. developers.facebook.com → Meus apps. Dois caminhos:
   - **Mais rápido:** abrir o app que já existe, "Reveja Publicador", e acrescentar a conta da Kombú nele.
   - **Mais separado:** Criar app → escolher o caso de uso do Instagram → nome "Kombú Publicador".
3. No app: produto **Instagram** → "API com login do Instagram".
4. Em "Gerar tokens de acesso", adicionar a conta @kombukombucha.am (entrando com o login do Instagram
   da Kombú) e gerar o token. Permissões: `instagram_business_basic` e
   `instagram_business_content_publish`. Se a Meta pedir, aceite o convite de testador em
   Instagram → Configurações → Apps e sites.
5. Copiar o token (sem colar em nenhum chat) e rodar no Terminal:
   ```
   cd "$HOME/Desktop/Kombucha/Kombu New Site/marketing/instagram" && node connect.mjs
   ```
   Colar o token quando pedir. O script confere que é a conta da Kombú, salva o token como segredo
   do worker e guarda uma cópia local em `~/Library/Application Support/Kombu/instagram.json` (600).

O app pode ficar **não publicado** (modo desenvolvimento): para postar na própria conta não precisa
de revisão da Meta. É assim que a Reveja funciona desde 23/10/2026.

## Rotina
- Ver o log: `wrangler kv key get log --namespace-id b59df63d5f8d4b91a087a818f4252c3e --remote`
- Mudou o calendário? `node render.mjs` → `node prepare-publish.mjs` → `wrangler pages deploy .render/publish --project-name kombu-social --branch main`
  → `cd worker && wrangler deploy` (o calendário vai embutido no worker).
- Acrescentar posts: adicionar ao fim de `posts` em `calendar.json` e repetir o passo acima.
  O worker avisa "calendário esgotado" no log quando a fila acaba.
- `node render.mjs --check` revisa o calendário sem abrir o Chrome. A revisão também confere a abertura da legenda e impede repetir o sabor principal numa sequência de seis posts futuros, usando `heroFlavor`.
- Posts com `publishedAt` não são renderizados novamente. Preserve seus arquivos existentes em `out/`; a preparação da publicação copia somente os JPEGs e legendas previstos no calendário, sem slides antigos ou cópias de conflito do iCloud.
- O tipo `lifestyle` usa as cenas aprovadas em `assets/lifestyle/`. As pessoas são fictícias e não devem ser apresentadas como clientes ou depoimentos reais.
- Os posts 17 e 20 convidam criadores para o programa descrito em `https://www.kombukombucha.com.br/#criadores`. O cadastro passa por aprovação antes da ativação do cupom. Percentuais não devem ser alterados sem conferir as condições atuais.
- Pausar: remover os crons em `worker/wrangler.toml` e `wrangler deploy`.
- Wrangler neste Mac: `~/.npm/_npx/*/node_modules/.bin/wrangler`, com `CI=1` e
  `CLOUDFLARE_ACCOUNT_ID=d96b1341ef54c6d28ad6415f18220aaf`.

## Postar à mão
Os arquivos de cada post estão em `out/<post>/` (`1.jpg`, `2.jpg`... e `legenda.txt`). Cole a
legenda **exatamente** como está em `legenda.txt`: é pela legenda que o worker reconhece o post e
não o repete.


## Stories diários (27/10/2026)
- Pedido do titular: cinco Stories diferentes por dia, com logo K pequena e arte própria em 1080×1920. Fotos da Dolce Vita podem receber fundo e luz por IA; a montagem não representa o interior real da parceira.
- `stories-calendar.json` guarda cinco artes por data local de Manaus. A primeira sequência, em 28/10, apresenta Dolce Vita, explica kombucha, o sabor/gás da fermentação e a produção artesanal da Kombú em Manaus desde 2017. Benefícios são apresentados pela experiência e pelos diferenciais verificáveis, sem promessas de saúde.
- `render-stories.mjs` valida e gera `out/stories/<data>/<id>.jpg`. O tipo `art` usa uma arte final aprovada; os demais montam fotos e garrafas com a logo pequena. A área segura de texto evita a interface do Instagram.
- Fluxo: `node render-stories.mjs --check`, `node render-stories.mjs`, revisão visual, `node prepare-publish.mjs`, deploy de `.render/publish` no Pages `kombu-social`. A preparação preserva os arquivos do feed e copia somente os Stories manifestados.
- O Worker publica um Story por execução às 07:00, 07:05, 07:10, 07:15 e 07:20 de Manaus. O feed publica às 09:00 de Manaus e mantém o intervalo de dois dias. Não existem chamadas manuais de publicação.
- Chaves: `story:<data>:<id>` e `stories:done:<data>`. A chave stories:slot:<data>:<horaUTC> impede mais de uma publicação bem-sucedida no mesmo horário. Uma publicação com resposta incerta fica retida para revisão, em vez de duplicar na tentativa seguinte. Stories requerem conta Business e permissão de publicação da Meta; a primeira execução real confirma a elegibilidade.
- A automação deste chat prepara/revisa a fila diariamente às 06:30 de Manaus e confere o resultado às 07:30. Em 28/10, a conferência excepcional ocorre às 10:30. Ela depende do ambiente local disponível. A publicação no horário é feita no Cloudflare, com as artes já preparadas.
- Antes de mudar um dia, confira o log e `stories:done:<data>` sem ler tokens. Nunca substitua arte já publicada. Preserve também o feed e as alterações de terceiros.
- Testes do publicador, com respostas simuladas e sem Instagram: `node --test worker/stories.test.mjs`.

- Correção do titular: não usar referências à família na comunicação. Os validadores impedem esses termos e o nome inexistente “Vitalidade”; o sabor correto é Imunidade. A fila inclui o novo carrossel 21-dolce-vita-fotos, com quatro artes finais do tipo art, preservadas em assets/partners/.

- A variedade do chá é informação confidencial e não deve aparecer em comunicação nova. Os validadores bloqueiam a divulgação nos posts futuros e Stories. Reforçar produção artesanal premium em Manaus, suavidade e sabor intenso. O post21 já publicado permanece registrado para impedir duplicidade; a segunda tela e a legenda corrigidas estão disponíveis nos downloads, sem republicação automática.

## Horário autorizado pelo titular em 28/10/2026

Cinco Stories em escadinha, um a cada cinco minutos a partir de 07:00 Manaus. O titular autorizou expressamente essa alteração dos crons de Stories. As execuções de feed não publicam Stories e os horários do feed foram preservados. Como o pedido chegou após as 07:00, somente em 28/10 haverá a sequência de 10:00 a 10:20. A regra anual do cron excepcional é neutralizada no código fora da data exata 28/10/2026. A elegibilidade Business e a permissão real da Meta continuam pendentes da primeira execução.

- O limite gratuito de cinco crons é por conta e já estava ocupado por outros publicadores. Para manter tudo gratuito sem modificar outros Workers, este publicador usa um único cron compartilhado. O código só libera Stories nas cinco janelas da manhã e o feed às 13:00 UTC (09:00 Manaus), conforme alteração autorizada em 30/10/2026. Os demais disparos não publicam nada.

## Horário do feed atualizado em 30/10/2026

A pedido do titular, o feed passa a publicar somente às 09:00 de Manaus (13:00 UTC), a cada dois dias. Foram removidas as janelas de 12:30 e 18:30. Os Stories continuam às 07:00, 07:05, 07:10, 07:15 e 07:20. O cron compartilhado dispara nas horas 11 e 13 UTC; o código bloqueia o feed fora das 13:00 UTC e os Stories fora de suas cinco janelas.

## Preparação de 30/10/2026

Os cinco Stories foram revisados antes da janela das 07:00: Casa Agridoce, Manga & Jasmim, gás da fermentação, pausa após o tênis e convite a criadores. Composições distintas e cenas aprovadas; sem alegar estoque de sabor no parceiro. Prévia em `research/2026-10-27/dolce-vita-fotos/stories-2026-10-30.jpg`. A sequência de ontem foi confirmada pelo log seguro e pela chave `stories:done:2026-10-29` (cinco publicações).

`node render-stories.mjs --date=2026-10-30` renderiza somente a data selecionada, preservando os demais dias; sem argumento, usa a data local de Manaus. Datas passadas são recusadas. Confira sempre o estado remoto do dia antes de renderizar. O manifesto mantém todos os dias e `prepare-publish.mjs` preserva os 44 JPEGs do feed.

## Incidente de Stories em 30/10/2026

Às 07:00, a Meta recusou `/media_publish` com “The requested resource does not exist”. O estado havia sido salvo como `publishing`; a proteção anterior bloqueou todas as tentativas seguintes, sem conciliar o container. A consulta local às 07:32 também falhou por autenticação do Wrangler, mas esse problema de verificação não foi a causa da falha de publicação. O acesso voltou após `wrangler whoami`, sem alterar segredos.

O Worker agora consulta `status_code` de um container pendente antes de qualquer nova publicação. `PUBLISHED` confirma o Story sem republicá-lo; `FINISHED`, após dois minutos, permite retomar o mesmo container; `ERROR` ou `EXPIRED` permite substituí-lo. Respostas inacessíveis ou incertas ficam retidas. Cada execução publica no máximo uma nova arte. Há recuperação dos pendentes a cada cinco minutos até 07:55; as cinco janelas normais continuam às 07:00–07:20. Em 30/10 somente, há recuperação a partir de 08:30, com margem até 09:55 para falhas transitórias ou propagação do cron. O feed permanece restrito às 09:00.

O log mantém o status da conciliação e os códigos numéricos seguros da Meta. `stories:health:<data>` registra erro, progresso ou conclusão, sem tokens. Na conferência, execute primeiro `wrangler whoami` para validar/renovar a sessão local, depois leia o log, `stories:health:<data>` e `stories:done:<data>`. Uma falha de autenticação da consulta não comprova uma falha no Instagram. Verificação da correção: testes simulam erro da Meta, resposta perdida, retomada do mesmo container, container já publicado, terminal e sequência de recuperação.

Conferência segura: `node check-stories.mjs 2026-10-30`. O script usa Wrangler 4.156.0 e retorna somente conclusão, saúde, estados das cinco artes e log de Stories da data. Não lê tokens e não chama a API do Instagram. O Wrangler 4.151.3 apresentou respostas 401 intermitentes nas consultas KV; uma leitura com 4.156.0 foi bem-sucedida, sem reconectar a conta. A conferência excepcional das 09:00 foi criada no mesmo chat para acompanhar a recuperação até confirmar ou relatar bloqueio.

## Sem contador nas artes de Stories

Correção do titular em 30/10/2026: retirar toda numeração visível de lote, como “2 de 5”. O gerador não inclui mais contador. As próximas 20 artes de 31/10–03/11 e os dois Stories de 30/10 ainda não iniciados foram renderizados novamente. Os três de 30/10 já publicados permanecem preservados; apagar e republicar exige aprovação do titular. `--only=id1,id2` seleciona artes específicas; `--preview` gera cópias privadas em `.render/stories-preview/`, sem alterar os arquivos publicados ou o manifesto.

### Substituição autorizada em 30/10

O titular aprovou expressamente apagar e republicar os três Stories de hoje com contador. Foram excluídos pela interface autenticada do Instagram: Uva (4019354028647237021), Manga & Jasmim (4019351552925856963) e Casa Agridoce (4019300721979991338), com retorno da interface confirmado após cada exclusão. Os dois Stories sem contador e os Stories manuais anteriores foram preservados. As substituições têm IDs novos com sufixo `-sem-contador` e imagens novas; o histórico dos IDs antigos fica no KV. A marca de conclusão agora inclui os cinco `frameIds`, e uma marca de uma versão anterior só é aceita se os cinco estados do manifesto atual estiverem publicados. A verificação de leitura também confere os cinco estados atuais. Assim, o Worker publica somente as três substituições, a cinco minutos de intervalo, e preserva as duas artes já publicadas.

Substituição conferida no próprio Instagram: Casa Agridoce republicado às 09:01 (Story 4019361578923805977), Manga & Jasmim às 09:06 (4019364104036159598) e Uva às 09:11 (4019366615183018427), todos sem contador. Os dois Stories sem numeração foram preservados. As capturas de comprovação estão em `.render/verification/`, com cópia da última em Downloads/Kombu-Stories-sem-contador-confirmacao.jpg. A conferência excepcional foi excluída após a verificação visual. O erro 401 intermitente também ocorreu em Wrangler 4.156.0; o verificador agora limita as tentativas de renovação e cada chamada a 30 segundos, sem ler credenciais e sem confundir falha da consulta com falha de publicação.

## Reels aprovados
`reels-calendar.json` contém os filmes liberados pelo titular. Esta fila entra antes do próximo post estático, respeitando o mesmo intervalo e publicando exclusivamente às 09:00 de Manaus. A primeira peça é `22-rosas-cardamomo-filme`, prevista para 01/11/2026 às 09:00 pelo último feed confirmado em 29/10 às 18:30. Um novo post manual pode mudar essa previsão.

Execute `node prepare-reel.mjs`, depois `node prepare-publish.mjs`. O primeiro prepara e valida H.264 1080×1920, AAC 48 kHz, duração e limite de 25 MiB por arquivo do Pages, com checksum da versão liberada. Nunca usar a prévia Rayssa na fila comercial. O segundo preserva os assets estáticos e acrescenta MP4, capa JPEG e legenda.

O Worker prepara o container às 08:50/08:55; somente o evento de 09:00 pode chamar a publicação. O estado seguro fica em `reel:<id>`, além de `published:<id>` e `last`. Container em processamento não é publicado prematuramente; resposta incerta não abre um novo container nem repete a publicação. Erros terminais exigem revisão. Nenhum endpoint público ou chamada manual de publicação foi adicionado.

Para conferir depois da janela, consulte somente `log`, `reel:22-rosas-cardamomo-filme`, `published:22-rosas-cardamomo-filme` e `last` com Wrangler 4.156.0. Não leia `token`. A primeira publicação de Reel foi confirmada pela Meta em 01/11/2026: `22-rosas-cardamomo-filme`, media `18133700947799339`, publicado às 09:00:56 e confirmado no log às 09:01:21 de Manaus. As chaves `published:<id>`, `reel:<id>` e `last` concordam. A preparação de container segue o fluxo documentado pela Meta: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api

As futuras artes usam as logos originais V4/V.3, sem recriar o K em uma fonte. Para uma revisão privada da peça de afiliados já publicada: `node render-stories.mjs --date=2026-10-30 --preview --draft=drafts/afiliados-2026-10-30.json`. Rascunhos são permitidos apenas em modo de prévia e não alteram a imagem publicada.

### Bloqueio de tarde/noite
Por orientação expressa do titular, feed, Reels e Stories nunca são publicados à tarde ou à noite, nem para compensar falhas. Os horários permanecem 09:00 no feed e 07:00–07:20 nos Stories, em Manaus. Além dos horários de cron, o Worker verifica a hora real da execução e bloqueia qualquer publicação fora da manhã (07:00–11:59), impedindo que uma execução atrasada publique à tarde. Não há recuperação vespertina/noturna. A correção de afiliados foi autorizada somente para futuras peças, preservando o Story de 30/10 já publicado. **Exceção única (dono, 12/12/2026: "All the videos should be scheduled, once a week. It's ok to post a static image and a video on the same day, one at morning other in afternoon maybe"):** um Reel com `slot` no `reels-calendar.json` sai no próprio dia às 12:00 de Manaus. O contêiner é criado de 11:30 a 11:55, a publicação acontece de 12:00 a 12:55 e o relógio real é conferido. Esse Reel não entra na fila das 09:00 e não mexe no `last`. Um slot perdido não sai atrasado: o dono é avisado. Stories, estáticos e recuperações continuam só de manhã (`worker/reel-slots.mjs`, cron 15 e 16 UTC).

## Preparação de 03/11/2026
Às 06:30, a leitura segura confirmou os cinco Stories de 02/11, concluídos às 07:21, com chave done, saúde completa, cinco estados publicados e log concordantes. Em 03/11, done/health estavam ausentes e os cinco IDs ainda não iniciados antes de qualquer alteração.

Foram revisados os cinco Stories de hoje: convite à Casa Agridoce sem estoque específico; Hibisco & Anis Estrelado; Lavanda & Limão; explicação de fermentação em cena lifestyle aprovada; programa de afiliados dirigido explicitamente a influenciadores, com destino Parcerias e avaliação prévia. Cinco composições distintas, arquivos oficiais de garrafa, assinatura atual, sem contadores ou formulação confidencial. O renderizador agora seleciona as assinaturas atuais de assets/brand/ nas novas renderizações, sem modificar imagens antigas.

Prévia local: research/2026-10-27/dolce-vita-fotos/stories-2026-11-03.jpg. render-stories.mjs e prepare-publish.mjs executados; 44 imagens do feed, 35 Stories e o Reel aprovado preservados no pacote. Pages implantado em c7907d12.kombu-social.pages.dev, com manifesto e cinco JPEGs da data conferidos contra arquivos locais por hash. 17 testes do Worker passaram. Nada publicado manualmente; a publicação continua exclusivamente pelo Worker às 07:00–07:20, e a confirmação final será feita após a janela.

## Piloto automático do Claude (03/11/2026)

Decisão do dono, 03/11/2026: os posts não passam mais por aprovação um a um. A tarefa agendada do Claude, `kombu-instagram-piloto`, roda todo dia às 20:00 de Manaus e segue `claude-propostas/AUTOPILOTO.md`.

Ela faz três coisas:
- Lê o estado da fila só por leitura (`estado.mjs`, nomes de chaves `published:*` e `last`, sem token).
- Quando faltam menos de 16 dias de feed (16 posts, com um post por dia), cria um lote no visual aprovado em 01/12 ("recorte claro + mapa"; modelo `claude-propostas/2026-12-02-lote/gerar-lote.mjs`) e o põe no fim de `calendar.json` como `art`. O `2026-12-01-fila-nova/gerar.mjs`, de fundo escuro, está proibido. Depois faz o deploy do Pages e do Worker.
- Acrescenta dias novos de Stories que ainda não existem. Nunca altera um dia que já existe.

A fila 05 a 26 no padrão novo (cena gerada, garrafa oficial em pé com luz integrada) substitui os 05 a 20 antigos, com os mesmos IDs.

O Codex continua dono do Worker, dos crons, do KV, dos segredos e da rotina das 06:30. Se a rotina das 06:30 encontrar o dia já preparado pelo Claude, ela só revisa.

## Stories variados e parceiro marcado (04/11/2026)

O dono pediu, em 04/11: "Tem que ter uma variação, tem que mesclar as artes". A partir de 05/11, os Stories vêm do motor do Claude, `claude-propostas/stories/stories.mjs`, com nove formatos:
- cena;
- revista;
- enquete;
- fato;
- parceiro;
- detalhe;
- lista;
- pergunta;
- feed.

O motor monta cada dia com cinco formatos diferentes e cinco sabores, sem repetir o dia anterior, usando as cenas reais do feed com a garrafa integrada. As artes entram no calendário como `type: art`, com `formato`, `cena` e `partner`.

A rotina das 06:30 deve só **revisar** esses dias. Não deve trocá-los pelos modelos antigos de garrafa sobre fundo liso.

O Worker agora marca no Story o @ do parceiro (`partner`, ou um @ escrito na arte), com `user_tags`, aceito pela Meta em Stories desde 07/2025. Se a Meta recusar o @, o Story sai sem marcação e o log registra "marcação recusada" (`worker/stories-tags.test.mjs`).

## Três Stories por dia e post de collab (30/11/2026)

Pedido do dono em 30/11/2026: três Stories por dia, às 07:00, 07:05 e 07:10. Os dias até 30/11 ficam com cinco.

- O Worker (versão b1fda2e8) aceita dias com 3 a 5 artes. As chaves `stories:done` e `stories:health` gravam `count` com o tamanho real do dia (3 a partir de 01/12). Testes: `worker/stories.test.mjs`.
- A rotina das 06:30 e as conferências das 07:30 e 09:30 devem esperar **3** Stories a partir de 01/12. Um dia com 3 está completo, não incompleto.
- Os textos seguem a voz premium do `claude-propostas/AUTOPILOTO.md` (seção VOICE PROFILE).
- **Post de collab:** um post de feed ou carrossel com `collaborators` (lista de até 3 @) no `calendar.json` vai com convite de coautoria para o parceiro. Se a Meta recusar o campo, o Worker publica sem ele, mantém a marcação e avisa o dono pelo ntfy (log "collab recusado").

## Conferência de 01/12/2026 (aviso do Claude ao Codex)

- Os 3 Stories de 01/12 saíram às 07:01, 07:06 e 07:11. `stories:done` e `stories:health` estão com `count` 3 e status `complete`. O dia está completo.
- `check-stories.mjs`: corrigido pelo Claude em 01/12, a pedido do dono. Agora `complete` compara `done.count` com o número de artes do dia (3 a 5) e o JSON traz `expected`.
- `content-lint.mjs` (cópia local, ainda fora do main) sugere a abertura "Já provou a Kombú de Imunidade?". "Já provou", "Já reparou", "Sabia que", "[dia] pede" e "Vai passar" são aberturas banidas pelo dono (VOICE PROFILE do `claude-propostas/AUTOPILOTO.md`). Arquivo do Codex: o Claude não editou.
- O prompt da automação "Stories diários da Kombú" foi atualizado pelo Claude em 01/12, por ordem do dono: são três Stories (07:00, 07:05 e 07:10), e um dia com 3 está completo. Não avise mais essa divergência. Há backup do prompt antigo em `~/Desktop/Xtras/claude/backups/codex-automation-stories-kombu-2026-12-01.toml`.

## Fila e Stories refeitos (01/12/2026, Claude, a pedido do dono)

- O dono mandou refazer todo o conteúdo da fila. Agora toda peça explica o que é kombucha, mostra com número o ganho para quem treina, cria desejo ou diz onde provar. As regras estão na seção SISTEMA EDITORIAL, no topo de `claude-propostas/AUTOPILOTO.md`.
- O feed tem 13 posts, de 03/12 a 27/12: 42, 43, 44, 46, 47 e 48 são novos; as capas 36 a 41 e o carrossel 33 ficaram, com legendas novas. Os Stories de 02 a 06/12 também são novos. A rotina das 06:30 só revisa: não troque pelos modelos antigos nem avise divergência por causa disso.
- Comparação de calorias é permitida e tem fonte: Kombú com cerca de 30 kcal por copo de 200 ml (tabelas da Kombú, 8 sabores medidos), refrigerante de cola com 85 kcal (tabela da Coca-Cola Brasil) e suco de laranja com cerca de 70 kcal (Tabela TACO).
- Cena de esporte é permitida, sem promessa de desempenho ou de saúde.

## Stories com sticker de link pelo Business Suite (02/12/2026, Claude, a pedido do dono)

O dono quer sticker de link nos Stories da Kombú, como já é feito na Orbital. A API da Meta não publica sticker; o Business Suite agenda com sticker de link. Por isso:
- `worker/stories.mjs`: um dia do `stories-calendar.json` com `"via": "business-suite"` é pulado pelo Worker (nenhuma chamada à API) e grava `stories:health:<data>` = `{status: "business-suite"}`. Teste novo em `worker/stories.test.mjs` (36 de 36 passando). Worker publicado (versão e7297896).
- `check-stories.mjs`: mostra `via` e considera completo o dia `business-suite` quando a saúde registra esse caminho; a conferência visual é em Business Suite, Conteúdo, Stories, Programado.
- O Claude só marca `via` num dia depois de agendá-lo e conferi-lo no Business Suite. Sem a marca, o dia segue pela API como sempre (03 a 07/12 seguem pela API, com o endereço do site escrito na arte).
- Os Stories passaram a sair do gerador `claude-propostas/2026-12-02-stories/gerar-stories.mjs` (o `stories.mjs` antigo está proibido pelo dono); cada fechamento tem a versão `-link.jpg` com a faixa livre para o sticker.

## Probiótico liberado e legendas novas (01/12/2026, noite, Claude, a pedido do dono)

- Decisão do dono: "Vamos de A, mas também falar sobre ser um probiótico, falar da kombucha (de modo geral) promove bem estar e etc". Nos posts orgânicos pode "probiótico" e a kombucha em geral como parte de uma rotina de bem-estar. Continua fora: detox, intestino, microbiota, digestão, imunidade como benefício, energia, rótulo e anúncio pago. Regra completa no SISTEMA EDITORIAL de `claude-propostas/AUTOPILOTO.md`.
- `content-lint.mjs` (cópia local do Codex, ainda fora do main): o Claude trocou só a linha de probiótico/intestino. Agora barra `intestin*`, `microbiot*` e `digest*`, e deixa passar "probiótico". O teste novo está em `content-lint.test.mjs`. Um teste antigo já falhava antes da troca: `shouldLintStoryDay('2026-11-04')` espera `true`, mas `LEGACY_STORIES_THROUGH` está em `2026-11-07`. Decida qual dos dois vale.
- As 13 legendas da fila (posts 42, 36, 43, 37, 44, 38, 33, 39, 46, 40, 47, 41 e 48) foram reescritas no estilo pedido pelo dono: uma ideia, frases que se ligam, emoji no fim. A rotina das 06:30 não deve voltar às legendas antigas nem avisar divergência por causa disso.

## Fila, Stories e regras atualizados (01/12/2026, noite, Claude, a pedido do dono)

- **Um post por dia** no feed (`everyDays` 1 no `calendar.json`). Fila de 02 a 14/12: 42, 36, 43, 37, 44, 38, 33, 39, 50, 40, 51, 41, 52. Os posts 46, 47 e 48 saíram (o dono recusou: marca parecendo pequena e degustação grátis que ele nunca ofereceu). O 49 não entrou (rótulo gerado errado na foto do tênis).
- **Visual aprovado do feed:** "recorte claro + mapa" (`claude-propostas/2026-12-01-rota/` e `2026-12-02-lote/gerar-lote.mjs`). O `2026-12-01-fila-nova/gerar.mjs`, de fundo escuro, está proibido.
- **Capas de cardápio 36 a 41:** regeradas com `POST=1` (sem "Pergunte quais sabores estão disponíveis no dia", frase recusada pelo dono). A da Anntipastti mostra só a Manga & Jasmim: ela não trabalha com outros sabores.
- **Stories:** 04/12 sem a frase "só está onde há geladeira para ela"; 06/12 com a Salgados Veganos no lugar da Anntipastti, porque a cena 32 tinha a garrafa de Lavanda & Limão. O `stories.mjs` agora tira da biblioteca toda cena da Anntipastti que não seja de Manga & Jasmim. A rotina das 06:30 não deve voltar a esses textos nem avisar divergência por causa disso.
- **Regras gravadas no `calendar.json`:** probiótico e bem-estar da kombucha em geral liberados no orgânico; nunca "pergunte quais sabores..."; nunca "a fermentação consome a maior parte do açúcar"; nunca fazer a marca parecer pequena; nada oferecido de graça.

## Ordem da fila fixa e fim da fila espaçado (05/12/2026, Claude)

- `claude-propostas/2026-11-03-direcao-criativa/render/integrar.mjs`: os posts que já estão no `calendar.json` e não saíram mantêm a ordem. Só os posts novos passam pela regra de sabor, formato e cor: os com `frente: true` entram o mais cedo possível, os outros vão para o fim. Antes, cada rodada reembaralhava todos os pendentes. Na próxima, o 44, o 38, o 33 e o 39 iriam para o fim, e o 59 só ficaria na frente por acaso. O motor foi testado numa cópia em três casos: hoje, depois do 59 e com um lote fictício.
- Fim da fila, de 15 a 21/12: 52, 54, 56, 58, 55, 53, 57 (antes 52, 53, 55, 54, 56, 58, 57). O 53 abria a legenda quase igual à do 39, e o 54 e o 55 repetiam "sem conservante nem corante" em dias seguidos. Worker aec65b46.
- A rotina das 06:30 não deve voltar à ordem antiga nem avisar divergência por causa disso.

