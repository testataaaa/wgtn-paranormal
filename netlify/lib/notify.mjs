// Sends push alerts through ntfy (https://ntfy.sh). Subscribers use the free ntfy app.
import { KINDS, DIRECTION_WORDS } from './kinds.mjs';

const TAGS = { ghosts: 'ghost', creatures: 'skull', ufo: 'flying_saucer', other: 'crystal_ball' };

const timeFmt = new Intl.DateTimeFormat('en-NZ', {
  timeZone: 'Pacific/Auckland', weekday: 'short', hour: 'numeric', minute: '2-digit',
});

export async function notify(s, photo) {
  const base = (process.env.NTFY_TOPIC || '').trim();
  if (!base) return;
  const server = (process.env.NTFY_SERVER || 'https://ntfy.sh').trim().replace(/\/$/, '');
  const site = (process.env.SITE_URL || process.env.URL || '').trim().replace(/\/$/, '');
  const k = KINDS[s.kind] || KINDS.other;

  const title = `${k.name}${s.count_est > 1 ? ` (${s.count_est})` : ''}${s.place ? ` - ${s.place}` : ''}`;
  const lines = [`Seen ${timeFmt.format(new Date(s.sighted_at))}`];
  if (s.direction) lines.push(s.direction === 'Vanished' ? 'Vanished on the spot' : `Went ${DIRECTION_WORDS[s.direction]}`);
  if (s.happenings?.length) lines.push(s.happenings.join(', '));
  if (s.witnesses === 'yes') lines.push('Other witnesses present');
  if (s.notes) lines.push(s.notes.length > 160 ? `${s.notes.slice(0, 157)}...` : s.notes);
  if (s.in_danger) lines.push('Reporter says someone was hurt or in danger. Emergencies: 111');

  const payload = {
    title,
    message: lines.join('\n'),
    tags: [TAGS[k.group] || 'crystal_ball'],
    priority: s.in_danger ? 5 : 3,
    ...(site ? { click: `${site}/#s-${s.id}` } : {}),
    ...(photo ? { attach: photo, filename: 'sighting.jpg' } : {}),
  };
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.NTFY_TOKEN) headers.Authorization = `Bearer ${process.env.NTFY_TOKEN}`;

  // Every sighting goes to the main topic and to its category topic (ghosts, creatures, ufo, other).
  const topics = [base, `${base}-${k.group}`];
  await Promise.all(topics.map((topic) =>
    fetch(server, {
      method: 'POST', headers, body: JSON.stringify({ topic, ...payload }),
      signal: AbortSignal.timeout(6000),
    }).then((r) => { if (!r.ok) console.error('ntfy', topic, r.status); })
      .catch((e) => console.error('ntfy', topic, e.message)),
  ));
}
