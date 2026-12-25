import { createHash, timingSafeEqual } from 'node:crypto';

// The Bakal app sends its latest state here, and the gym card reads it. Only the newest snapshot is
// kept, in the Redis database connected to this project on Vercel.

const STORE_KEY = 'bakal:live-workout';
const KEEP_SECONDS = 60 * 60 * 24 * 30;
// A workout with no news for this long was probably left open, so it stops showing as live.
const LIVE_FOR_MS = 60 * 60 * 1000;
const MIN_KEY_LENGTH = 16;
const MAX_BODY_LENGTH = 250_000;
// A save makes two calls. Together they are shorter than the app waits, so a slow save can't land after the app has moved on.
const STORE_TIMEOUT_MS = 3_000;
// What the card shows: two months of workouts and four lifts.
const MAX_DAYS = 62;
const MAX_EXERCISES = 15;
const MAX_LIFTS = 4;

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
    // The app also sends when it is reopened. Without a change, that doesn't make a workout live again.
    const saved = JSON.parse((await redis(store, ['GET', STORE_KEY])) ?? 'null');
    const isSame = saved && JSON.stringify(saved.live) === JSON.stringify(snapshot.live);
    const liveAt = isSame ? saved.liveAt : Date.now();
    const value = JSON.stringify({ ...snapshot, liveAt });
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

  const { liveAt, ...snapshot } = JSON.parse(saved);
  // Also covers a missing time.
  if (!(Date.now() - liveAt <= LIVE_FOR_MS)) snapshot.live = null;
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
const isDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
};
const isWeight = (value) => Number.isFinite(value) && value >= 0 && value <= 10_000;

const isMeasure = (value) => ['reps', 'seconds', 'minutes'].includes(value);
const isSet = (set) =>
  Boolean(set) && (set.weight === null || isWeight(set.weight)) && isCount(set.amount);
const isDay = (day) =>
  Boolean(day) &&
  isDate(day.date) &&
  Array.isArray(day.exercises) &&
  day.exercises.length <= MAX_EXERCISES &&
  day.exercises.every(
    (exercise) =>
      exercise &&
      isText(exercise.name) &&
      isMeasure(exercise.measure) &&
      isCount(exercise.sets) &&
      isSet(exercise.best),
  );

function parseSnapshot(body) {
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > MAX_BODY_LENGTH) return null;
  const { live, last, days, lifts, unit } = body;
  if (unit !== 'lb' && unit !== 'kg') return null;
  if (!Array.isArray(days) || days.length > MAX_DAYS || !days.every(isDay)) return null;
  if (!Array.isArray(lifts) || lifts.length > MAX_LIFTS) return null;
  if (!lifts.every((lift) => lift && isText(lift.name) && isWeight(lift.first) && isWeight(lift.best))) {
    return null;
  }

  const result = {
    live: null,
    last: null,
    days: days.map(({ date, exercises }) => ({
      date,
      exercises: exercises.map(({ name, measure, sets, best }) => ({
        name,
        measure,
        sets,
        best: { weight: best.weight, amount: best.amount },
      })),
    })),
    lifts: lifts.map(({ name, first, best }) => ({ name, first, best })),
    unit,
  };
  if (live) {
    const { date, done, exercise, next } = live;
    if (!isDate(date) || !isCount(done)) return null;
    if (next !== null && !isText(next)) return null;
    result.live = { date, done, exercise: null, next };
    if (exercise) {
      const { set, measure, gain } = exercise;
      if (!isText(exercise.name) || !isCount(exercise.done) || !isCount(exercise.planned)) return null;
      if (!isMeasure(measure) || !isSet(set)) return null;
      if (gain !== null && !isWeight(gain)) return null;
      result.live.exercise = {
        name: exercise.name,
        measure,
        done: exercise.done,
        planned: exercise.planned,
        set: { weight: set.weight, amount: set.amount },
        gain,
      };
    }
  }
  if (last) {
    if (!isDate(last)) return null;
    result.last = last;
  }
  return result;
}
