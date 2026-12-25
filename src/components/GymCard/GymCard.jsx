import { useEffect, useState } from 'react';
import { fetchLiveWorkout } from '../../lib/fetchLiveWorkout';
import styles from './GymCard.module.css';

const LIVE_POLL_MS = 5_000;
const IDLE_POLL_MS = 15_000;
// Without news for this long, a workout can't be called live.
const LIVE_FOR_MS = 60 * 60 * 1000;

const SUFFIX = { reps: '', seconds: ' s', minutes: ' min' };

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

function describeSet({ weight, amount }, measure, unit) {
  if (weight !== null) return `${weight} ${unit} × ${amount}${SUFFIX[measure]}`;
  return measure === 'reps' ? plural(amount, 'rep') : `${amount}${SUFFIX[measure]}`;
}

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

function describeDay(key) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === dateKey(new Date())) return 'Today';
  if (key === dateKey(yesterday)) return 'Yesterday';
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/** Polls while the tab is visible: faster during a workout. */
function useLiveWorkout() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    let timer;
    let loadedAt = 0;

    async function load() {
      clearTimeout(timer);
      let isLive = false;
      try {
        const next = await fetchLiveWorkout();
        if (!isMounted) return;
        setData(next);
        loadedAt = Date.now();
        isLive = Boolean(next?.live);
      } catch {
        // Keep what is shown. A failed first load leaves the placeholder.
        if (!isMounted) return;
        if (Date.now() - loadedAt > LIVE_FOR_MS) {
          setData((current) => current && { ...current, live: null });
        }
      }
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(load, isLive ? LIVE_POLL_MS : IDLE_POLL_MS);
    }

    const onVisibility = () => (document.hidden ? clearTimeout(timer) : load());
    document.addEventListener('visibilitychange', onVisibility);
    load();
    return () => {
      isMounted = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return data;
}

function GymCard() {
  const data = useLiveWorkout();

  // Nothing shared yet, so there is nothing true to show.
  if (!data || (!data.live && !data.last)) {
    return (
      <article className={`${styles.card} ${styles.empty}`}>
        <p className={styles.soon}>Gym card coming soon!</p>
      </article>
    );
  }

  const { live, last, streak, total, unit } = data;
  const streakDays = streak && streak.until >= dateKey(new Date()) ? streak.days : 0;

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <div className={styles.titleWrap}>
          <span className={styles.title}>Gym</span>
          <span className={styles.sub}>Logged in Bakal, my own app</span>
        </div>
        {live && (
          <span className={styles.pill}>
            <span className={styles.dot} aria-hidden="true" />
            Live
          </span>
        )}
      </div>

      {live ? <LiveWorkout live={live} unit={unit} /> : <LastWorkout last={last} />}

      <div className={styles.stats}>
        <div className={styles.stat}>
          <div className={styles.statLabel}>Streak</div>
          <div className={styles.statVal}>{plural(streakDays, 'day')}</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statLabel}>Workouts</div>
          <div className={styles.statVal}>{total}</div>
        </div>
      </div>
    </article>
  );
}

function LiveWorkout({ live, unit }) {
  const { exercise } = live;
  const left = exercise ? Math.max(0, exercise.planned - exercise.sets.length) : 0;
  const percent = live.planned ? Math.min(100, (live.done / live.planned) * 100) : 0;

  return (
    <div>
      <div className={styles.label}>Training now: {live.name}</div>
      {exercise && (
        <>
          <div className={styles.name}>{exercise.name}</div>
          <ul className={styles.sets}>
            {exercise.sets.map((set, index) => (
              <li key={index} className={styles.set}>
                {describeSet(set, exercise.measure, unit)}
              </li>
            ))}
            {left > 0 && <li className={styles.left}>{plural(left, 'set')} to go</li>}
          </ul>
        </>
      )}
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
      <div className={styles.meta}>
        {live.done} of {plural(live.planned, 'set')} done
      </div>
    </div>
  );
}

function LastWorkout({ last }) {
  return (
    <div>
      <div className={styles.label}>Last workout</div>
      <div className={styles.name}>{last.name}</div>
      <div className={styles.detail}>
        {describeDay(last.date)} · {plural(last.exercises, 'exercise')}, {plural(last.sets, 'set')}
      </div>
    </div>
  );
}

export default GymCard;
