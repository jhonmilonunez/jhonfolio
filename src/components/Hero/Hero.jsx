import styles from './Hero.module.css';
import { RESUME_FILENAME, RESUME_URL } from '../../lib/resume';

// Proof points shown under the pitch. Facts only: each one is backed by the
// Experience or Projects sections below.
const PROOF = [
  { value: 'Barkada', label: 'Full-stack engineer, May 2026 – present' },
  { value: 'Web + mobile', label: 'React, React Native, Java, and Node' },
  { value: 'B.S. Computer Science', label: 'Binghamton University, Cybersecurity Track' },
];

function Hero() {
  return (
    <section id="hero" className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy} data-reveal="">
          <div className={styles.badge}>
            <span className={styles.badgeDot} aria-hidden="true" />
            <span>Full-stack engineer · New York City</span>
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

        <dl className={styles.proof} data-reveal="">
          {PROOF.map((item) => (
            <div key={item.value} className={styles.proofItem}>
              <dt className={styles.proofValue}>{item.value}</dt>
              <dd className={styles.proofLabel}>{item.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default Hero;
