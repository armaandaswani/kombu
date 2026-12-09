import {test} from 'node:test';
import assert from 'node:assert/strict';
import {videoSlides, firstImageSlide, assertVideoCarousel, prepareVideoChildren, videoChildrenReady, forgetVideoChildren, carouselItem} from './carousel-video.mjs';

const post = {id: 'como-servir', caption: 'Legenda', slides: [{type: 'art', video: true}, {type: 'art'}, {type: 'art'}]};
const base = 'https://assets.test';

function setup({status = 'FINISHED', mp4 = true} = {}) {
  const map = new Map(), calls = [];
  let remote = status, next = 0;
  const env = {STATE: {get: async k => map.get(k), put: async (k, v) => map.set(k, v), delete: async k => map.delete(k)}};
  const deps = {user: {id: 'own'}, token: 't', imageBase: base, log: async () => {},
    call: async (method, url, params) => { calls.push({method, url, params}); if (method === 'GET') return {status_code: remote}; return {id: 'video-' + (++next)}; }};
  globalThis.fetch = async url => new Response('', {status: mp4 ? 200 : 404, headers: {'content-type': url.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg'}});
  return {map, calls, env, deps, set: s => (remote = s)};
}

test('only slides marked video become VIDEO items; tags move to the first image', () => {
  assert.deepEqual(videoSlides(post), [1]);
  assert.equal(firstImageSlide(post), 2);
  assert.deepEqual(videoSlides({slides: [{}, {}]}), []);
  assert.equal(firstImageSlide({slides: [{}, {}]}), 1);
});

test('a single video is a Reel, never a carousel item', () => {
  assert.throws(() => assertVideoCarousel({id: 'x', slides: [{video: true}]}), /Reel/);
  assert.doesNotThrow(() => assertVideoCarousel({id: 'x', slides: [{}]}));
});

test('preparation creates one VIDEO container per video slide and keeps it across slots', async () => {
  const s = setup({status: 'IN_PROGRESS'});
  const first = await prepareVideoChildren(s.env, s.deps, post);
  assert.deepEqual(first, {1: 'video-1'});
  const create = s.calls.filter(c => c.method === 'POST');
  assert.equal(create.length, 1);
  assert.deepEqual(create[0].params, {media_type: 'VIDEO', video_url: base + '/como-servir/1.mp4', is_carousel_item: 'true'});
  assert.equal(s.calls.some(c => c.url.endsWith('media_publish')), false);
  const again = await prepareVideoChildren(s.env, s.deps, post);
  assert.deepEqual(again, {1: 'video-1'});
  assert.equal(s.calls.filter(c => c.method === 'POST').length, 1);
});

test('an expired or failed container from a missed day is replaced', async () => {
  const s = setup({status: 'IN_PROGRESS'});
  await prepareVideoChildren(s.env, s.deps, post);
  s.set('EXPIRED');
  assert.deepEqual(await prepareVideoChildren(s.env, s.deps, post), {1: 'video-2'});
});

test('a missing mp4 on Pages stops before any container', async () => {
  const s = setup({mp4: false});
  await assert.rejects(prepareVideoChildren(s.env, s.deps, post), /indisponível/);
  assert.equal(s.calls.length, 0);
});

test('readiness waits for FINISHED, gives the day up while processing, and fails on ERROR', async () => {
  const sleep = async () => {};
  const s = setup({status: 'FINISHED'});
  assert.equal(await videoChildrenReady({1: 'a'}, s.deps, {sleep}), true);
  s.set('IN_PROGRESS');
  assert.equal(await videoChildrenReady({1: 'a'}, s.deps, {tries: 3, sleep}), false);
  s.set('ERROR');
  await assert.rejects(videoChildrenReady({1: 'a'}, s.deps, {sleep}), /ERROR/);
});

test('carousel items reuse prepared videos and create images with tags on the first image only', () => {
  const tag = {user_tags: '[{"username":"parceiro","x":0.5,"y":0.5}]'};
  assert.deepEqual(carouselItem(post, 1, base, tag, {1: 'video-1'}), {reuse: 'video-1'});
  assert.deepEqual(carouselItem(post, 2, base, tag, {1: 'video-1'}).params, {image_url: base + '/como-servir/2.jpg', is_carousel_item: 'true', ...tag});
  assert.deepEqual(carouselItem(post, 3, base, tag, {1: 'video-1'}).params, {image_url: base + '/como-servir/3.jpg', is_carousel_item: 'true'});
  const still = {id: 'still', slides: [{}, {}]};
  assert.deepEqual(carouselItem(still, 1, base, tag).params, {image_url: base + '/still/1.jpg', is_carousel_item: 'true', ...tag});
});

test('the prepared state is cleared after publishing', async () => {
  const s = setup({status: 'IN_PROGRESS'});
  await prepareVideoChildren(s.env, s.deps, post);
  assert.ok(s.map.has('carousel-video:como-servir'));
  await forgetVideoChildren(s.env, post);
  assert.equal(s.map.has('carousel-video:como-servir'), false);
});
