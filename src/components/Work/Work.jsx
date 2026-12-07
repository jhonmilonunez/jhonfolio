import styles from './Work.module.css';

const PROJECTS = [
  {
    title: 'Barkada',
    label: 'Barkada — app preview',
    url: 'barkada.club',
    href: 'https://barkada.club',
    image: '/barkada-preview.jpg',
    role: 'Full-Stack Engineer · May 2026 – present',
    stack: ['React Native', 'Supabase', 'Edge Functions', 'Storage'],
    points: [
      'Built a daily voice challenge end to end: extended Supabase schemas and backend functions to accept audio submissions, with recording, playback, and uploads in the React Native app.',
      'Shipped an interactive onboarding walkthrough that uses persistent state to spot first-time users and improve feature discovery.',
      'Added error handling for failed API requests with user feedback and recovery options, and worked through pull requests and code reviews, validating changes in staging.',
    ],
  },
  {
    title: 'menYOU',
    label: 'menYOU — preview',
    url: 'menyou.onrender.com',
    href: 'https://menyou.onrender.com',
    image: '/menyou-preview.jpg',
    stack: ['Java 17', 'Jersey (JAX-RS)', 'PostgreSQL', 'React 18', 'Docker', 'Render'],
    points: [
      'Full-stack, restaurant-first calorie-tracking web app built solo: a Jersey (JAX-RS) REST API on embedded Tomcat with HikariCP pooling, packaged as an executable fat JAR.',
      'Managed PostgreSQL with a portable JDBC schema executor and idempotent seeding across 1,401 menu items from 7 national chains.',
      'Containerized with Docker and deployed to Render, serving a React 18 + Vite frontend — covered by a 55-test JUnit 5 suite.',
    ],
  },
];

function Work() {
  return (
    <section id="work" className={styles.work}>
      <div className={styles.inner}>
        <div className={styles.intro} data-reveal="">
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>Selected work</span>
          </div>
          <h2 className={styles.heading}>A few things I&apos;ve worked on.</h2>
        </div>

        <div className={styles.cards}>
          {PROJECTS.map((project, i) => {
            const previewClass = styles.preview;
            const previewInner = project.image ? (
              <img
                className={styles.previewImg}
                src={project.image}
                alt={`${project.title} website preview`}
                loading="lazy"
              />
            ) : (
              <>
                <div className={styles.previewTex} aria-hidden="true" />
                <div className={styles.previewLabel}>
                  <span>{project.label}</span>
                </div>
              </>
            );

            return (
              <article
                key={project.title}
                className={styles.card}
                data-reveal=""
                data-delay={i * 80}
              >
                {project.href && project.image ? (
                  <a
                    className={`${previewClass} ${styles.previewLink}`}
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title} (${project.url}) in a new tab`}
                  >
                    {previewInner}
                  </a>
                ) : (
                  <div className={previewClass}>{previewInner}</div>
                )}

                <div className={styles.body}>
                  <h3 className={styles.cardTitle}>{project.title}</h3>
                  <div className={styles.urlLine}>
                    {project.href ? (
                      <a
                        className={styles.urlLink}
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.url}
                      </a>
                    ) : (
                      project.url
                    )}
                    {project.role && <span className={styles.role}> · {project.role}</span>}
                  </div>
                  <div className={styles.tags}>
                    {project.stack.map((tech, t) => (
                      <span
                        key={tech}
                        className={`${styles.tag} ${t % 2 === 0 ? styles.tagAccent : styles.tagAccent2}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <ul className={styles.points}>
                    {project.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Work;
