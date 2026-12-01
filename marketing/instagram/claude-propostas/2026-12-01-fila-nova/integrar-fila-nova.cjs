// Troca a fila do feed pela fila nova de 01/12/2026 (dono: "revise, altere e modifique todos os posts que estão na fila").
// - tira do calendário e do fila.json os posts antigos que não passam no SISTEMA EDITORIAL;
// - põe os posts 42 a 49 (arte de gerar.mjs) no fila.json e as legendas no legendas.json;
// - reescreve as legendas das capas de cardápio (36 a 41), que ficam pelo collab com o parceiro.
// Depois rode o integrar.mjs com PUBLICADOS, que ordena e grava o calendar.json.
const fs = require('fs');
const path = require('path');
const ig = '/Users/armaandaswani/Desktop/Kombucha/Kombu New Site/marketing/instagram';
const rd = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render');
const here = path.join(ig, 'claude-propostas/2026-12-01-fila-nova');
const H = '\n\n#kombucha #manaus #kombuchaartesanal';

const SAEM = ['27-manga-jasmim-manauara', '28-uva-bem-gelada', '35-sabores', '23-cardapio', '17-criadores', '19-como-servir', '24-profissionais', '18-feita-em-manaus'];
const ORDEM = ['42-o-que-tem-dentro', '43-30-78-ou-85', '44-sabores-exoticos', '36-cardapio-divina-terra', '33-onde-encontrar', '37-cardapio-dolce-vita', '46-por-que-poucos-lugares', '38-cardapio-garden', '47-poucos-por-bairro', '39-cardapio-salgados', '48-fim-da-aula', '40-cardapio-mesa-verde', '41-cardapio-anntipastti'];
const CAPAS = {
  '36-cardapio-divina-terra': 'A Kombú está na Divina Terra, mercado de produtos naturais na Av. Djalma Batista, 935, São Geraldo.\n\nKombucha é chá fermentado por uma cultura viva, com gás que nasce na própria fermentação. Um copo de 200 ml de Kombú tem cerca de 30 kcal.\n\n@divinaterramanaus' + H + ' #saogeraldo',
  '37-cardapio-dolce-vita': 'A Kombú está na Gelateria Dolce Vita, na Alameda Luís Mendes, 16, Nossa Senhora das Graças.\n\nPor ser levemente ácida, a kombucha vai bem com o doce do gelato.\n\n@ladolcevitagelataria' + H,
  '38-cardapio-garden': 'A Kombú está na Cafeteria Garden, na Rua Kagoshima, 125, Parque 10.\n\nUm copo de 200 ml de Kombú tem cerca de 30 kcal. O mesmo copo de refrigerante de cola tem 85.\n\n@cafeteriagarden_' + H + ' #parque10',
  '39-cardapio-salgados': 'A Kombú está na Salgados Veganos Manaus, na R. Pedro Álvares Cabral, 5, Dom Pedro. Segunda a quarta, das 9h às 16h30. Quinta a sábado, das 9h às 21h30.\n\nA Kombú não leva conservantes, corantes artificiais nem aromatizantes artificiais. Por isso ela fica sempre gelada, entre 0 e 5 °C.\n\n@salgadosveganosmanaus' + H + ' #dompedro',
  '40-cardapio-mesa-verde': 'A Kombú está no Restaurante Mesa Verde, na Av. Mário Ypiranga, 54, Adrianópolis. Domingo a sexta, das 11h às 14h30.\n\nKombucha é chá fermentado, ácido e refrescante, com gás que nasce na fermentação.\n\n@mesa_verde_restaurante_vegano' + H + ' #adrianopolis',
  '41-cardapio-anntipastti': 'A Kombú está na Anntipastti, na Av. Coronel Teixeira, 4981, Quiosque A, Ponta Negra. Segunda a quarta, das 10h30 às 23h. Quinta a sábado, das 10h30 à meia-noite.\n\nA Kombú é feita em Manaus desde 2017, em pequenos lotes, com frutas daqui e especiarias como cardamomo e anis-estrelado.\n\n@anntipastti' + H + ' #pontanegra',
};

const { posts: novos } = JSON.parse(fs.readFileSync(path.join(here, 'posts.json'), 'utf8'));
const texto = (s) => {
  if (s.tipo === 'ingrediente') return { title: [s.origem, s.nome].join('\n'), body: [s.text, s.na].join('\n') };
  if (s.tipo === 'numero') return { title: [s.kicker, s.title].filter(Boolean).join('\n'), body: [...s.itens.map((i) => i.valor + ' ' + i.rotulo.replace(/\n/g, ' ')), s.text, s.nota].filter(Boolean).join('\n') };
  if (s.tipo === 'lista') return { title: [s.kicker, s.title].filter(Boolean).join('\n'), body: [...s.itens, s.text].filter(Boolean).join('\n') };
  if (s.tipo === 'tempo') return { title: s.kicker, body: s.itens.map((i) => i.ano + ' ' + i.texto).join('\n') };
  return { title: [s.kicker, s.title].filter(Boolean).join('\n'), body: [s.sub, s.text, s.cta].filter(Boolean).join('\n') || undefined };
};

// calendar.json: tira os que saem (só se não publicados; quem roda confere com estado.mjs antes).
const calFile = path.join(ig, 'calendar.json');
const cal = JSON.parse(fs.readFileSync(calFile, 'utf8'));
fs.writeFileSync(path.join(here, 'calendar-antes-fila-nova-sync.json'), JSON.stringify(cal, null, 2) + '\n');
cal.posts = cal.posts.filter((p) => p.publishedAt || !SAEM.includes(p.id));
fs.writeFileSync(calFile, JSON.stringify(cal, null, 2) + '\n');

// fila.json: tira os que saem, põe os novos, ordena os não publicados na ordem desejada.
const filaFile = path.join(rd, 'fila.json');
const fila = JSON.parse(fs.readFileSync(filaFile, 'utf8'));
fs.writeFileSync(path.join(here, 'fila-antes-fila-nova-sync.json'), JSON.stringify(fila, null, 1) + '\n');
fila.posts = fila.posts.filter((p) => !SAEM.includes(p.id) && !novos.some((n) => n.id === p.id));
for (const n of novos) {
  fila.posts.push({ id: n.id, hero: n.hero, family: n.family, fonte: 'claude-propostas/2026-12-01-fila-nova', slides: n.slides.map((s) => ({ layout: 'arte-pronta', ...texto(s), ...(s.garrafa || s.garrafas || n.garrafa ? { bottles: [{ slug: s.garrafa || (s.garrafas || [])[0] || n.garrafa }] } : {}) })) });
}
const pos = (id) => { const i = ORDEM.indexOf(id); return i < 0 ? -1 : i; };
const fora = fila.posts.filter((p) => pos(p.id) < 0);
const dentro = fila.posts.filter((p) => pos(p.id) >= 0).sort((a, b) => pos(a.id) - pos(b.id));
for (const p of dentro) delete p.frente;
fila.posts = [...fora, ...dentro];
fs.writeFileSync(filaFile, JSON.stringify(fila, null, 1) + '\n');

// legendas.json
const legFile = path.join(rd, 'legendas.json');
const leg = JSON.parse(fs.readFileSync(legFile, 'utf8'));
for (const id of SAEM) delete leg[id];
for (const n of novos) leg[n.id] = n.caption;
// As legendas das capas (CAPAS) já foram aplicadas na 1ª rodada e depois revisadas no legendas.json; não reaplicar.
fs.writeFileSync(legFile, JSON.stringify(leg, null, 1) + '\n');
console.log('fila:', fila.posts.length, 'posts; ordem desejada:', ORDEM.join(' '));
