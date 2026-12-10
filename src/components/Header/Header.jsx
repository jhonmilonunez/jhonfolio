import styles from './Header.module.css';
import { RESUME_URL } from '../../lib/resume';

function Header({ nav, active }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="#hero" className={styles.wordmark}>
          Jhon Milo Nunez
        </a>
        <nav className={styles.nav} aria-label="Primary">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`${styles.link} ${active === item.id ? styles.active : ''}`}
              aria-current={active === item.id ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className={styles.resume}>
            Resume
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Header;
