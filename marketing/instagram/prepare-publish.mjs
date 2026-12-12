// Prepare only the current calendar's canonical files. Ignore stale slides and iCloud conflict copies.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const calendar = JSON.parse(await fs.readFile(path.join(root, 'calendar.json'), 'utf8'));
const target = path.join(root, '.render', 'publish');
await fs.rm(target, {recursive: true, force: true});
let images = 0;
for (const post of calendar.posts) {
  if (!/^[a-z0-9-]+$/.test(post.id)) throw new Error('id inválido: ' + post.id);
  const source = path.join(root, 'out', post.id);
  const dest = path.join(target, post.id);
  await fs.mkdir(dest, {recursive: true});
  for (let i = 1; i <= post.slides.length; i++) {
    const filename = `${i}.jpg`;
    await fs.copyFile(path.join(source, filename), path.join(dest, filename));
    images++;
    // Animated slide (worker/carousel-video.mjs): <n>.mp4 goes next to its still <n>.jpg.
    // render.mjs wipes out/<post>/ every run, so an `art` slide keeps its video in assets/partners/feed-<post>-<n>.mp4
    // (integrar.mjs copies it there); out/<post>/<n>.mp4 still wins when present.
    if (post.slides[i - 1]?.video) {
      if (post.slides.length < 2) throw new Error(`${post.id}: vídeo só entra em carrossel; post de um vídeo é Reel`);
      const own = path.join(source, `${i}.mp4`);
      const art = post.slides[i - 1].type === 'art' && /^[a-z0-9-]+\.jpg$/.test(post.slides[i - 1].image || '')
        ? path.join(root, 'assets/partners', post.slides[i - 1].image.replace(/\.jpg$/, '.mp4')) : null;
      const video = await fs.access(own).then(() => own, () => art || own);
      const probe = JSON.parse(execFileSync('/opt/homebrew/bin/ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', video], {encoding: 'utf8'}));
      const v = probe.streams.find(s => s.codec_type === 'video'), a = probe.streams.find(s => s.codec_type === 'audio');
      if (v?.codec_name !== 'h264' || v.width !== 1080 || v.height !== 1350 || v.pix_fmt !== 'yuv420p' || a?.codec_name !== 'aac' || Number(probe.format.duration) < 3 || Number(probe.format.duration) > 60 || Number(probe.format.size) > 25 * 1024 * 1024)
        throw new Error(`${post.id}/${i}.mp4 fora das especificações (H.264 1080×1350 yuv420p, AAC, 3 a 60 s, até 25 MiB)`);
      await fs.copyFile(video, path.join(dest, `${i}.mp4`));
    }
  }
  await fs.copyFile(path.join(source, 'legenda.txt'), path.join(dest, 'legenda.txt'));
}
console.log(`${images} imagens de ${calendar.posts.length} posts prontas em ${target}`);

// Include dated Story batches without dropping the existing feed assets.
const stories = JSON.parse(await fs.readFile(path.join(root, 'out/stories/manifest.json'), 'utf8'));
for (const day of stories.days) for (const frame of day.frames) {
  if (!/^stories\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]+\.jpg$/.test(frame.image)) throw new Error('Story inválido');
  const dest = path.join(target, frame.image);
  await fs.mkdir(path.dirname(dest), {recursive: true});
  await fs.copyFile(path.join(root, 'out', frame.image), dest);
}
await fs.copyFile(path.join(root, 'out/stories/manifest.json'), path.join(target, 'stories/manifest.json'));
console.log(stories.days.length * 5 + ' Stories incluídos.');

// Include only explicitly approved exports. Never copy the private evaluation soundtrack.
const reels=JSON.parse(await fs.readFile(path.join(root,'reels-calendar.json'),'utf8'));
for(const post of reels.posts){
 if(!/^[a-z0-9-]+$/.test(post.id)||!post.approvedAt||!['none','dono'].includes(post.voice))throw Error('Reel não liberado');
 const sourceVideo=await fs.readFile(path.join(root,'out',post.id,post.video));
 if(createHash('sha256').update(sourceVideo).digest('hex')!==post.sha256)throw Error('Reel diverge da versão liberada');
 const dest=path.join(target,post.id);await fs.mkdir(dest,{recursive:true});
 for(const file of [post.video,post.cover,'legenda.txt']){
  if(!/^[a-z0-9.-]+$/.test(file))throw Error('Arquivo de Reel inválido');
  const source=path.join(root,'out',post.id,file);
  if((await fs.stat(source)).size>25*1024*1024)throw Error('Arquivo acima do limite Pages: '+file);
  await fs.copyFile(source,path.join(dest,file));
 }
}
console.log(reels.posts.length+' Reels aprovados incluídos.');
