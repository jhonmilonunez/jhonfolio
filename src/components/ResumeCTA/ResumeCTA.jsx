import styles from './ResumeCTA.module.css';

const RESUME_PATH = '/resume/Nunez_JhonMilo_resume_Dec2026.pdf';

function ResumeCTA() {
  return (
    <section id="resume" className={styles.resume}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.row} data-reveal="">
          <div className={styles.copy}>
            <h2 className={styles.heading}>my resume</h2>
            <p className={styles.body}>
              for all the details and nuances behind my work, condensed into a single page
            </p>
          </div>
          <div className={styles.actions}>
            <a href={RESUME_PATH} download className={styles.button}>
              Download resume
            </a>
            <a
              href={RESUME_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondary}
            >
              View in browser
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ResumeCTA;
