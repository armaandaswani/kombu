// Acrescenta o lote 53 a 58 ao fim de render/fila.json e render/legendas.json (só ids que ainda não existem).
// Uso: IDS=53,54,... node fila-lote.mjs   (sem IDS: todos)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const render = path.join(here, '../2026-11-03-direcao-criativa/render');
const so = (process.env.IDS || '').split(',').filter(Boolean);

const LOTE = [
  { id: '53-acha-que-e-suco', hero: 'goiaba', slides: [
      { title: 'Muita gente acha que kombucha é suuuuuuuco.', bottles: [{ slug: 'goiaba' }] },
      { title: 'Kombucha não é suco nem chá gelado.' },
      { title: 'A kombucha é um refrigerante natural saudável.', body: 'Resultado da fermentação do chá com uma cultura viva de bactérias do bem. Refrescante, naturalmente gaseificada e probiótica.', bottles: [{ slug: 'goiaba' }] }],
    legenda: 'Muita gente em Manaus acha que kombucha é suco. É chá fermentado por uma cultura viva, ácido e refrescante, com o gás que se forma na própria fermentação 🌿\n\n#kombucha #manaus #kombuchaartesanal' },
  { id: '54-sempre-gelada', hero: 'uva', slides: [
      { title: 'A Kombú não tem conservante.', body: 'Kombucha é chá fermentado por uma cultura viva. Por isso a Kombú fica sempre gelada: 0 a 5 °C.', bottles: [{ slug: 'uva' }] }],
    legenda: 'A Kombú é uma kombucha probiótica e não leva conservante, corante nem aromatizante artificial. Ela vai da produção em Manaus até o seu copo entre 0 e 5 °C ❄️\n\n#kombucha #manaus #kombuchaartesanal' },
  { id: '55-quem-corre', hero: 'frutas-vermelhas', slides: [
      { title: 'Um copo de Kombú tem cerca de 30 kcal.', body: 'O mesmo copo de refrigerante de cola tem 85 kcal.', bottles: [{ slug: 'frutas-vermelhas' }] }],
    legenda: 'Depois da corrida no fim da tarde, um copo de 200 ml de Kombú tem cerca de 30 kcal, e o mesmo copo de refrigerante de cola tem 85. A Kombú também não leva conservante nem corante artificial 🏃‍♀️\n\n#kombucha #manaus #corrida' },
  { id: '56-alecrim', hero: 'pera-alecrim', slides: [
      { title: 'Alecrim do Mediterrâneo numa kombucha de Manaus.', body: 'O nome vem do latim ros marinus, orvalho do mar. Na Kombú, ele entra num chá fermentado por uma cultura viva.', bottles: [{ slug: 'pera-alecrim' }] }],
    legenda: 'O alecrim é nativo do Mediterrâneo, e o nome em latim, ros marinus, quer dizer orvalho do mar. Na Kombú, ele entra numa kombucha probiótica feita em Manaus desde 2017 🌿\n\n#kombucha #manaus #alecrim' },
  { id: '57-casa-agridoce', hero: 'maca-canela', collaborators: ['@casaagridoceam'], slides: [
      { title: 'Casa Agridoce', body: '@casaagridoceam\nR. Selma Acioly, 296\nUm café em Adrianópolis onde você prova a Kombú.', bottles: [{ slug: 'maca-canela' }] }],
    legenda: 'Na Casa Agridoce, em Adrianópolis, a pausa do café pode ser com uma kombucha probiótica e gelada ☕\n\n@casaagridoceam · R. Selma Acioly, 296, Adrianópolis\n\n#kombucha #manaus #adrianopolis' },
  { id: '58-parcerias-yoga', hero: 'lavanda-limao', slides: [
      { title: 'Você dá aula de yoga, pilates ou meditação em Manaus?', body: 'A Kombú quer conhecer o seu trabalho. Conte a sua ideia em kombukombucha.com.br/parcerias.', bottles: [{ slug: 'lavanda-limao' }] }],
    legenda: 'Professores de yoga, pilates e meditação de Manaus: a Kombú quer conhecer o seu trabalho e conversar sobre formatos de parceria. O formulário está em kombukombucha.com.br/parcerias, com link na bio 🧘\n\n#kombucha #manaus #yogamanaus #pilatesmanaus' },
];

const filaF = path.join(render, 'fila.json'), legF = path.join(render, 'legendas.json');
const fila = JSON.parse(await fs.readFile(filaF, 'utf8'));
const leg = JSON.parse(await fs.readFile(legF, 'utf8'));
const tem = new Set(fila.posts.map((p) => p.id));
const entram = [];
for (const { legenda, ...p } of LOTE) {
  if (so.length && !so.includes(p.id.split('-')[0])) continue;
  if (tem.has(p.id)) continue;
  fila.posts.push({ ...p, fonte: 'claude-propostas/2026-12-02-lote-53' });
  leg[p.id] = legenda;
  entram.push(p.id);
}
await fs.writeFile(filaF, JSON.stringify(fila, null, 1) + '\n');
await fs.writeFile(legF, JSON.stringify(leg, null, 1) + '\n');
console.log('entraram:', entram.join(', ') || 'nenhum');
