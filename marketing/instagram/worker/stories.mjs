// Stories are published only by the existing scheduled Worker, with its existing token.
export const localDate = (now = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Manaus', year: 'numeric', month: '2-digit', day: '2-digit'}).format(now);
export function validateDay(manifest, date) {
  const day = manifest.days?.find(d => d.date === date);
  if (!day) return null;
  // Owner, 30/11/2026: three Stories a day. Days already published with five stay valid.
  if (!Array.isArray(day.frames) || day.frames.length < 3 || day.frames.length > 5) throw new Error('Stories: o dia precisa de três a cinco artes');
  if (new Set(day.frames.map(f => f.id)).size !== day.frames.length) throw new Error('Stories: ids repetidos');
  for (const f of day.frames) {
    if (!/^[a-z0-9-]+$/.test(f.id) || !/^stories\/[a-z0-9-]+\/[a-z0-9-]+\.jpg$/.test(f.image) || !f.image.startsWith('stories/' + date + '/')) throw new Error('Stories: caminho inválido');
  }
  return day;
}
// Handles to tag on a Story: the frame's partner, any tags list, and @handles written on the art.
export function storyTags(frame, own = '') {
  const text = [frame.partner, ...(frame.tags || []), frame.title, frame.body].filter(Boolean).join(' ');
  const handles = [...new Set([...text.matchAll(/@([A-Za-z0-9._]+[A-Za-z0-9_])/g)].map(m => m[1].toLowerCase()))];
  return handles.filter(h => h !== String(own).toLowerCase()).slice(0, 20).map(username => ({username}));
}
// Cloudflare supplies the scheduled timestamp, so a delayed invocation keeps its slot.
export function isFeedTime(now) {
  return now.getUTCMinutes() === 0 && now.getUTCHours() === 13;
}
export function storySlot(now) {
  const minute = now.getUTCMinutes();
  if (minute % 5) return null;
  // Normal sequence 07:00..07:20 (07:00..07:10 on three-Story days); remaining ticks only recover unfinished frames.
  if (now.getUTCHours() === 11) return minute / 5;
  // Incident catch-up authorized by the owner's request to fix the missed sequence.
  if (localDate(now) === '2026-10-30' && ((now.getUTCHours() === 12 && minute >= 30) || now.getUTCHours() === 13)) return 5 + ((now.getUTCHours()-12)*60+minute-30)/5;
  return null;
}
export async function runStories(env, {call, currentToken, account, waitFinished, log}, now = new Date()) {
  const slot=storySlot(now);
  if(slot===null)return;
  if(!env.IG_TOKEN)throw Error('Stories: conexão da conta indisponível');
  const date=localDate(now), slotKey='stories:slot:'+date+':'+now.toISOString().slice(11,16);
  if(await env.STATE.get(slotKey))return;
  const base='https://kombu-social.pages.dev/';
  const res=await fetch(base+'stories/manifest.json',{cache:'no-store'});
  if(!res.ok)throw Error('Stories: manifesto indisponível ('+res.status+')');
  const day=validateDay(await res.json(),date);
  if(!day)throw Error('Stories: sem artes para '+date);
  // Dono, 02/12/2026: dias agendados pelo Claude no Meta Business Suite (com sticker de link, que a API não põe)
  // ficam fora da API. A trava evita Story em dobro; a saúde do dia registra o caminho.
  if(day.via==='business-suite'){
    if(!(await env.STATE.get('stories:health:'+date)))await env.STATE.put('stories:health:'+date,JSON.stringify({status:'business-suite',at:new Date().toISOString()}));
    return;
  }
  const frameIds=day.frames.map(f=>f.id), total=frameIds.length;
  const done=JSON.parse(await env.STATE.get('stories:done:'+date)||'null');
  if(done?.count===total){
    if(JSON.stringify(done.frameIds)===JSON.stringify(frameIds))return;
    const states=await Promise.all(day.frames.map(f=>env.STATE.get('story:'+date+':'+f.id)));
    if(states.every(s=>s&&JSON.parse(s).status==='published'))return;
  }
  const token=await currentToken(env), user=await account(env,token);
  const info=await call('GET','/'+user.id,{fields:'account_type'},token);
  if(info.account_type!=='BUSINESS')throw Error('Stories: a Meta exige conta Business; tipo recebido: '+info.account_type);
  const complete=async()=>{
    const states=await Promise.all(day.frames.map(f=>env.STATE.get('story:'+date+':'+f.id)));
    if(states.every(s=>s&&JSON.parse(s).status==='published')){
      await env.STATE.put('stories:done:'+date,JSON.stringify({count:total,frameIds,at:new Date().toISOString()}));
      await env.STATE.put('stories:health:'+date,JSON.stringify({status:'complete',count:total,at:new Date().toISOString()}));
      await log(env,'Stories: '+total+' artes publicadas para '+date);
    }
  };
  // Reconcile pending containers before any POST. Reuse the same container; never
  // recreate it following an ambiguous response or an inaccessible status.
  for(const frame of day.frames.slice(0,Math.min(slot+1,total))){
    const key='story:'+date+':'+frame.id;
    let state=JSON.parse(await env.STATE.get(key)||'null');
    if(state?.status==='published')continue;
    if(state?.status==='publishing'){
      if(!state.containerId)throw Error('Stories: confirmação pendente para '+frame.id+'; falta container');
      const result=await call('GET','/'+state.containerId,{fields:'status_code'},token);
      await log(env,'Stories: conciliação '+date+'/'+frame.id+' = '+result.status_code);
      if(result.status_code==='PUBLISHED'){
        await env.STATE.put(key,JSON.stringify({...state,status:'published',confirmedBy:'container-status',confirmedAt:new Date().toISOString()}));
        await complete();
        continue;
      }
      if(result.status_code==='FINISHED'){
        // FINISHED explicitly confirms this exact container is not yet published.
        if(Date.parse(now)-Date.parse(state.at)<120000)throw Error('Stories: aguardando conciliação para '+frame.id);
      }else if(['ERROR','EXPIRED'].includes(result.status_code)){
        await log(env,'Stories: container não publicado '+result.status_code+'; recriando '+frame.id);
        state=null;
      }else throw Error('Stories: confirmação pendente para '+frame.id+'; estado '+result.status_code);
    }
    let containerId=state?.containerId;
    if(!containerId){
      const image=await fetch(base+frame.image,{method:'HEAD'});
      if(!image.ok||!image.headers.get('content-type')?.includes('image/jpeg'))throw Error('Stories: imagem indisponível: '+frame.image);
      // Partner named on the art is tagged (Meta accepts user_tags on Stories since 07/2025, no x/y).
      const tags=storyTags(frame,user.username);
      let container;
      try{
        container=await call('POST','/'+user.id+'/media',{media_type:'STORIES',image_url:base+frame.image,...(tags.length?{user_tags:JSON.stringify(tags)}:{})},token);
      }catch(e){
        // A renamed or private handle makes Meta refuse the container; nothing was published yet,
        // so the Story still goes out, untagged, instead of losing the slot.
        if(!tags.length)throw e;
        await log(env,'Stories: marcação recusada em '+frame.id+' ('+tags.map(t=>'@'+t.username).join(' ')+'); publicando sem marcar');
        container=await call('POST','/'+user.id+'/media',{media_type:'STORIES',image_url:base+frame.image},token);
      }
      containerId=container.id;
      await waitFinished(containerId,token);
    }
    const attempt={status:'publishing',containerId,at:now.toISOString(),attempts:(state?.attempts||0)+1};
    await env.STATE.put(key,JSON.stringify(attempt));
    let published;
    try{
      published=await call('POST','/'+user.id+'/media_publish',{creation_id:containerId},token);
      if(!published?.id)throw Error('Stories: resposta sem confirmação da publicação');
    }catch(e){
      await env.STATE.put(key,JSON.stringify({...attempt,lastError:{httpStatus:e.httpStatus,code:e.code,subcode:e.subcode,definitive:!!e.definitive}}));
      throw e;
    }
    await env.STATE.put(key,JSON.stringify({...attempt,status:'published',mediaId:published.id,at:new Date().toISOString()}));
    await env.STATE.put(slotKey,JSON.stringify({id:frame.id,at:new Date().toISOString()}));
    await env.STATE.put('stories:health:'+date,JSON.stringify({status:'in-progress',lastFrame:frame.id,at:new Date().toISOString()}));
    await log(env,'Story publicado: '+date+'/'+frame.id);
    await complete();
    return; // one new Story per invocation, always five minutes apart
  }
  await complete();
}
