import { useEffect, useRef, useState } from 'react';
import styles from './Hero.module.css';
import { RESUME_FILENAME, RESUME_URL } from '../../lib/resume';

// Proof points shown under the pitch. Facts only: each one is backed by the
// Experience or Projects sections below.
const PROOF = [
  { value: 'Barkada', label: 'Full-stack engineer, May 2026 – present' },
  { value: 'Web + mobile', label: 'React, React Native, Java, and Node' },
  { value: 'B.S. Computer Science', label: 'Binghamton University, Cybersecurity Track' },
];

const PHONE = '(max-width: 720px)';
const AUTO_MS = 4000;

// Desktop: three columns. Phones: a swipeable strip that also advances on its
// own and loops both ways. A copy of the last item sits before the first and a
// copy of the first after the last; landing on a copy jumps to the real item.
function ProofStrip() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const slides = [PROOF[PROOF.length - 1], ...PROOF, PROOF[0]];

  useEffect(() => {
    const el = ref.current;
    const mq = window.matchMedia(PHONE);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let settle;
    let timer;
    let touching = false;

    const width = () => el.clientWidth;
    const jump = (i) => el.scrollTo({ left: i * width(), behavior: 'instant' });
    const index = () => Math.round(el.scrollLeft / width());

    const onSettled = () => {
      const i = index();
      if (i === 0) jump(PROOF.length);
      else if (i === PROOF.length + 1) jump(1);
      setActive(((index() - 1) % PROOF.length + PROOF.length) % PROOF.length);
    };
    const onScroll = () => {
      clearTimeout(settle);
      settle = setTimeout(onSettled, 120);
    };
    const restart = () => {
      clearInterval(timer);
      if (!mq.matches || still.matches) return;
      timer = setInterval(() => {
        if (touching || document.hidden) return;
        el.scrollTo({ left: (index() + 1) * width(), behavior: 'smooth' });
      }, AUTO_MS);
    };
    const onTouchStart = () => { touching = true; };
    const onTouchEnd = () => { touching = false; restart(); };
    const setup = () => {
      if (mq.matches) jump(1);
      restart();
    };

    setup();
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('pointerenter', onTouchStart);
    el.addEventListener('pointerleave', onTouchEnd);
    mq.addEventListener('change', setup);
    window.addEventListener('resize', setup);
    return () => {
      clearTimeout(settle);
      clearInterval(timer);
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('pointerenter', onTouchStart);
      el.removeEventListener('pointerleave', onTouchEnd);
      mq.removeEventListener('change', setup);
      window.removeEventListener('resize', setup);
    };
  }, []);

  return (
    <div className={styles.proof} data-reveal="">
      <dl ref={ref} className={styles.proofTrack}>
        {slides.map((item, i) => {
          const clone = i === 0 || i === slides.length - 1;
          return (
            <div
              key={`${item.value}-${i}`}
              className={clone ? `${styles.proofItem} ${styles.proofClone}` : styles.proofItem}
              aria-hidden={clone || undefined}
            >
              <dt className={styles.proofValue}>{item.value}</dt>
              <dd className={styles.proofLabel}>{item.label}</dd>
            </div>
          );
        })}
      </dl>
      <div className={styles.proofDots} aria-hidden="true">
        {PROOF.map((item, i) => (
          <span key={item.value} className={i === active ? styles.dotOn : styles.dot} />
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section id="hero" className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy} data-reveal="">
          <div className={styles.introRow}>
            {/* Phones only: a small headshot so the visitor sees you first; the
                large portrait is hidden at that width. */}
            <span
              className={styles.avatar}
              role="img"
              aria-label="Jhon Milo Nunez"
              style={{ backgroundImage: 'url(/hero2.jpg)' }}
            />
            <div className={styles.badge}>
              <span className={styles.badgeDot} aria-hidden="true" />
              <span>Full-stack engineer · New York City</span>
            </div>
          </div>
          <h1 className={styles.title}>
            I build web and mobile apps, <span className={styles.nowrap}>end to end.</span>
          </h1>
          <p className={styles.body}>
            I&apos;m Jhon, a full-stack engineer at Barkada shipping features in React Native and
            Supabase. Before that I built menYOU solo: a Java REST API, PostgreSQL, and a React
            frontend, containerized with Docker and deployed to Render.
          </p>
          <div className={styles.actions}>
            {/* Leads to Experience so visitors meet Barkada first. */}
            <a href="#experience" className={styles.primary}>
              See my work
            </a>
            <a href={RESUME_URL} download={RESUME_FILENAME} className={styles.secondary}>
              Download resume
            </a>
            <a
              href="https://github.com/jhonmilonunez"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              GitHub
            </a>
          </div>
        </div>

        <div className={styles.portraitWrap} data-reveal="">
          <div className={styles.portrait}>
            <img
              className={styles.portraitImg}
              src="/hero2.jpg"
              alt="Jhon Milo Nunez at graduation"
            />
          </div>
        </div>

        <ProofStrip />
      </div>
    </section>
  );
}

export default Hero;
