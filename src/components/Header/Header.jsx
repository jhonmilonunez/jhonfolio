import styles from './Header.module.css';

function Header({ nav, active }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="#hero" className={styles.wordmark}>
          Jhon Milo Nunez
        </a>
        <nav className={styles.nav} aria-label="Primary">
          {nav.map((item, index) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`${styles.link} ${active === item.id ? styles.active : ''}`}
              aria-current={active === item.id ? 'true' : undefined}
            >
              <span className={styles.num} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
