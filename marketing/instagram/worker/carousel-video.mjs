// Animated carousel slides (owner, 08/12/2026: "pode fazer a mudança do carrossel animado").
// A slide with `video: true` in calendar.json is published as a VIDEO carousel item from
// `<imageBase>/<post>/<n>.mp4` (1080×1350, H.264 + AAC, at most 25 MiB on Pages). Every slide keeps
// its `<n>.jpg` too, for previews, the Agenda and the tag check.
// Video items take longer than images to process, so they are created during the Reel preparation
// slots (08:50 and 08:55 Manaus) and stored in KV; the 09:00 run only waits for them, then builds
// the image items and the carousel. Preparation never publishes.
// KV: "carousel-video:<post>" -> {children: {<n>: containerId}, at}.

export const videoSlides = post => (post.slides || []).map((s, i) => (s && s.video ? i + 1 : 0)).filter(Boolean);

// Tags go on the first image only (see publish in index.mjs); with a video first, the first image slide.
export function firstImageSlide(post) {
  const videos = new Set(videoSlides(post));
  for (let n = 1; n <= (post.slides || []).length; n++) if (!videos.has(n)) return n;
  return 0;
}

export function assertVideoCarousel(post) {
  const videos = videoSlides(post);
  if (!videos.length) return;
  if (post.slides.length < 2) throw new Error(`${post.id}: vídeo só entra em carrossel; post de um vídeo é Reel`);
  if (post.slides.length > 10) throw new Error(`${post.id}: carrossel acima de 10 lâminas`);
}

const key = post => 'carousel-video:' + post.id;

// Creates (or keeps) one VIDEO container per video slide. Idempotent across the two preparation slots
// and the 09:00 run: a container still processing or finished is kept; an expired or failed one is
// replaced (Meta drops unpublished containers after 24 h, so a slot missed yesterday needs new ones).
export async function prepareVideoChildren(env, {call, log, user, token, imageBase}, post) {
  assertVideoCarousel(post);
  const state = JSON.parse((await env.STATE.get(key(post))) || 'null') || {children: {}};
  for (const n of videoSlides(post)) {
    const id = state.children[n];
    if (id) {
      const {status_code} = await call('GET', `/${id}`, {fields: 'status_code'}, token);
      if (status_code === 'FINISHED' || status_code === 'IN_PROGRESS') continue;
      await log(env, `vídeo ${n} de ${post.id}: container ${id} ${status_code}; criando outro`);
    }
    const url = `${imageBase}/${post.id}/${n}.mp4`;
    const head = await fetch(url, {method: 'HEAD'});
    if (!head.ok || !head.headers.get('content-type')?.startsWith('video/mp4')) throw new Error(`vídeo do carrossel indisponível: ${post.id}/${n}.mp4`);
    const c = await call('POST', `/${user.id}/media`, {media_type: 'VIDEO', video_url: url, is_carousel_item: 'true'}, token);
    if (!c.id) throw new Error(`Meta não devolveu container para ${post.id}/${n}.mp4`);
    state.children[n] = c.id;
    await env.STATE.put(key(post), JSON.stringify({...state, at: new Date().toISOString()}));
  }
  return state.children;
}

// Waits until every video container is FINISHED. Returns false (never throws) while Meta is still
// processing, so the slot is skipped without touching the collab or tag fallbacks; throws on ERROR.
export async function videoChildrenReady(children, {call, token}, {tries = 36, every = 5000, sleep = ms => new Promise(r => setTimeout(r, ms))} = {}) {
  const ids = Object.values(children);
  for (let i = 0; i < tries; i++) {
    let pending = 0;
    for (const id of ids) {
      const {status_code} = await call('GET', `/${id}`, {fields: 'status_code'}, token);
      if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`vídeo do carrossel: container ${id} ${status_code}`);
      if (status_code !== 'FINISHED') pending++;
    }
    if (!pending) return true;
    if (i < tries - 1) await sleep(every);
  }
  return false;
}

export const forgetVideoChildren = (env, post) => env.STATE.delete?.(key(post));

// Parameters for carousel item n: the prepared VIDEO container is reused; images are created here.
export function carouselItem(post, n, imageBase, tagParam, videoChildren = {}) {
  if (videoChildren[n]) return {reuse: videoChildren[n]};
  return {params: {image_url: `${imageBase}/${post.id}/${n}.jpg`, is_carousel_item: 'true', ...(n === firstImageSlide(post) ? tagParam : {})}};
}
