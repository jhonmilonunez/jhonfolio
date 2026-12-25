import { createHash, timingSafeEqual } from 'node:crypto';

// The Bakal app sends its latest state here, and the gym card reads it. Only the newest snapshot is
// kept, in the Redis database connected to this project on Vercel.

const STORE_KEY = 'bakal:live-workout';
const KEEP_SECONDS = 60 * 60 * 24 * 30;
// A workout with no news for this long was probably left open, so it stops showing as live.
const LIVE_FOR_MS = 60 * 60 * 1000;
const MIN_KEY_LENGTH = 16;
const MAX_BODY_LENGTH = 10_000;
// Shorter than the app waits, so a slow save can't land after the app has moved on.
const STORE_TIMEOUT_MS = 5_000;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const store = {
    url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN,
  };
  const key = process.env.LIVE_WORKOUT_KEY ?? '';
  if (!store.url || !store.token || key.length < MIN_KEY_LENGTH) {
    return res.status(503).json({ error: 'Live workouts are not set up.' });
  }

  try {
    if (req.method === 'GET') return await read(res, store);

    if (req.method !== 'POST' && req.method !== 'DELETE') {
      res.setHeader('Allow', 'GET, POST, DELETE');
      return res.status(405).json({ error: 'Method not allowed.' });
    }
    if (!isSameKey(req.headers.authorization, `Bearer ${key}`)) {
      return res.status(401).json({ error: 'Wrong key.' });
    }
    if (req.method === 'DELETE') {
      await redis(store, ['DEL', STORE_KEY]);
      return res.status(200).json({ ok: true });
    }

    const snapshot = parseSnapshot(req.body);
    if (!snapshot) return res.status(400).json({ error: 'Invalid workout.' });
    const value = JSON.stringify({ ...snapshot, receivedAt: Date.now() });
    await redis(store, ['SET', STORE_KEY, value, 'EX', KEEP_SECONDS]);
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error.message);
    return res.status(502).json({ error: 'Live workouts unavailable.' });
  }
}

async function read(res, store) {
  const saved = await redis(store, ['GET', STORE_KEY]);
  if (!saved) return res.status(200).json(null);

  const { receivedAt, ...snapshot } = JSON.parse(saved);
  if (Date.now() - receivedAt > LIVE_FOR_MS) snapshot.live = null;
  // Shared by every visitor, so many open tabs still cost one read every few seconds.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=5');
  return res.status(200).json(snapshot);
}

async function redis({ url, token }, command) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Redis ${command[0]} failed with ${response.status}`);
  return (await response.json()).result;
}

function isSameKey(given, expected) {
  const hash = (text) => createHash('sha256').update(text).digest();
  return timingSafeEqual(hash(String(given ?? '')), hash(expected));
}

/* Copies only the fields the card shows, so nothing else can ever become public. */

const isText = (value) => typeof value === 'string' && value.length > 0 && value.length <= 200;
const isCount = (value) => Number.isInteger(value) && value >= 0 && value <= 100_000;
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isWeight = (value) =>
  value === null || (Number.isFinite(value) && value >= 0 && value <= 10_000);

function parseSnapshot(body) {
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > MAX_BODY_LENGTH) return null;
  const { live, last, streak, total, unit } = body;
  if (!isCount(total) || (unit !== 'lb' && unit !== 'kg')) return null;

  const result = { live: null, last: null, streak: null, total, unit };
  if (live) {
    const { name, done, planned, exercise } = live;
    if (!isText(name) || !isCount(done) || !isCount(planned)) return null;
    result.live = { name, done, planned, exercise: null };
    if (exercise) {
      const { sets, measure } = exercise;
      if (!isText(exercise.name) || !isCount(exercise.planned)) return null;
      if (!['reps', 'seconds', 'minutes'].includes(measure)) return null;
      if (!Array.isArray(sets) || sets.length > 100) return null;
      if (!sets.every((set) => set && isWeight(set.weight) && isCount(set.amount))) return null;
      result.live.exercise = {
        name: exercise.name,
        measure,
        planned: exercise.planned,
        sets: sets.map(({ weight, amount }) => ({ weight, amount })),
      };
    }
  }
  if (last) {
    const { name, date, exercises, sets } = last;
    if (!isText(name) || !isDate(date) || !isCount(exercises) || !isCount(sets)) return null;
    result.last = { name, date, exercises, sets };
  }
  if (streak) {
    if (!isCount(streak.days) || !isDate(streak.until)) return null;
    result.streak = { days: streak.days, until: streak.until };
  }
  return result;
}
