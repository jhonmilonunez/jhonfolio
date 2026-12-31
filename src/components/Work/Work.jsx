import styles from './Work.module.css';

// Project cards: what it is, how it's built, and technical highlights.
// Set `repo` to the source URL to show a "Source code" link.
// `internal` projects live on this site, so they open in the same tab.
const PROJECTS = [
  {
    title: 'Bakal',
    tagline: 'An offline-first iPhone workout tracker',
    url: 'jhonmilonunez.vercel.app/bakal',
    href: '/bakal',
    internal: true,
    linkLabel: 'Try it',
    repo: 'https://github.com/jhonmilonunez/bakal',
    image: '/bakal-preview.jpg',
    imageAlt: 'Bakal’s Today screen beside a new record in a workout',
    stack: ['React Native', 'Expo', 'TypeScript', 'SQLite', 'Node.js', 'tRPC', 'PostgreSQL', 'Supabase'],
    built:
      'An Expo app that keeps every workout in SQLite on the phone, with optional backup through a Node.js and tRPC API to PostgreSQL.',
    highlights: [
      'Every set is saved the moment it is checked off, with or without a signal.',
      'Records get their IDs on the device, so retrying a sync never creates a copy.',
      'Suggestions for what to train next are worked out on the phone, with no server.',
    ],
    results: [
      { value: '380', label: 'app tests', evidence: true },
      { value: 'Offline', label: 'every core action' },
      { value: 'Live', label: 'in your browser' },
    ],
  },
  {
    title: 'menYOU',
    tagline: 'A full-stack calorie tracker, built and deployed solo',
    url: 'menyou.onrender.com',
    href: 'https://menyou.onrender.com',
    repo: null,
    image: '/menyou-preview.jpg',
    stack: ['Java 17', 'Jersey (JAX-RS)', 'PostgreSQL', 'React 18', 'Docker', 'Render'],
    built:
      'A Jersey (JAX-RS) REST API on embedded Tomcat, packaged as a single executable JAR, backed by PostgreSQL and serving a React 18 + Vite frontend.',
    highlights: [
      'HikariCP connection pooling for the API’s database access.',
      'Migrated from H2 to PostgreSQL with environment-based configuration and automated seeding, so every environment comes up the same way.',
      'Docker for a reproducible build and deploy to Render.',
    ],
    results: [
      { value: '55', label: 'JUnit 5 tests', evidence: true },
      { value: 'Solo', label: 'design to deploy' },
      { value: 'Live', label: 'on Render' },
    ],
  },
];

function Work() {
  return (
    <section id="projects" className={`${styles.work} ${styles.onPaper}`}>
      <div className={styles.inner}>
        <div className={styles.intro} data-reveal="">
          <h2 className={styles.heading}>Projects</h2>
        </div>

        <div className={styles.cards}>
          {PROJECTS.map((project) => (
            <article key={project.title} className={styles.caseCard} data-reveal="">
              <div className={styles.caseTop}>
                <a
                  className={`${styles.preview} ${styles.previewLink}`}
                  href={project.href}
                  {...(project.internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  aria-label={`Open ${project.title} (${project.url})${project.internal ? '' : ' in a new tab'}`}
                >
                  <img
                    className={styles.previewImg}
                    src={project.image}
                    alt={project.imageAlt ?? `${project.title} website preview`}
                    loading="lazy"
                  />
                </a>

                <div className={styles.body}>
                  <h3 className={styles.cardTitle}>{project.title}</h3>
                  <p className={styles.tagline}>{project.tagline}</p>
                  <div className={styles.tags}>
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className={styles.tag}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <dl className={styles.results}>
                    {project.results.map((r) => (
                      <div
                        key={r.label}
                        className={`${styles.result} ${r.evidence ? styles.evidence : ''}`}
                      >
                        <dt className={styles.resultValue}>{r.value}</dt>
                        <dd className={styles.resultLabel}>{r.label}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className={styles.links}>
                    <a
                      className={styles.linkPrimary}
                      href={project.href}
                      {...(project.internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    >
                      {project.linkLabel ?? 'Live site'}
                    </a>
                    {project.repo && (
                      <a
                        className={styles.linkSecondary}
                        href={project.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Source code
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.caseGrid}>
                <div className={styles.caseBlock}>
                  <div className={styles.caseLabel}>How it&apos;s built</div>
                  <p className={styles.caseText}>{project.built}</p>
                </div>
                <div className={styles.caseBlock}>
                  <div className={styles.caseLabel}>Highlights</div>
                  <ul className={styles.points}>
                    {project.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Work;
