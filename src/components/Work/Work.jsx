import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './Work.module.css';

const PROJECTS = [
  {
    title: 'Ssentif',
    label: 'Ssentif — app preview',
    url: null,
    featured: true,
    stack: ['React Native', 'TypeScript', 'Node/Express', 'PostgreSQL', 'SQLite', 'Expo'],
    points: [
      <>
        Offline-first iOS workout logger. A driver-agnostic <code>DbClient</code> interface runs
        against on-device SQLite in production and an in-memory adapter in tests, so an 89-test suite
        needs no simulator or device.
      </>,
      'Node/Express + TypeScript sync API reconciles offline edits against managed PostgreSQL with server-enforced, timestamp-based conflict resolution.',
      'Gesture-driven React Native UI — swipe-to-complete, haptics, profiled at 60fps — built from a lint-enforced Figma design system and shipped via Expo Go.',
    ],
  },
  {
    title: 'menYOU',
    label: 'menYOU — preview',
    url: 'menyou.onrender.com',
    stack: ['Java 17', 'Jersey (JAX-RS)', 'PostgreSQL', 'React 18', 'Docker', 'Render'],
    points: [
      'Full-stack, restaurant-first calorie-tracking web app built solo: a Jersey (JAX-RS) REST API on embedded Tomcat with HikariCP pooling, packaged as an executable fat JAR.',
      'Managed PostgreSQL with a portable JDBC schema executor and idempotent seeding across 1,401 menu items from 7 national chains.',
      'Containerized with Docker and deployed to Render, serving a React 18 + Vite frontend — covered by a 55-test JUnit 5 suite.',
    ],
  },
  {
    title: 'This portfolio',
    label: 'site preview',
    url: 'jhonmilonunez.vercel.app',
    sage: true,
    stack: ['React', 'JavaScript', 'Riot Games API'],
    points: [
      'A calm, responsive one-page portfolio built in React.',
      'Pulls my live Teamfight Tactics rank from the Riot Games API — a small demo of consuming a third-party REST API with dynamic rendering.',
    ],
  },
];

const CYCLE_MS = 60000;
const SWIPE_PX = 40;

// Position of slide `i` relative to the active index `ref`, on the 3-item ring: -1, 0, or 1.
function relPos(i, ref) {
  let d = i - ref;
  if (d === 2) d = -1;
  else if (d === -2) d = 1;
  return d;
}

function Work() {
  const [index, setIndex] = useState(0);
  const [wrapId, setWrapId] = useState(null);
  const [dragPx, setDragPx] = useState(0);
  const [dragging, setDragging] = useState(false);

  const prevIndexRef = useRef(0);
  const touchXRef = useRef(null);

  const select = useCallback((updater) => {
    const count = PROJECTS.length;
    setIndex((prev) => {
      const raw = typeof updater === 'function' ? updater(prev) : updater;
      return ((raw % count) + count) % count;
    });
  }, []);

  const next = useCallback(() => select((i) => i + 1), [select]);
  const prev = useCallback(() => select((i) => i - 1), [select]);

  // Auto-advance: one timeout per slide, reset whenever the slide changes (so
  // manual nav also restarts the 60s). The gauge is a pure CSS animation.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % PROJECTS.length), CYCLE_MS);
    return () => clearTimeout(t);
  }, [index]);

  // On each change, exactly one card swaps sides (e.g. left -> right). Slide the
  // other two; crossfade that one instead. Flag it before paint, clear next frame.
  useLayoutEffect(() => {
    const prevIndex = prevIndexRef.current;
    prevIndexRef.current = index;
    if (prevIndex === index) return undefined;

    const jumped = PROJECTS.findIndex(
      (_, i) => Math.abs(relPos(i, index) - relPos(i, prevIndex)) > 1,
    );
    if (jumped === -1) return undefined;

    setWrapId(jumped);
    const raf = requestAnimationFrame(() => setWrapId(null));
    return () => cancelAnimationFrame(raf);
  }, [index]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowLeft') prev();
      else if (event.key === 'ArrowRight') next();
    },
    [next, prev],
  );

  const handleTouchStart = useCallback((event) => {
    touchXRef.current = event.touches[0].clientX;
    setDragging(true);
  }, []);

  const handleTouchMove = useCallback((event) => {
    if (touchXRef.current == null) return;
    setDragPx(event.touches[0].clientX - touchXRef.current);
  }, []);

  const handleTouchEnd = useCallback(
    (event) => {
      const start = touchXRef.current;
      touchXRef.current = null;
      setDragging(false);
      setDragPx(0);
      if (start == null) return;
      const delta = event.changedTouches[0].clientX - start;
      if (delta > SWIPE_PX) prev();
      else if (delta < -SWIPE_PX) next();
    },
    [next, prev],
  );

  return (
    <section id="work" className={styles.work}>
      <div className={styles.inner}>
        <div className={styles.intro} data-reveal="">
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>Selected work</span>
          </div>
          <h2 className={styles.heading}>A few things I&apos;ve built.</h2>
        </div>

        <div
          className={styles.carousel}
          data-reveal=""
          role="group"
          aria-roledescription="carousel"
          aria-label="Projects"
          onKeyDown={handleKeyDown}
        >
          <div
            className={`${styles.viewport} ${dragging ? styles.dragging : ''}`}
            style={{ '--drag': `${dragPx}px` }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {PROJECTS.map((project, i) => {
              const rel = relPos(i, index);
              const isCenter = rel === 0;
              const posClass =
                rel === 0
                  ? styles.slideCenter
                  : rel < 0
                    ? styles.slideLeft
                    : styles.slideRight;

              return (
                <article
                  key={project.title}
                  className={`${styles.slide} ${posClass} ${wrapId === i ? styles.slideWrap : ''}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${PROJECTS.length}: ${project.title}`}
                  aria-hidden={isCenter ? undefined : 'true'}
                  onClick={isCenter ? undefined : rel < 0 ? prev : next}
                >
                  <div className={`${styles.preview} ${project.sage ? styles.previewSage : ''}`}>
                    <div className={styles.previewTex} aria-hidden="true" />
                    <div className={styles.previewLabel}>
                      <span>{project.label}</span>
                    </div>
                  </div>

                  <div className={styles.body}>
                    {project.featured && <span className={styles.featPill}>Featured project</span>}
                    <h3
                      className={`${styles.slideTitle} ${project.url ? '' : styles.slideTitleGap}`}
                    >
                      {project.title}
                    </h3>
                    {project.url && <div className={styles.urlLine}>{project.url}</div>}
                    <div className={styles.tags}>
                      {project.stack.map((tech, t) => (
                        <span
                          key={tech}
                          className={`${styles.tag} ${t % 2 === 0 ? styles.tagAccent : styles.tagAccent2}`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <ul className={styles.points}>
                      {project.points.map((point, p) => (
                        <li key={p}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.dots}>
            {PROJECTS.map((project, i) => (
              <button
                key={project.title}
                type="button"
                className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
                onClick={() => select(i)}
                aria-label={`Go to ${project.title}`}
                aria-current={i === index ? 'true' : undefined}
              >
                {i === index && (
                  <span key={index} className={styles.dotFill} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Work;
