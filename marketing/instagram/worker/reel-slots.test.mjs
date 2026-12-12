import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {reelSlotPhase, slotStart, SLOT_UTC_HOURS, isSlotCronHour} from './reel-slots.mjs';

const reel = {id: 'r', slot: '2026-12-16T12:00'};

test('slot phases follow the Manaus clock', () => {
  assert.equal(slotStart(reel), Date.parse('2026-12-16T16:00:00Z'));
  assert.equal(reelSlotPhase(reel, new Date('2026-12-16T15:25:00Z')), null);
  assert.equal(reelSlotPhase(reel, new Date('2026-12-16T15:30:00Z')), 'prep');
  assert.equal(reelSlotPhase(reel, new Date('2026-12-16T15:55:00Z')), 'prep');
  assert.equal(reelSlotPhase(reel, new Date('2026-12-16T16:00:00Z')), 'publish');
  assert.equal(reelSlotPhase(reel, new Date('2026-12-16T16:55:00Z')), 'publish');
  assert.equal(reelSlotPhase(reel, new Date('2026-12-16T17:00:00Z')), 'past');
  assert.equal(reelSlotPhase(reel, new Date('2026-12-17T15:00:00Z')), 'past');
  assert.equal(reelSlotPhase({id: 'x'}, new Date('2026-12-16T16:00:00Z')), null);
  assert.throws(() => slotStart({id: 'x', slot: '2026-12-16 12:00'}), /slot inválido/);
});

test('slot cron hours never overlap the morning Stories and feed hours', () => {
  for (const h of [11, 12, 13]) assert.equal(isSlotCronHour(new Date(Date.UTC(2026, 11, 16, h, 0))), false);
  for (const h of SLOT_UTC_HOURS) assert.equal(isSlotCronHour(new Date(Date.UTC(2026, 11, 16, h, 0))), true);
});

test('every scheduled Reel is covered by the cron and by the slot hours', async () => {
  const toml = await readFile(new URL('./wrangler.toml', import.meta.url), 'utf8');
  const cronHours = /crons = \["\*\/5 ([\d,]+) \* \* \*"\]/.exec(toml)[1].split(',').map(Number);
  for (const h of SLOT_UTC_HOURS) assert.ok(cronHours.includes(h), 'cron sem a hora ' + h);
  const reels = JSON.parse(await readFile(new URL('../reels-calendar.json', import.meta.url), 'utf8'));
  for (const p of reels.posts.filter(p => p.slot)) {
    const start = new Date(slotStart(p));
    assert.ok(SLOT_UTC_HOURS.includes(start.getUTCHours()), p.id + ': hora do slot fora das horas do cron');
    assert.ok(SLOT_UTC_HOURS.includes(new Date(start - 30 * 6e4).getUTCHours()), p.id + ': preparação fora das horas do cron');
  }
});

test('the morning-only guard keeps its one exception narrow', async () => {
  const source = await readFile(new URL('./index.mjs', import.meta.url), 'utf8');
  assert.ok(source.includes("opts.slotPost&&reelSlotPhase(opts.slotPost,new Date())==='publish'"));
  const handler = source.slice(source.indexOf('async scheduled(event, env)'));
  assert.ok(handler.indexOf('isSlotCronHour(now)') < handler.indexOf('isMorningPublicationTime(new Date())'));
  assert.ok(source.includes('reels.posts.filter(p => !p.slot)'));
});
