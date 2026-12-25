import { useEffect, useRef, useState } from 'react';
import { fetchLiveWorkout } from '../../lib/fetchLiveWorkout';
import styles from './GymCard.module.css';

const LIVE_POLL_MS = 5_000;
const IDLE_POLL_MS = 15_000;
// Without news for this long, a workout can't be called live.
const LIVE_FOR_MS = 60 * 60 * 1000;

// Fewer weeks beside a live set, so the squares stay readable on a phone.
const WEEKS = 16;
const LIVE_WEEKS = 8;
const SLIDES = ['Calendar', 'Best lifts'];
const SUFFIX = { reps: '', seconds: ' s', minutes: ' min' };

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

const parseKey = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

function describeDay(key) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === dateKey(new Date())) return 'today';
  if (key === dateKey(yesterday)) return 'yesterday';
  const isThisYear = key.slice(0, 4) === String(new Date().getFullYear());
  return parseKey(key).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: isThisYear ? undefined : 'numeric',
  });
}

const monthName = (key, year) => parseKey(key).toLocaleDateString('en-US', { month: 'short', year });

/** The months with enough weeks to fit a name above them, and the column each starts in. */
function monthLabels(days) {
  const weeks = days.filter((_, index) => index % 7 === 0);
  const starts = weeks.flatMap((key, week) =>
    week === 0 || key.slice(0, 7) !== weeks[week - 1].slice(0, 7) ? [week] : [],
  );
  return starts
    .map((week, index) => ({ week, span: (starts[index + 1] ?? weeks.length) - week }))
    .filter(({ span }) => span >= 3)
    .map(({ week, span }) => ({ name: monthName(weeks[week]), column: `${week + 1} / span ${span}` }));
}

/** Every day from the Monday `weeks - 1` weeks ago through today. */
function recentDays(weeks, today) {
  const day = parseKey(today);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7) - (weeks - 1) * 7);
  const keys = [];
  while (dateKey(day) <= today) {
    keys.push(dateKey(day));
    day.setDate(day.getDate() + 1);
  }
  return keys;
}

/** Polls while the tab is visible: faster during a workout. */
function useLiveWorkout() {
  // `data` is undefined until the first answer, and null when nothing is shared.
  const [state, setState] = useState({ data: undefined, hasFailed: false });

  useEffect(() => {
    let timer;
    let loadedAt = 0;
    // Only the newest request counts, so a slow one can't bring old data back.
    let newest = 0;

    async function load() {
      clearTimeout(timer);
      const request = ++newest;
      let isLive = false;
      try {
        const data = await fetchLiveWorkout();
        if (request !== newest) return;
        setState({ data, hasFailed: false });
        loadedAt = Date.now();
        isLive = Boolean(data?.live);
      } catch (error) {
        if (request !== newest) return;
        // Keep what is shown, but nothing can stay live without news.
        const isOld = Date.now() - loadedAt > LIVE_FOR_MS;
        setState(({ data }) => {
          if (data === undefined && error.isUnavailable) return { data: null, hasFailed: true };
          return { data: data && isOld ? { ...data, live: null } : data, hasFailed: true };
        });
      }
      if (!document.hidden) timer = setTimeout(load, isLive ? LIVE_POLL_MS : IDLE_POLL_MS);
    }

    const onVisibility = () => (document.hidden ? clearTimeout(timer) : load());
    document.addEventListener('visibilitychange', onVisibility);
    load();
    return () => {
      newest += 1;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return state;
}

function GymCard() {
  const { data, hasFailed } = useLiveWorkout();

  // Every state is as tall as the finished card, so the page never jumps.
  if (!data || (!data.live && !data.last)) {
    const isLoading = data === undefined && !hasFailed;
    const message = data === undefined ? 'My workouts can’t load right now.' : 'Gym card coming soon!';
    return (
      <article
        className={`${styles.card} ${styles.empty}`}
        aria-label="Gym"
        aria-busy={isLoading}
      >
        {!isLoading && <p className={styles.soon}>{message}</p>}
      </article>
    );
  }

  const { live, last, days, lifts, unit } = data;
  const hasLifts = lifts.length > 0;
  const calendar = <Calendar live={live} last={last} days={days} unit={unit} />;

  return (
    <article className={`${styles.card} ${live ? styles.isLive : ''}`} aria-label="Gym">
      {hasLifts ? (
        <Carousel>
          {calendar}
          <BestLifts lifts={lifts} unit={unit} />
        </Carousel>
      ) : (
        <div className={styles.slide}>{calendar}</div>
      )}
    </article>
  );
}

/** Slides move by swiping, or with the buttons below them. */
function Carousel({ children }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const { scrollLeft, clientWidth } = track.current;
    if (clientWidth) setIndex(Math.round(scrollLeft / clientWidth));
  };
  const goTo = (next) => {
    const { matches } = window.matchMedia('(prefers-reduced-motion: reduce)');
    track.current.scrollTo({
      left: next * track.current.clientWidth,
      behavior: matches ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <div
        ref={track}
        className={styles.track}
        role="group"
        aria-label="Calendar and best lifts"
        tabIndex={0}
        onScroll={onScroll}
      >
        {children.map((slide, slideIndex) => (
          <div key={SLIDES[slideIndex]} className={styles.slide}>
            {slide}
          </div>
        ))}
      </div>
      <div className={styles.nav}>
        {SLIDES.map((name, slideIndex) => (
          <button
            key={name}
            type="button"
            className={styles.navButton}
            aria-pressed={slideIndex === index}
            onClick={() => goTo(slideIndex)}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

function Calendar({ live, last, days, unit }) {
  // The phone can already be on a later day than the visitor.
  const today = [dateKey(new Date()), live?.date, last?.date].reduce((a, b) => (b > a ? b : a));
  const weeks = live ? LIVE_WEEKS : WEEKS;
  const shown = recentDays(weeks, today);
  const trained = new Set(live ? [...days, live.date] : days);
  const count = shown.filter((key) => trained.has(key)).length;

  return (
    <>
      <div className={styles.head}>
        {live ? (
          <h3 className={`${styles.title} ${styles.live}`}>
            <span className={styles.dot} aria-hidden="true" />
            Currently training
          </h3>
        ) : (
          <div className={styles.count}>
            <h3 className={styles.title}>Gym</h3>
            <span className={styles.muted}>{plural(count, 'day')} in {weeks} weeks</span>
          </div>
        )}
        <span className={styles.muted}>{monthName(today, 'numeric')}</span>
      </div>
      <div className={live ? styles.split : styles.whole}>
        <div
          className={styles.calendar}
          role="img"
          aria-label={`Trained on ${plural(count, 'day')} in the last ${weeks} weeks`}
          style={{ '--weeks': weeks }}
        >
          {monthLabels(shown).map(({ name, column }) => (
            <span key={column} className={styles.month} style={{ gridColumn: column }}>
              {name}
            </span>
          ))}
          {shown.map((key, index) => (
            <span
              key={key}
              style={{ gridRow: (index % 7) + 2, gridColumn: Math.floor(index / 7) + 1 }}
              className={
                key === live?.date ? styles.now : trained.has(key) ? styles.trained : styles.day
              }
            />
          ))}
        </div>
        {live && <LiveSet live={live} unit={unit} />}
      </div>
      <div className={styles.foot}>
        {!live && last && <p className={styles.muted}>Last workout: {describeDay(last.date)}</p>}
        <p className={styles.muted}>
          Tracked with <strong>Bakal</strong>
        </p>
      </div>
    </>
  );
}

function LiveSet({ live, unit }) {
  const { exercise, next, done } = live;
  // Counts sets that landed, but not ones that were removed.
  const [landed, setLanded] = useState({ done, count: 0 });
  if (done !== landed.done) {
    setLanded({ done, count: done > landed.done ? landed.count + 1 : landed.count });
  }

  if (!exercise) {
    return (
      <div className={styles.set}>
        <p className={styles.muted}>{next ? 'Starting with' : 'Just started'}</p>
        {next && <p className={styles.name}>{next}</p>}
      </div>
    );
  }

  const { set, measure, gain } = exercise;
  const suffix = measure === 'reps' && set.weight === null ? (set.amount === 1 ? ' rep' : ' reps') : SUFFIX[measure];
  return (
    <div className={styles.set}>
      <p className={styles.name}>{exercise.name}</p>
      {/* A new key replays the animation when a set lands. */}
      <p key={landed.count} className={styles.value}>
        {set.weight !== null && (
          <>
            <span>
              {set.weight} <small>{unit}</small>
            </span>{' '}
          </>
        )}
        <span>
          {set.weight !== null && <small>× </small>}
          {set.amount}
          {suffix && <small>{suffix}</small>}
        </span>
      </p>
      <p className={styles.muted}>
        Set {exercise.done} of {exercise.planned}
      </p>
      {gain !== null && (
        <p className={styles.gain}>
          New best, up{' '}
          <span>
            {gain} {unit}
          </span>
        </p>
      )}
      {next && <p className={styles.next}>Next: {next}</p>}
    </div>
  );
}

function BestLifts({ lifts, unit }) {
  const heaviest = Math.max(...lifts.map(({ best }) => best));
  const percent = (weight) => `${(weight / heaviest) * 100}%`;

  return (
    <>
      <div className={styles.head}>
        <h3 className={styles.title}>Best lifts</h3>
        <span className={styles.muted}>First to best weight</span>
      </div>
      <ul className={styles.lifts}>
        {lifts.map(({ name, first, best }, index) => (
          <li key={index} className={styles.lift}>
            <span className={styles.liftName}>{name}</span>
            <span className={styles.best}>
              {best > first && <small>{first} → </small>}
              {best} {unit}
            </span>
            <span className={styles.bar} aria-hidden="true">
              <span className={styles.first} style={{ width: percent(first) }} />
              <span className={styles.added} style={{ width: percent(best - first) }} />
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default GymCard;
