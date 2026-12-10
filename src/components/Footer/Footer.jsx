import styles from './Footer.module.css';
import { RESUME_FILENAME, RESUME_URL } from '../../lib/resume';

const socials = [
  {
    label: 'Email',
    handle: 'jhonmilonunez@gmail.com',
    href: 'mailto:jhonmilonunez@gmail.com',
    primary: true,
  },
  { label: 'LinkedIn', handle: 'jhon-milo-nunez', href: 'https://www.linkedin.com/in/jhon-milo-nunez' },
  { label: 'GitHub', handle: 'jhonmilonunez', href: 'https://github.com/jhonmilonunez' },
];

function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.inner}>
        <div data-reveal="">
          <h2 className={styles.heading}>Let&apos;s talk</h2>
          <p className={styles.body}>
            I&apos;m always glad to talk about full-stack and mobile engineering roles, projects,
            or anything you saw here. Email is the fastest way to reach me.
          </p>
          <div className={styles.socials}>
            {socials.map((item) => (
              <a
                key={item.label}
                href={item.href}
                {...(item.href.startsWith('mailto:')
                  ? {}
                  : { target: '_blank', rel: 'noopener noreferrer' })}
                className={`${styles.social} ${item.primary ? styles.socialPrimary : ''}`}
              >
                <span className={styles.socialLabel}>{item.label}</span>
                <span className={styles.socialHandle}>{item.handle}</span>
              </a>
            ))}
          </div>
          <div className={styles.resumeRow}>
            <a href={RESUME_URL} download={RESUME_FILENAME} className={styles.resumeLink}>
              Download resume (PDF)
            </a>
            <span aria-hidden="true">·</span>
            <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className={styles.resumeLink}>
              View in browser
            </a>
          </div>
        </div>
        <p className={styles.fine}>© 2026 Jhon Milo Nunez</p>
      </div>
    </footer>
  );
}

export default Footer;
