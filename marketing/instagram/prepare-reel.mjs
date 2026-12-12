// Build the approved commercial Reel without ever opening the private voice export.
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {lintWords} from './content-lint.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const file=path.join(root,'reels-calendar.json'),plan=JSON.parse(await fs.readFile(file));
// Only exports the owner approved by name. Never add the private Rayssa evaluation export here.
const APPROVED_SOURCES=[
 '/Kombu-Filme-v6-Sem-Locucao.mp4',          // 22-rosas-cardamomo-filme, aprovado em 30/10/2026
 '/Kombu-BodyTech-35s-v4-B-SDR.mp4',          // degustação BodyTech + Divina Terra, aprovado pelo dono em 08/12/2026
 '/Kombu-DivinaTerra-video1-v2-37s-SDR.mp4',  // Divina Terra, vídeos 1 a 3 aprovados pelo dono em 11 e 12/12/2026
 '/Kombu-DivinaTerra-video2-27s-SDR.mp4',
 '/Kombu-DivinaTerra-video3-31s-SDR.mp4',
];
for(const post of plan.posts){
 // voice: 'none' or 'dono' (the owner's own voice, recorded on camera); never a synthetic export.
 if(!post.approvedAt||!['none','dono'].includes(post.voice)||!APPROVED_SOURCES.some(s=>post.source.endsWith(s)))throw Error('Exportação não liberada');
 const tags=post.caption.match(/#[\p{L}\d_]+/gu)||[];
 if(tags.length>5||!tags.includes('#manaus')||post.caption.split('\n')[0].length>125||/ch[aá]\s+verde|green\s+tea|\bfam[ií]lia\b|\bfamiliar\b|\bvitalidade\b|intestin|emagre|R\$|sem açúcar/i.test(post.caption)||lintWords(post.caption).length)throw Error('Legenda fora das regras da marca: '+post.id);
 // probiótico (01/12/2026) and "ajuda na ação detox" (08/12/2026) follow content-lint.mjs, like the feed.
 const dir=path.join(root,'out',post.id);await fs.mkdir(dir,{recursive:true});
 const dest=path.join(dir,post.video);
 if(!await fs.access(dest).then(()=>true,()=>false))execFileSync('/opt/homebrew/bin/ffmpeg',['-v','error','-y','-i',path.join(root,post.source),'-c:v','libx264','-preset','medium','-crf','22','-maxrate','5M','-bufsize','10M','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',dest],{stdio:'inherit'});
 const probe=JSON.parse(execFileSync('/opt/homebrew/bin/ffprobe',['-v','error','-show_streams','-show_format','-of','json',dest],{encoding:'utf8'}));
 const v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
 if(v?.codec_name!=='h264'||v.width!==1080||v.height!==1920||a?.codec_name!=='aac'||Number(a.sample_rate)!==48000||Number(probe.format.duration)<3||Number(probe.format.size)>25*1024*1024)throw Error('Reel fora das especificações');
 const hash=createHash('sha256').update(await fs.readFile(dest)).digest('hex');
 if(post.sha256&&post.sha256!==hash)throw Error('O arquivo mudou desde a aprovação do pipeline');
 post.sha256=hash;post.bytes=Number(probe.format.size);post.durationSeconds=Number(probe.format.duration);
 const coverAt=Number.isFinite(post.coverAt)?post.coverAt:3; // segundo do quadro de capa; padrão 3 s
 // An approved designed cover (coverSource, 1080×1920 JPEG) is used as is; otherwise a frame at coverAt.
 if(post.coverSource){
  const c=JSON.parse(execFileSync('/opt/homebrew/bin/ffprobe',['-v','error','-show_streams','-of','json',path.join(root,post.coverSource)],{encoding:'utf8'})).streams[0];
  if(c?.codec_name!=='mjpeg'||c.width!==1080||c.height!==1920)throw Error('Capa fora das especificações: '+post.id);
  await fs.copyFile(path.join(root,post.coverSource),path.join(dir,post.cover));
 } else execFileSync('/opt/homebrew/bin/ffmpeg',['-v','error','-y','-ss',String(coverAt),'-i',dest,'-frames:v','1','-q:v','2',path.join(dir,post.cover)]);
 await fs.writeFile(path.join(dir,'legenda.txt'),post.caption+'\n');
 console.log(post.id+': '+post.durationSeconds+'s, '+Math.round(post.bytes/1024/1024)+' MiB, 1080×1920, H.264/AAC 48kHz');
}
await fs.writeFile(file,JSON.stringify(plan,null,2)+'\n');
