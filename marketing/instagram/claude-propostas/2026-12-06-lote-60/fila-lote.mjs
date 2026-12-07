// Acrescenta o lote 60 a 63 ao fim de render/fila.json e render/legendas.json (só ids que ainda não existem).
// Uso: IDS=60,61 node fila-lote.mjs   (sem IDS: todos)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const render = path.join(here, '../2026-11-03-direcao-criativa/render');
const so = (process.env.IDS || '').split(',').filter(Boolean);

const LOTE = [
  { id: '60-dois-rotulos', hero: 'maracuja', slides: [
      { title: 'Quem treina também lê o rótulo da bebida.', body: 'Refrigerante de cola zero: corante caramelo IV, ácido fosfórico, ciclamato, acessulfame de potássio, aspartame, benzoato de sódio. Kombú: chá fermentado por uma cultura viva, fruta de verdade, sem conservantes, sem aditivos, bebida probiótica.', bottles: [{ slug: 'maracuja' }] }],
    legenda: 'O rótulo de um refrigerante de cola zero lista corante, acidulante, três adoçantes e conservante.\n\nA Kombú é chá fermentado por uma cultura viva, com fruta de verdade e sem conservantes nem aditivos 🏃‍♀️\n\n#kombucha #manaus #kombuchaartesanal #treino' },
  { id: '61-nome-da-bebida', hero: 'rosas-cardamomo', slides: [
      { title: 'Kombucha é o nome da bebida. Kombú é a nossa.', body: 'É um chá fermentado por uma cultura viva, ácido, refrescante e com gás natural da fermentação. A Kombú é feita em Manaus desde 2017, em pequenos lotes.', bottles: [{ slug: 'rosas-cardamomo' }] }],
    legenda: 'Kombucha é o nome de uma bebida: chá fermentado por uma cultura viva, ácido, refrescante e com gás natural.\n\nA Kombú é a kombucha que fazemos em Manaus desde 2017, em pequenos lotes 🌿\n\n#kombucha #manaus #kombuchaartesanal' },
  { id: '62-divina-terra', hero: 'flor-fada-blueberry', collaborators: ['@divinaterramanaus'], slides: [
      { title: 'Divina Terra', body: '@divinaterramanaus\nAv. Djalma Batista, 935\nA Kombú, chá fermentado por uma cultura viva, está no São Geraldo.', bottles: [{ slug: 'flor-fada-blueberry' }] }],
    legenda: 'A Kombú está na Divina Terra, na Av. Djalma Batista, 935, no São Geraldo.\n\nÉ uma kombucha probiótica feita em Manaus desde 2017 🌿\n\n@divinaterramanaus\n\n#kombucha #manaus #saogeraldo' },
  { id: '63-revenda', hero: 'hibisco-anis', slides: [
      { title: 'A Kombú está na Gelateria Dolce Vita.', body: 'Ela também está na Divina Terra, na Casa Agridoce e na Cafeteria Garden.' },
      { title: 'Você quer vender a Kombú no seu café, empório ou studio?', body: 'Os parceiros recebem o cardápio de mesa com o próprio logo e treinamento da equipe. Conheça a revenda em kombukombucha.com.br/revenda.', bottles: [{ slug: 'hibisco-anis' }] }],
    legenda: 'A Kombú, feita em Manaus desde 2017, está na Gelateria Dolce Vita, na Divina Terra, na Casa Agridoce e na Cafeteria Garden.\n\nO seu café, empório ou studio pode ser o próximo, pela revenda em kombukombucha.com.br/revenda 🤝\n\n#kombucha #manaus #revenda' },
];

const filaF = path.join(render, 'fila.json'), legF = path.join(render, 'legendas.json');
const fila = JSON.parse(await fs.readFile(filaF, 'utf8'));
const leg = JSON.parse(await fs.readFile(legF, 'utf8'));
const tem = new Set(fila.posts.map((p) => p.id));
const entram = [];
for (const { legenda, ...p } of LOTE) {
  if (so.length && !so.includes(p.id.split('-')[0])) continue;
  if (tem.has(p.id)) continue;
  fila.posts.push({ ...p, fonte: 'claude-propostas/2026-12-06-lote-60' });
  leg[p.id] = legenda;
  entram.push(p.id);
}
await fs.writeFile(filaF, JSON.stringify(fila, null, 1) + '\n');
await fs.writeFile(legF, JSON.stringify(leg, null, 1) + '\n');
console.log('entraram:', entram.join(', ') || 'nenhum');
