// Fixed dates (owner, 09/12/2026: a special date goes out on its own day).
// The feed queue has no dates (see index.mjs): a morning that publishes nothing pushes every later post by
// one day, as on 11/12/2026 when the token was lost. A post listed in fixed-dates.json ({id: "YYYY-MM-DD",
// Manaus day}) leaves that order: it goes out only on its day, ahead of reels and of the queue, and is never
// published after the day has passed (the owner is warned instead). Undated posts keep the queue order and
// skip over a fixed post whose day has not come yet.
export function pickPost(queue, published, today, fixed = {}) {
  const pending = queue.filter(p => !published.has(p.id));
  const missed = pending.filter(p => fixed[p.id] && fixed[p.id] < today);
  const waiting = pending.filter(p => fixed[p.id] && fixed[p.id] > today);
  const post = pending.find(p => fixed[p.id] === today) || pending.find(p => !fixed[p.id]) || null;
  return {post, missed, waiting};
}
