import styles from './ResumeCTA.module.css';

const RESUME_PATH = '/resume/Nunez_JhonMilo_resume_August2026.pdf';
const PREVIEW_SRC = '/resume/resume-preview-Aug2026.jpg';

function ResumeCTA() {
  return (
    <section id="resume" className={styles.resume}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.row} data-reveal="">
          <div className={styles.copy}>
            <h2 className={styles.heading}>my resume</h2>
            <p className={styles.body}>
              for all the details and nuances behind my projects, condensed into a single page
            </p>
            <a href={RESUME_PATH} download className={styles.button}>
              Download resume
            </a>
          </div>

          <a
            href={RESUME_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.preview}
            aria-label="Open the full resume PDF in a new tab"
          >
            <img
              className={styles.frame}
              src={PREVIEW_SRC}
              alt="Preview of Jhon Milo Nunez's one-page resume"
              loading="lazy"
            />
          </a>
        </div>
      </div>
    </section>
  );
}

export default ResumeCTA;
