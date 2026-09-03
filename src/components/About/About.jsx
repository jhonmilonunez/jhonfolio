import styles from './About.module.css';
import TFTStatusCard from '../TFTStatusCard/TFTStatusCard';

const COURSES = [
  'Java Design Patterns',
  'Object-Oriented Programming',
  'Computer Networks',
  'Science of Cybersecurity',
  'Mobile Systems Security',
];

const OFF_CLOCK = ['The gym', 'Trying new recipes', 'Climbing in TFT'];

function About() {
  return (
    <section id="about" className={styles.about}>
      <div className={styles.inner}>
        <div className={styles.eyebrow} data-reveal="">
          <span className={styles.eyebrowDot} aria-hidden="true" />
          <span>a bit about me</span>
        </div>

        <div className={styles.bento}>
          <div className={`${styles.tile} ${styles.pic}`} data-reveal="">
            <img
              className={styles.picImg}
              src="/hero.jpg"
              alt="Jhon Milo Nunez standing outdoors"
            />
          </div>

          <div className={`${styles.tile} ${styles.intro}`} data-reveal="" data-delay="60">
            <h2 className={styles.heading}>building apps with real use</h2>
            <p className={styles.lead}>
              a cs grad focused on full-stack and mobile work people can actually use day to day —
              practical, and accessible to everyone.
            </p>
          </div>

          <div className={`${styles.tile} ${styles.course}`} data-reveal="" data-delay="120">
            <div className={styles.label}>Coursework</div>
            <div className={styles.chips}>
              {COURSES.map((course) => (
                <span key={course} className={styles.chip}>
                  {course}
                </span>
              ))}
            </div>
          </div>

          <div className={`${styles.tile} ${styles.edu}`} data-reveal="" data-delay="150">
            <span className={styles.iconBox}>
              <span className={styles.iconDiamond} />
            </span>
            <div>
              <div className={styles.eduTitle}>Education</div>
              <div className={styles.eduBody}>
                B.S. Computer Science, Cybersecurity Track · Binghamton University · May 2026
              </div>
            </div>
          </div>

          <div className={`${styles.tile} ${styles.play}`} data-reveal="" data-delay="180">
            <div className={styles.label}>Off the clock</div>
            <ul className={styles.playList}>
              {OFF_CLOCK.map((item) => (
                <li key={item}>
                  <span className={styles.playDot} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.tft} data-reveal="" data-delay="210">
            <TFTStatusCard compact />
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
