// Approved commercial exports only. Preparation may run before 09:00; publishing never does.
export async function runReel(env, deps, post, {publishAllowed=false, now=new Date()}={}) {
 // voice: 'none' (no voice) or 'dono' (the owner's own voice, recorded on camera); never a synthetic export.
 if(post.format!=='reel'||!post.approvedAt||!['none','dono'].includes(post.voice))throw Error('Reel não liberado para publicação comercial');
 const {call,log,user,token,imageBase}=deps;
 const key='reel:'+post.id;
 let state=JSON.parse(await env.STATE.get(key)||'null');
 const save=async(value)=>{state={...state,...value,at:now.toISOString()};await env.STATE.put(key,JSON.stringify(state));};
 const done=async(mediaId,at=now.toISOString())=>{
  await env.STATE.put('published:'+post.id,JSON.stringify({mediaId,at,format:'reel'}));
  // A weekly afternoon Reel (reel-slots.mjs) never moves `last`: the next 09:00 static keeps its day.
  if(!post.slot)await env.STATE.put('last',JSON.stringify({id:post.id,at}));
  await save({status:'published',mediaId});await log(env,'Reel confirmado '+post.id+' (media '+mediaId+')');return true;
 };
 if(await env.STATE.get('published:'+post.id))return true;
 if(state?.status==='creating'&&!state.containerId)throw Error('Reel com criação incerta; revisar antes de repetir: '+post.id);
 if(!state?.containerId){
  if(state?.status==='failed')throw Error('Reel requer revisão: '+post.id);
  for(const [file,type] of [[post.video,'video/mp4'],[post.cover,'image/jpeg']]){
   const res=await fetch(`${imageBase}/${post.id}/${file}`,{method:'HEAD'});
   if(!res.ok||!res.headers.get('content-type')?.startsWith(type))throw Error('Arquivo do Reel indisponível: '+file);
  }
  await save({status:'creating'});
  // Partners are tagged and invited as on static posts (owner, 09/12/2026: "Porque nao marcamos no
  // video a divina terra e a bt, como fazemos nos estaticos??"). Only a definitive refusal (4xx, so no
  // container was made) falls back: first without the collab invite, then without tags; the @ stay in
  // the caption. A timeout keeps the "uncertain creation" guard and is never retried.
  const base={media_type:'REELS',video_url:`${imageBase}/${post.id}/${post.video}`,cover_url:`${imageBase}/${post.id}/${post.cover}`,caption:post.caption,share_to_feed:'true'};
  const handles=reelTagHandles(post,user.username),collab=reelCollaborators(post,user.username);
  const tagged=handles.length?{user_tags:JSON.stringify(handles.map(username=>({username})))}:{};
  const attempts=[{label:'marcação e collab',params:{...base,...tagged,...(collab.length?{collaborators:JSON.stringify(collab)}:{})}}];
  if(collab.length)attempts.push({label:'marcação sem collab',params:{...base,...tagged}});
  if(handles.length)attempts.push({label:'só a legenda',params:base});
  for(let i=0;i<attempts.length;i++){
   try{
    const c=await call('POST',`/${user.id}/media`,attempts[i].params,token);
    if(!c.id)throw Error('Meta não retornou container');
    await save({status:'processing',containerId:c.id,tagging:attempts[i].label,tags:handles,collaborators:attempts[i].params.collaborators?collab:[]});
    break;
   }catch(e){
    if(e.definitive&&i<attempts.length-1){
     await log(env,`Reel ${post.id}: Meta recusou com ${attempts[i].label} (${e.message}); tentando ${attempts[i+1].label}`);
     await deps.notify?.('Kombu: Reel sem parte da marcacao',`O Reel ${post.id} vai sair com ${attempts[i+1].label}: a Meta recusou (${String(e.message).slice(0,120)}).`);
     continue;
    }
    if(e.definitive)await save({status:'failed',message:e.message});throw e;
   }
  }
 }
 const status=await call('GET',`/${state.containerId}`,{fields:'status_code'},token);
 if(status.status_code==='PUBLISHED'){
  const recent=await call('GET',`/${user.id}/media`,{fields:'id,caption,timestamp',limit:'25'},token);
  const norm=s=>(s||'').replace(/\s+/g,' ').trim();
  const found=recent.data?.find(m=>norm(m.caption)===norm(post.caption));
  if(!found)throw Error('Reel publicado; confirmação de media pendente, sem nova publicação');
  return done(found.id,found.timestamp?new Date(found.timestamp).toISOString():now.toISOString());
 }
 if(['ERROR','EXPIRED'].includes(status.status_code)){await save({status:'failed',message:status.status_code});throw Error('Container Reel '+status.status_code);}
 if(status.status_code!=='FINISHED'){await log(env,'Reel em processamento: '+post.id);return false;}
 if(state.status==='publishing')throw Error('Publicação do Reel incerta; aguardar confirmação sem repetir');
 if(!publishAllowed){await save({status:'ready'});await log(env,'Reel pronto: '+post.id);return false;}
 await save({status:'publishing'});
 try{
  const result=await call('POST',`/${user.id}/media_publish`,{creation_id:state.containerId},token);
  if(!result.id)throw Error('Resposta de publicação sem media id');
  return await done(result.id);
 }catch(e){if(e.definitive)await save({status:'ready',message:e.message});throw e;}
}
export function reelPreparationTime(now){return now.getUTCHours()===12&&[50,55].includes(now.getUTCMinutes());}
// Same rule as userTags in index.mjs: `tags` if set, else every @ in the caption, never the account itself.
// Reels take usernames only (no x/y position on video).
export function reelTagHandles(post,own){
 const handles=post.tags||[...new Set([...post.caption.matchAll(/@([A-Za-z0-9._]+[A-Za-z0-9_])/g)].map(m=>m[1].toLowerCase()))];
 return handles.map(h=>String(h).replace(/^@/,'').toLowerCase()).filter(h=>h!==String(own).toLowerCase()).slice(0,20);
}
// Up to 3 partners get a collab invite, as on static posts (`collaborators` in reels-calendar.json).
export function reelCollaborators(post,own){
 return (post.collaborators||[]).map(h=>String(h).replace(/^@/,'').toLowerCase()).filter(h=>h!==String(own).toLowerCase()).slice(0,3);
}
