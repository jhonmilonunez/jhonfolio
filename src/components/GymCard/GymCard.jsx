import { useEffect, useRef, useState } from 'react';
import { fetchLiveWorkout } from '../../lib/fetchLiveWorkout';
import styles from './GymCard.module.css';

const LIVE_POLL_MS = 5_000;
const IDLE_POLL_MS = 15_000;
// Without news for this long, a workout can't be called live.
const LIVE_FOR_MS = 60 * 60 * 1000;

const SLIDES = ['Calendar', 'Best lifts'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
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

const formatDate = (key, options) => parseKey(key).toLocaleDateString('en-US', options);

/** The first day of the month `offset` months from the one `key` is in. */
function monthStart(key, offset) {
  const day = parseKey(key);
  return dateKey(new Date(day.getFullYear(), day.getMonth() + offset, 1));
}

/** Every day of the month that starts on `start`. */
function daysOf(start) {
  const day = parseKey(start);
  const count = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
  return Array.from({ length: count }, (_, index) => `${start.slice(0, 8)}${String(index + 1).padStart(2, '0')}`);
}

function amountSuffix({ weight, amount }, measure) {
  if (measure !== 'reps') return SUFFIX[measure];
  if (weight !== null) return '';
  return amount === 1 ? ' rep' : ' reps';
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
  // Months back from the current one. The app shares this month and the one before.
  const [offset, setOffset] = useState(0);
  const [openDate, setOpenDate] = useState(null);
  // The day to focus again after closing its workout.
  const [returnTo, setReturnTo] = useState(null);

  // The phone can already be on a later day than the visitor.
  const today = [dateKey(new Date()), live?.date, last].reduce((a, b) => (b > a ? b : a));
  const start = monthStart(today, offset);
  const shown = daysOf(start);
  const workouts = new Map(days.map((day) => [day.date, day]));
  const count = shown.filter((key) => workouts.has(key) || key === live?.date).length;

  const goTo = (next) => {
    setOffset(next);
    setReturnTo(null);
  };
  const open = (key) => {
    setOpenDate(key);
    setReturnTo(key);
  };

  // Deleted in the app while it was open here.
  if (openDate && !workouts.has(openDate)) setOpenDate(null);
  if (workouts.has(openDate)) {
    return <Workout day={workouts.get(openDate)} unit={unit} onClose={() => setOpenDate(null)} />;
  }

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
            <span className={styles.muted}>{plural(count, 'day')}</span>
          </div>
        )}
        <div className={styles.months}>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Previous month"
            disabled={offset === -1}
            onClick={() => goTo(-1)}
          >
            ‹
          </button>
          <span className={styles.monthName} aria-live="polite">
            {formatDate(start, { month: 'short', year: 'numeric' })}
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Next month"
            disabled={offset === 0}
            onClick={() => goTo(0)}
          >
            ›
          </button>
        </div>
      </div>
      <div className={live ? styles.split : styles.whole}>
        <div className={styles.calendar}>
          {WEEKDAYS.map((name) => (
            <abbr key={name} className={styles.weekday} title={name} aria-hidden="true">
              {name[0]}
            </abbr>
          ))}
          {shown.map((key, index) => {
            const isLive = key === live?.date;
            const style = index === 0 ? { gridColumn: ((parseKey(key).getDay() + 6) % 7) + 1 } : undefined;
            const className = [
              styles.day,
              workouts.has(key) && styles.trained,
              key === today && styles.today,
              isLive && styles.now,
            ]
              .filter(Boolean)
              .join(' ');
            return workouts.has(key) ? (
              <button
                key={key}
                type="button"
                className={className}
                style={style}
                autoFocus={key === returnTo}
                aria-label={`See the workout from ${formatDate(key, { weekday: 'long', month: 'long', day: 'numeric' })}`}
                onClick={() => open(key)}
              >
                {index + 1}
              </button>
            ) : (
              <span key={key} className={className} style={style}>
                {index + 1}
              </span>
            );
          })}
        </div>
        {live && <LiveSet live={live} unit={unit} />}
      </div>
      <div className={styles.foot}>
        {!live && last && (
          <p className={styles.muted}>
            Last workout:{' '}
            {workouts.has(last) ? (
              <button
                type="button"
                className={styles.link}
                onClick={() => {
                  goTo(last < monthStart(today, 0) ? -1 : 0);
                  open(last);
                }}
              >
                {describeDay(last)}
              </button>
            ) : (
              describeDay(last)
            )}
          </p>
        )}
        <p className={styles.muted}>
          Tracked with <strong>Bakal</strong>
        </p>
      </div>
    </>
  );
}

/** One day's workout, in place of the calendar. */
function Workout({ day, unit, onClose }) {
  const title = formatDate(day.date, { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <>
      <div className={styles.head}>
        <h3 className={styles.title}>{title}</h3>
        <button type="button" className={styles.link} autoFocus onClick={onClose}>
          Back to calendar
        </button>
      </div>
      <ul className={styles.workout} tabIndex={0} aria-label={`Workout on ${title}`}>
        {day.exercises.map(({ name, measure, sets, best }, index) => (
          <li key={index} className={styles.exercise}>
            <span className={styles.exerciseName}>{name}</span>
            <span className={styles.result}>
              <small>{plural(sets, 'set')}, best </small>
              <span>
                {best.weight !== null && `${best.weight} ${unit} × `}
                {best.amount}
                {amountSuffix(best, measure)}
              </span>
            </span>
          </li>
        ))}
      </ul>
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
  const suffix = amountSuffix(set, measure);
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
