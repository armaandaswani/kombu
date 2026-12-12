// Kombú Instagram publisher: Cloudflare Worker on a cron trigger. Its only public endpoint is the
// Meta-signed webhook that reposts Stories mentioning the Kombú (mentions.mjs).
// Twin of the Reveja publisher, with one change: posts go out in calendar order, one every
// `everyDays`, counted from the last real post. Reveja publishes by fixed date, which works there;
// here the account connects whenever the owner gets to it, and a date-based calendar would
// publish the whole backlog one post per run, daily, with stale content. This never bursts.
//
// Bindings: IG_TOKEN (secret, set by connect.mjs), STATE (KV).
// KV: "published:<id>" -> {mediaId, at}; "last" -> {id, at}; "token" -> {accessToken, refreshedAt};
//     "user" -> {id, username}; "log" -> last 50 runs.
import calendar from '../calendar.json';
import reels from '../reels-calendar.json';
import fixedDates from '../fixed-dates.json';
import {pickPost} from './fixed-dates.mjs';
import {reelSlotPhase, isSlotCronHour} from './reel-slots.mjs';
import {runReel,reelPreparationTime} from './reels.mjs';
import {isMorningPublicationTime} from './publication-window.mjs';
import {runStories, isFeedTime, localDate} from './stories.mjs';
import {handleRequest, finishPending, notifyOwner} from './mentions.mjs';
import {videoSlides, prepareVideoChildren, videoChildrenReady, forgetVideoChildren, carouselItem} from './carousel-video.mjs';

const api = 'https://graph.instagram.com/v21.0';
const imageBase = 'https://kombu-social.pages.dev';
// A little under two days, so the daily 09:00 Manaus run lands on alternate days
// even when the previous post was published manually at a different time.
const minHours = calendar.everyDays * 24 - 8;

async function call(method, endpoint, params, token, opts={}) {
  // The one exception: a Reel inside its own weekly slot hour (reel-slots.mjs, owner 12/12/2026).
  if(method==='POST'&&endpoint.endsWith('/media_publish')&&!isMorningPublicationTime(new Date())&&!(opts.slotPost&&reelSlotPhase(opts.slotPost,new Date())==='publish'))throw new Error('Publicação bloqueada: fora da manhã de Manaus');
  const url = new URL(api + endpoint);
  const body = new URLSearchParams({...params, access_token: token});
  const res = method === 'GET' ? await fetch(url + '?' + body) : await fetch(url, {method, body});
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const error = new Error(`${endpoint}: ${data.error?.message || res.status}`);
    error.httpStatus=res.status; error.code=data.error?.code; error.subcode=data.error?.error_subcode;
    error.definitive=!!data.error && res.status>=400 && res.status<500;
    throw error;
  }
  return data;
}

async function waitFinished(id, token, tries = 15, every = 2000) {
  for (let i = 0; i < tries; i++) {
    const {status_code} = await call('GET', `/${id}`, {fields: 'status_code'}, token);
    if (status_code === 'FINISHED') return;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`container ${id} ${status_code}`);
    await new Promise(r => setTimeout(r, every));
  }
  throw new Error(`container ${id} not ready`);
}

async function log(env, msg) {
  const entries = JSON.parse(await env.STATE.get('log') || '[]');
  entries.unshift(`${new Date().toISOString()} ${msg}`);
  await env.STATE.put('log', JSON.stringify(entries.slice(0, 50)));
}

async function currentToken(env) {
  let stored = JSON.parse(await env.STATE.get('token') || 'null');
  if (!stored) {
    // First run after connect.mjs: the secret is the token, issued moments ago.
    stored = {accessToken: env.IG_TOKEN, refreshedAt: new Date().toISOString()};
    await env.STATE.put('token', JSON.stringify(stored));
  }
  // Long-lived tokens last 60 days; refresh after 30.
  if ((Date.now() - Date.parse(stored.refreshedAt)) / 864e5 > 30) {
    try {
      const res = await fetch('https://graph.instagram.com/refresh_access_token?' + new URLSearchParams({grant_type: 'ig_refresh_token', access_token: stored.accessToken}));
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error?.message || res.status);
      stored = {accessToken: data.access_token, refreshedAt: new Date().toISOString()};
      await env.STATE.put('token', JSON.stringify(stored));
      await log(env, 'token renovado');
    } catch (e) { await log(env, 'falha ao renovar token: ' + e.message); }
  }
  return stored.accessToken;
}

async function account(env, token) {
  const cached = JSON.parse(await env.STATE.get('user') || 'null');
  if (cached) return cached;
  const me = await call('GET', '/me', {fields: 'user_id,username'}, token);
  const user = {id: me.user_id, username: me.username};
  await env.STATE.put('user', JSON.stringify(user));
  return user;
}

const sameCaption = (a, b) => (a || '').replace(/\s+/g, ' ').trim() === (b || '').replace(/\s+/g, ' ').trim();

// Partners are tagged on the image, not only @mentioned in the caption (owner, 24/10). Every
// handle in the caption is a partner unless it is our own, so a post that names partners can never
// go out without tagging them; `tags` in the calendar overrides that. Spread along the bottom
// edge, clear of the copy, which sits in the upper two thirds of each slide.
function userTags(post, own) {
  const handles = post.tags || [...new Set([...post.caption.matchAll(/@([A-Za-z0-9._]+[A-Za-z0-9_])/g)].map(m => m[1].toLowerCase()))];
  const list = handles.filter(h => h !== own.toLowerCase()).slice(0, 20);
  return list.map((username, i) => ({username, x: +((i + 1) / (list.length + 1)).toFixed(2), y: 0.9}));
}

// Collab post (owner, 30/11/2026): up to 3 partner handles in `collaborators` go on the post
// container (the carousel parent, never the children); each partner gets an invite in the app.
// Meta documents the field without saying whether Instagram Login tokens accept it, so a refusal
// must not cost the slot: the container is created again without it (the partner stays tagged
// from the caption) and the owner gets a ntfy.
async function postContainer(params, post, user, token, collab) {
  if (!collab?.length) return call('POST', `/${user.id}/media`, params, token);
  try {
    return await call('POST', `/${user.id}/media`, {...params, collaborators: JSON.stringify(collab)}, token);
  } catch (e) {
    await collab.onRefused?.(e);
    return call('POST', `/${user.id}/media`, params, token);
  }
}

async function publish(post, user, token, tags, collab, videoChildren = {}) {
  // Tags go on the first image only: the same accounts on every slide reads as spam.
  const tagParam = tags.length ? {user_tags: JSON.stringify(tags)} : {};
  if (post.slides.length === 1) {
    const c = await postContainer({image_url: `${imageBase}/${post.id}/1.jpg`, caption: post.caption, ...tagParam}, post, user, token, collab);
    await waitFinished(c.id, token);
    return (await call('POST', `/${user.id}/media_publish`, {creation_id: c.id}, token)).id;
  }
  const children = [];
  for (let n = 1; n <= post.slides.length; n++) {
    // Animated slides reuse the VIDEO container prepared at 08:50 (carousel-video.mjs).
    const item = carouselItem(post, n, imageBase, tagParam, videoChildren);
    children.push(item.reuse || (await call('POST', `/${user.id}/media`, item.params, token)).id);
  }
  for (const id of children) await waitFinished(id, token);
  const container = await postContainer({media_type: 'CAROUSEL', children: children.join(','), caption: post.caption}, post, user, token, collab);
  await waitFinished(container.id, token);
  return (await call('POST', `/${user.id}/media_publish`, {creation_id: container.id}, token)).id;
}

async function run(env, {publishAllowed=true, now=new Date()}={}) {
  if (!env.IG_TOKEN) return log(env, 'aguardando conexão da conta (rode node connect.mjs)');
  const last = JSON.parse(await env.STATE.get('last') || 'null');
  if (last && (Date.now() - Date.parse(last.at)) / 36e5 < minHours) return log(env, `aguardando intervalo (último: ${last.id})`);

  // Reels with a weekly `slot` go out in the afternoon (runReelSlots), never in this queue.
  const queue = [...reels.posts.filter(p => !p.slot), ...calendar.posts];
  const published = new Set();
  for (const p of queue) if (await env.STATE.get('published:' + p.id)) published.add(p.id);
  const {post, missed, waiting} = pickPost(queue, published, localDate(now), fixedDates);
  for (const p of missed) {
    if (await env.STATE.get('fixed-missed:' + p.id)) continue;
    await env.STATE.put('fixed-missed:' + p.id, new Date().toISOString());
    await log(env, `data fixa perdida: ${p.id} era para ${fixedDates[p.id]}; não sai atrasado`);
    await notifyOwner(env, 'Kombu: post de data fixa não saiu', `O post ${p.id} era para ${fixedDates[p.id]} e não saiu no dia. Ele não é publicado atrasado; o feed seguiu normalmente.`).catch(() => {});
  }
  if (!post) return log(env, waiting.length ? `aguardando data fixa: ${waiting.map(p => `${p.id} em ${fixedDates[p.id]}`).join(', ')}` : 'calendário esgotado: adicione posts e rode wrangler deploy');

  const animated = post.format !== 'reel' && videoSlides(post).length > 0;
  if(!publishAllowed&&post.format!=='reel'&&!animated)return;
  const token = await currentToken(env);
  const user = await account(env, token);

  // Duplicate guard, kept from Reveja (a run cut off after media_publish once posted twice).
  // It also picks up a post the owner published by hand with the exact caption.
  const recent = await call('GET', `/${user.id}/media`, {fields: 'id,caption,timestamp', limit: '25'}, token);
  const existing = recent.data?.find(m => sameCaption(m.caption, post.caption));
  if (existing) {
    const at = existing.timestamp ? new Date(existing.timestamp).toISOString() : new Date().toISOString();
    await env.STATE.put('published:' + post.id, JSON.stringify({mediaId: existing.id, at, byHand: true}));
    await env.STATE.put('last', JSON.stringify({id: post.id, at}));
    return log(env, `${post.id} já estava na conta (media ${existing.id}); registrado sem repostar`);
  }

  if(post.format==='reel'){
    try{return await runReel(env,{call,log,user,token,imageBase,notify:(t,x)=>notifyOwner(env,t,x)},post,{publishAllowed,now});}
    catch(e){await log(env,'erro no Reel '+post.id+': '+e.message);throw e;}
  }
  // Animated carousel: video items are created in the preparation slots; 09:00 waits for them.
  let videoChildren = {};
  if (animated) {
    try {
      videoChildren = await prepareVideoChildren(env, {call, log, user, token, imageBase}, post);
      if (!publishAllowed) return log(env, `vídeos do carrossel ${post.id} preparados para 09:00`);
      if (!(await videoChildrenReady(videoChildren, {call, token}))) return log(env, `vídeos do carrossel ${post.id} ainda em processamento; fica para o próximo dia`);
    } catch (e) {
      // A Reel failure only reaches the KV log; an animated carousel also warns the owner, because the
      // whole feed waits behind it until the video is fixed (a new container is tried the next day).
      await log(env, `erro nos vídeos do carrossel ${post.id}: ${e.message}`);
      await notifyOwner(env, 'Kombu: carrossel animado travado', `O post ${post.id} não saiu: ${String(e.message).slice(0, 140)}. O feed espera por ele; amanhã às 08:50 tenta de novo.`).catch(() => {});
      throw e;
    }
  }
  const tags = userTags(post, user.username);
  const collab = (post.collaborators || []).map(h => String(h).replace(/^@/, '').toLowerCase()).filter(h => h !== user.username.toLowerCase()).slice(0, 3);
  let collabOk = collab.length > 0;
  collab.onRefused = async e => {
    collabOk = false;
    await log(env, `collab recusado em ${post.id} (${collab.map(h => '@' + h).join(' ')}): ${e.message}; publicando sem collab, com marcação`);
    await notifyOwner(env, 'Kombu: collab nao aceito pela API', `O post ${post.id} saiu sem convite de collab (a Meta recusou: ${String(e.message).slice(0, 120)}). Os parceiros foram marcados na foto.`);
  };
  try {
    let mediaId;
    try {
      mediaId = await publish(post, user, token, tags, collab, videoChildren);
    } catch (e) {
      // A failure after the container was accepted (processing or media_publish) may still come from
      // the collab invite. The retry below goes without it, so a refused collab can never block the queue.
      const triedCollab = collabOk;
      if (collabOk) await collab.onRefused(e);
      // A renamed or private partner account makes Instagram reject the whole tag list ("Invalid
      // user id"), which on 24/10 cost post 01 all four tags over one handle. Nothing was published
      // (publish is the last call), so check each handle on an unpublished container, drop only
      // the ones Instagram refuses, and post with the rest.
      if (!tags.length) { if (!triedCollab) throw e; mediaId = await publish(post, user, token, tags, [], videoChildren); }
      else {
      const ok = [];
      for (const t of tags) {
        try {
          await call('POST', `/${user.id}/media`, {image_url: `${imageBase}/${post.id}/1.jpg`, is_carousel_item: post.slides.length > 1 ? 'true' : 'false', user_tags: JSON.stringify([t])}, token);
          ok.push(t);
        } catch { /* refused handle */ }
      }
      const dropped = tags.filter(t => !ok.includes(t)).map(t => '@' + t.username);
      await log(env, `marcação recusada em ${post.id} para ${dropped.join(' ') || '?'} (${e.message}); publicando com as demais`);
      tags.splice(0, tags.length, ...ok);
      mediaId = await publish(post, user, token, tags, [], videoChildren);
      }
    }
    const at = new Date().toISOString();
    await env.STATE.put('published:' + post.id, JSON.stringify({mediaId, at}));
    await env.STATE.put('last', JSON.stringify({id: post.id, at}));
    if (animated) await forgetVideoChildren(env, post);
    await log(env, `publicado ${post.id} (media ${mediaId}) em @${user.username}${tags.length ? `, marcando ${tags.map(t => '@' + t.username).join(' ')}` : ''}${collabOk ? `, collab com ${collab.map(h => '@' + h).join(' ')}` : ''}`);
  } catch (e) {
    await log(env, `erro ao publicar ${post.id}: ${e.message}`);
    throw e;
  }
}

// Weekly afternoon Reels (reel-slots.mjs): container in the 30 minutes before, publish inside the slot hour,
// a passed slot only warns the owner once. Nothing else runs in these cron hours, and quiet ticks log nothing.
async function runReelSlots(env, now) {
  for (const post of reels.posts.filter(p => p.slot)) {
    if (await env.STATE.get('published:' + post.id)) continue;
    const phase = reelSlotPhase(post, now);
    if (phase === 'past') {
      if (await env.STATE.get('reel-slot-missed:' + post.id)) continue;
      await env.STATE.put('reel-slot-missed:' + post.id, new Date().toISOString());
      await log(env, `Reel ${post.id} não saiu no horário ${post.slot}; não sai atrasado`);
      await notifyOwner(env, 'Kombu: Reel agendado nao saiu', `O Reel ${post.id} era para ${post.slot.replace('T', ' ')} e não saiu. Ele não é publicado atrasado; dá para marcar outro dia no reels-calendar.json.`).catch(() => {});
      continue;
    }
    if (!phase) continue;
    if (!env.IG_TOKEN) { await log(env, 'Reel agendado ' + post.id + ': aguardando conexão da conta'); continue; }
    try {
      const token = await currentToken(env);
      const user = await account(env, token);
      const slotCall = (m, e, p, t) => call(m, e, p, t, {slotPost: post});
      await runReel(env, {call: slotCall, log, user, token, imageBase, notify: (t, x) => notifyOwner(env, t, x)}, post, {publishAllowed: phase === 'publish', now});
    } catch (e) { await log(env, 'erro no Reel agendado ' + post.id + ': ' + e.message); }
  }
}

export default {
  // Await the run itself: waitUntil() tasks are cut off shortly after the event ends (Reveja, 23/10).
  async scheduled(event, env) {
    const now=new Date(event.scheduledTime);
    if(isSlotCronHour(now))return runReelSlots(env,now);
    if(!isMorningPublicationTime(new Date()))return log(env,'execução fora da manhã de Manaus: publicação bloqueada, inclusive recuperações');
    // Story videos from mentions that Meta had not finished during the webhook.
    await finishPending(env,{currentToken,account,log}).catch(e=>log(env,'menções pendentes: '+e.message));
    try { await runStories(env, {call, currentToken, account, waitFinished, log}, new Date(event.scheduledTime)); }
    catch (e) {
      const detail=[e.httpStatus&&'HTTP '+e.httpStatus,e.code&&'code '+e.code,e.subcode&&'subcode '+e.subcode].filter(Boolean).join(', ');
      await env.STATE.put('stories:health:'+localDate(new Date(event.scheduledTime)),JSON.stringify({status:'error',at:new Date().toISOString(),message:e.message,httpStatus:e.httpStatus,code:e.code,subcode:e.subcode}));
      await log(env, 'erro nos Stories: ' + e.message + (detail?' ('+detail+')':''));
    }
    if(isFeedTime(now)||reelPreparationTime(now))await run(env,{now,publishAllowed:isFeedTime(now)});
  },
  // Only the Instagram webhook (signed by Meta) and one-time story media links are served; see mentions.mjs.
  async fetch(request, env, ctx) { return handleRequest(request, env, ctx, {currentToken, account, log}); },
};
