// Leva a fila pronta para o calendário do publicador.
//
//   node integrar.mjs            confere e grava calendar.json
//   node integrar.mjs --seco     só confere, não grava nada
//
// Para cada post de fila.json (na ordem), copia saida/<post>/<n>.jpg para assets/partners/feed-<post>-<n>.jpg
// e escreve a entrada `art` no calendar.json, com a legenda de legendas.json. Posts já publicados
// (publishedAt local ou published:<id> no KV, conferido antes por quem roda) ficam como estão.
// Depois roda `node render.mjs --check`; se a revisão falhar, o calendar.json anterior volta.
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {lintWords} from '../../../content-lint.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../../..');
const seco = process.argv.includes('--seco');
const publicados = new Set((process.env.PUBLICADOS || '').split(',').filter(Boolean));

const { posts: fila } = JSON.parse(await fs.readFile(path.join(here, 'fila.json'), 'utf8'));
const legendas = JSON.parse(await fs.readFile(path.join(here, 'legendas.json'), 'utf8'));
const calFile = path.join(ig, 'calendar.json');
const original = await fs.readFile(calFile, 'utf8');
const cal = JSON.parse(original);

// Nome do sabor no calendário (heroFlavor) a partir do arquivo da garrafa.
const sabor = { 'jasmim-manga': 'manga-jasmim', 'flor-fada-azul-blueberry': 'flor-fada-blueberry', 'hibisco-anis-estrelado': 'hibisco-anis' };
// Cor dominante da arte, que segue o sabor principal (o rodízio de sabor já evita vizinhos iguais).
const familia = {
  'frutas-vermelhas': 'vermelho', 'hibisco-anis': 'magenta', 'goiaba': 'rosa', 'maca-canela': 'terracota',
  'manga-jasmim': 'amarelo', 'maracuja': 'laranja', 'imunidade': 'dourado',
  'flor-fada-blueberry': 'azul', 'uva': 'roxo', 'lavanda-limao': 'lilas',
  'pera-alecrim': 'verde', 'rosas-cardamomo': 'rosa-claro',
};

const jaFoi = p => p.publishedAt || publicados.has(p.id);
const noCal = Object.fromEntries(cal.posts.map(p => [p.id, p]));
const problemas = [];
const novos = [];
for (const item of fila) {
  // Post da fila que já saiu fica como está no calendário (nunca republicar nem trocar).
  if (noCal[item.id] && jaFoi(noCal[item.id])) continue;
  const pos = await fs.readFile(path.join(here, 'pos', item.id + '.json'), 'utf8').then(JSON.parse).catch(() => null);
  const slides = pos?.slides || item.slides;
  const garrafa = slides.flatMap(s => s.bottles || [])[0];
  if (!garrafa) problemas.push(`${item.id}: nenhuma garrafa na arte`);
  const hero = item.hero || (garrafa && (sabor[garrafa.slug] || garrafa.slug));
  if (slides.some(s => (s.bottles || []).some(b => b.rotate))) problemas.push(`${item.id}: garrafa deitada (o dono proibiu)`);
  if (!legendas[item.id]) problemas.push(`${item.id}: sem legenda`);
  const arte = [];
  for (let n = 1; n <= slides.length; n++) {
    const jpg = path.join(here, '../saida', item.id, n + '.jpg');
    try { await fs.access(jpg); } catch { problemas.push(`${item.id}: falta saida/${item.id}/${n}.jpg`); }
    const s = slides[n - 1];
    // Lâmina animada (09/12/2026): saida/<post>/<n>.mp4 ao lado do <n>.jpg, que vira a miniatura.
    if (s.video) {
      if (slides.length < 2) problemas.push(`${item.id}: vídeo só entra em carrossel; post de um vídeo é Reel`);
      try { await fs.access(path.join(here, '../saida', item.id, n + '.mp4')); } catch { problemas.push(`${item.id}: falta saida/${item.id}/${n}.mp4`); }
    }
    arte.push({
      type: 'art', image: `feed-${item.id}-${n}.jpg`,
      // Só para a revisão de texto do render.mjs e para variar o fundo entre slides.
      bg: (s.scene || s.color || 'arte').replace(/\.png$/, '') + `-${n}`,
      title: [s.small, s.title].filter(Boolean).join('\n').replace(/\*/g, '') || undefined,
      body: [s.body, s.text && typeof s.text === 'string' && s.text.length > 12 ? s.text : null].filter(Boolean).join('\n') || undefined,
      // O Worker (carousel-video.mjs) e o prepare-publish.mjs leem este campo; sem ele a capa sai parada.
      ...(s.video ? { video: true } : {}),
    });
  }
  // Regras de palavras, inclusive as que só valem para conteúdo novo (FORBIDDEN_NEW).
  const texto = [legendas[item.id], ...arte.flatMap(a => [a.title, a.body])].filter(Boolean).join('\n');
  for (const i of lintWords(texto)) problemas.push(`${item.id}: ${i.why} (“${i.match}”)`);
  // collaborators (dono, 30/11/2026): até 3 @ de parceiro, convidados pelo Worker como coautores do post.
  if ((item.collaborators || []).length > 3) problemas.push(`${item.id}: collaborators aceita no máximo 3 @`);
  novos.push({ id: item.id, family: item.family || familia[hero] || 'creme', format: slides.length > 1 ? 'carrossel' : 'imagem', heroFlavor: hero, slides: arte, caption: legendas[item.id], ...(item.collaborators?.length ? { collaborators: item.collaborators } : {}), source: 'claude-propostas/2026-11-03-direcao-criativa', ...(item.frente ? { frente: true } : {}) });
}

const filaIds = new Set(fila.map(p => p.id));
// Ficam: tudo que já foi publicado e o que não é desta fila. Os 05 a 20 antigos (não publicados) saem,
// porque a fila nova os substitui com os mesmos IDs.
const ficam = cal.posts.filter(p => jaFoi(p) || !filaIds.has(p.id) && !/^(0[5-9]|1\d|20)-/.test(p.id));
if (problemas.length) { console.error('Não integrado:\n - ' + problemas.join('\n - ')); process.exit(1); }

if (seco) { console.log(`Seco: ${novos.length} posts prontos, ${ficam.length} mantidos.`); process.exit(0); }

const backup = path.join(here, `../calendar-antes-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '')}.json`);
await fs.writeFile(backup, original);
for (const p of novos) for (let n = 1; n <= p.slides.length; n++) {
  await fs.copyFile(path.join(here, '../saida', p.id, n + '.jpg'), path.join(ig, 'assets/partners', p.slides[n - 1].image));
  // O render.mjs apaga out/<post>/ a cada rodada; o vídeo mora em assets/partners e o prepare-publish.mjs o busca lá.
  if (p.slides[n - 1].video)
    await fs.copyFile(path.join(here, '../saida', p.id, n + '.mp4'), path.join(ig, 'assets/partners', p.slides[n - 1].image.replace(/\.jpg$/, '.mp4')));
}
// Ordem (05/12/2026): o que já está no calendário e ainda não saiu mantém a ordem, porque ela pode ter sido
// decidida à mão (o 59 na frente em 06/12; a cauda de 15 a 21/12 espaçando temas). Antes, cada rodada
// reembaralhava todos os pendentes. Os que vêm desta fila entram com a versão nova (arte e legenda), no mesmo lugar.
// Só os posts novos no calendário passam pelas regras: sabor principal sem repetir em 6 posts seguidos (contando
// os já publicados), nunca 4 seguidos no mesmo formato, cor (família) diferente da vizinha.
// `frente: true` na fila (ex.: posts de collab de 30/11/2026) entra o mais cedo possível entre os pendentes;
// se não cabe em lugar nenhum, o mais cedo que respeita ao menos o sabor. Os outros novos vão para o fim, a cada
// vaga o primeiro da prioridade que cabe; se nenhum cabe, o primeiro que respeita ao menos o sabor.
const publicadosCal = ficam.filter(jaFoi);
const daFila = Object.fromEntries(novos.map(p => [p.id, p]));
const sequencia = cal.posts.filter(p => !jaFoi(p) && (daFila[p.id] || ficam.includes(p))).map(p => daFila[p.id] || p);
const jaNaFila = new Set(sequencia.map(p => p.id));
const urgentes = novos.filter(p => p.frente && !jaNaFila.has(p.id));
const prioridade = novos.filter(p => !p.frente && !jaNaFila.has(p.id));
for (const p of novos) delete p.frente;
// A posição j da sequência completa (publicados + pendentes) respeita sabor e, fora do modo só-sabor, formato e cor?
const regrasEm = (s, j, soSabor) =>
  !(s[j].heroFlavor && s.slice(Math.max(0, j - 5), j).some(q => q.heroFlavor === s[j].heroFlavor)) &&
  (soSabor || !(j >= 3 && s.slice(j - 3, j).every(q => q.format === s[j].format)) && !(j > 0 && s[j - 1].family === s[j].family));
for (const p of urgentes) {
  const vaga = soSabor => {
    for (let i = 0; i <= sequencia.length; i++) {
      const s = [...publicadosCal, ...sequencia.slice(0, i), p, ...sequencia.slice(i)];
      const de = publicadosCal.length + i;
      let ok = true;
      for (let j = de; j <= Math.min(s.length - 1, de + 5) && ok; j++) ok = regrasEm(s, j, soSabor);
      if (ok) return i;
    }
    return -1;
  };
  let i = vaga(false);
  if (i < 0) i = vaga(true);
  sequencia.splice(i < 0 ? sequencia.length : i, 0, p);
}
while (prioridade.length) {
  const feitos = [...publicadosCal, ...sequencia];
  const janela = feitos.slice(-5).map(p => p.heroFlavor);
  // Também nunca 4 posts seguidos no mesmo formato (imagem ou carrossel).
  const ult3 = feitos.slice(-3).map(p => p.format);
  const formatoOk = p => !(ult3.length === 3 && ult3.every(f => f === p.format));
  const familiaOk = p => !feitos.length || p.family !== feitos.at(-1).family;
  const cabe = p => (!p.heroFlavor || !janela.includes(p.heroFlavor)) && formatoOk(p) && familiaOk(p);
  // Espalha os carrosséis (imagem, imagem, carrossel), senão as imagens se acumulam no fim.
  const ult2 = feitos.slice(-2).map(p => p.format);
  const pref = ult2.at(-1) === 'carrossel' ? 'imagem' : ult2.length === 2 && ult2.every(f => f !== 'carrossel') ? 'carrossel' : null;
  // Uma família que é metade ou mais do que falta (ex.: as capas do cardápio) precisa sair uma sim, outra não.
  const conta = {}; for (const p of prioridade) conta[p.family] = (conta[p.family] || 0) + 1;
  const apertada = Object.keys(conta).find(f => conta[f] * 2 >= prioridade.length && conta[f] > 1);
  let i = apertada ? prioridade.findIndex(p => cabe(p) && p.family === apertada) : -1;
  if (i < 0 && pref) i = prioridade.findIndex(p => cabe(p) && (p.format === 'carrossel') === (pref === 'carrossel'));
  if (i < 0) i = prioridade.findIndex(cabe);
  if (i < 0) i = Math.max(0, prioridade.findIndex(p => !p.heroFlavor || !janela.includes(p.heroFlavor)));
  sequencia.push(...prioridade.splice(i, 1));
}
cal.posts = [...publicadosCal, ...sequencia];
if (process.env.ORDEM) console.error(sequencia.map(p => p.id + ":" + (p.format === "carrossel" ? "C" : "I")).join(" "));
await fs.writeFile(calFile, JSON.stringify(cal, null, 2) + '\n');
try {
  console.log(execFileSync('node', ['render.mjs', '--check'], { cwd: ig, encoding: 'utf8' }).trim());
} catch (e) {
  await fs.writeFile(calFile, original);
  console.error(String(e.stderr || e.stdout || e.message).trim() + '\ncalendar.json restaurado.');
  process.exit(1);
}
console.log(`Integrado: ${novos.length} posts na fila. Cópia do calendário anterior: ${path.relative(ig, backup)}`);
