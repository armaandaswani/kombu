// Weekly Reel in the afternoon (owner, 12/12/2026: "All the videos should be scheduled, once a week. It's ok
// to post a static image and a video on the same day, one at morning other in afternoon maybe. Study the best
// times to post and go with that"). It is the only exception to the morning-only rule (LEIA-ME, "Bloqueio de
// tarde/noite"); Stories, statics and every recovery stay in the morning.
// A Reel with `slot` ("YYYY-MM-DDTHH:00", Manaus) leaves the 09:00 queue. Its container is made in the 30
// minutes before the slot and it is published only inside that hour, by the real clock. It never reads or
// writes `last`, so the 09:00 statics of that day and of the next one are untouched. A slot that passes is
// never published late: the owner is warned once and the slot can be moved in reels-calendar.json.
// Slots are at 12:00 Manaus (15:30..16:55 UTC). Another hour needs SLOT_UTC_HOURS and the cron in wrangler.toml.
export const SLOT_UTC_HOURS = [15, 16];

export function slotStart(post) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):00$/.exec(post.slot || '');
  if (!m) throw Error('slot inválido em ' + post.id + ': use AAAA-MM-DDTHH:00 (hora de Manaus)');
  return Date.parse(`${m[1]}T${m[2]}:00:00-04:00`); // Manaus is UTC-4 all year
}

// 'prep' in the 30 minutes before, 'publish' inside the slot hour, 'past' after it, otherwise null.
export function reelSlotPhase(post, now) {
  if (!post.slot) return null;
  const start = slotStart(post), t = now.getTime();
  if (t >= start + 36e5) return 'past';
  if (t >= start) return 'publish';
  if (t >= start - 30 * 6e4) return 'prep';
  return null;
}

export const isSlotCronHour = now => SLOT_UTC_HOURS.includes(now.getUTCHours());
