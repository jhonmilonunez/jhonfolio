import styles from './Hero.module.css';

function Hero() {
  return (
    <section id="hero" className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy} data-reveal="">
          <div className={styles.badge}>
            <span className={styles.badgeDot} aria-hidden="true" />
            <span>based in nyc</span>
          </div>
          <h1 className={styles.title}>hey, i&apos;m jhon</h1>
          <p className={styles.lead}>full-stack dev — web &amp; mobile</p>
          <p className={styles.body}>
            cs graduate from binghamton university (cybersecurity track), now a full-stack engineer
            at barkada building in react native and supabase. i&apos;ve built apps end to end, from
            java and node REST APIs and postgres to react and react native frontends, all while
            making sure that standards of quality are met.
          </p>
          <div className={styles.actions}>
            <a href="#work" className={styles.primary}>
              See my work
            </a>
            <a
              href="/resume/Nunez_JhonMilo_resume_Dec2026.pdf"
              download
              className={styles.secondary}
            >
              Download resume
            </a>
          </div>
        </div>

        <div className={styles.portraitWrap} data-reveal="">
          <div className={styles.portraitGlow} aria-hidden="true" />
          <div className={styles.portrait}>
            <img
              className={styles.portraitImg}
              src="/hero2.jpg"
              alt="Jhon Milo Nunez at graduation"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
