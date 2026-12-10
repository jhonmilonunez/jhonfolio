import styles from './Work.module.css';

// Project cards: what it is, how it's built, and technical highlights.
// Set `repo` to the source URL to show a "Source code" link.
const PROJECTS = [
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
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} (${project.url}) in a new tab`}
                >
                  <img
                    className={styles.previewImg}
                    src={project.image}
                    alt={`${project.title} website preview`}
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
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live site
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
