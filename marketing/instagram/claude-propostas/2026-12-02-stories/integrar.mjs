// Põe os Stories novos (saida/<data>/) no stories-calendar.json, no lugar dos dias que ainda não começaram.
// A versão com o endereço escrito (<id>.jpg) é a do publicador, que não põe sticker.
// Uso: node integrar.mjs 2026-12-03 2026-12-04 ...
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const calFile = path.join(ig, 'stories-calendar.json');
const cal = JSON.parse(await fs.readFile(calFile, 'utf8'));
const hoje = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
for (const data of process.argv.slice(2)) {
  if (data <= hoje) throw Error(`${data} já começou em Manaus; não se troca dia publicado.`);
  const textos = JSON.parse(await fs.readFile(path.join(here, 'saida', data, 'textos.json'), 'utf8'));
  const frames = [];
  for (const t of textos) {
    const nome = `${data}-${t.id}.jpg`;
    await fs.copyFile(path.join(here, 'saida', data, t.id + '.jpg'), path.join(ig, 'assets/stories-art', nome));
    frames.push({id: t.id, type: 'art', formato: t.tipo, title: [t.olho, t.titulo].filter(Boolean).join(' '), body: [t.frase, t.dado, t.fonte].filter(Boolean).join(' '), flavor: t.sabor, ...(t.partner ? {partner: t.partner} : {}), imageSource: `assets/stories-art/${nome}`, image: `stories/${data}/${t.id}.jpg`, source: 'claude-propostas/2026-12-02-stories'});
  }
  cal.days = cal.days.filter((d) => d.date !== data);
  cal.days.push({date: data, frames});
  console.log(data, frames.map((f) => f.id).join(', '));
}
cal.days.sort((a, b) => a.date.localeCompare(b.date));
await fs.writeFile(calFile, JSON.stringify(cal, null, 2) + '\n');
