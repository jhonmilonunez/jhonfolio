import styles from "../Work/Work.module.css";

// Professional roles. Add numbers to `points` as you have them (users reached,
// features shipped, review turnaround): outcomes convince more than duties.
const ROLES = [
  {
    company: "Barkada",
    title: "Full-Stack Engineer",
    dates: "May 2026 – present",
    url: "barkada.club",
    href: "https://barkada.club",
    image: "/barkada-preview.jpg",
    stack: ["React Native", "Supabase", "Edge Functions", "Storage"],
    points: [
      "Built a daily voice challenge end to end: extended the Supabase schema and Edge Functions to accept audio submissions, and added recording, playback, and uploads to the React Native app.",
      "Shipped an interactive onboarding walkthrough that uses persisted state to detect first-time users and guide them to key features.",
      "Added error handling for failed API requests with clear feedback and recovery paths; work goes through pull requests, code review, and staging validation.",
    ],
  },
];

// Non-engineering roles: shown as small cards under the main ones.
const OTHER_ROLES = [
  {
    org: "Binghamton University Residential Life",
    title: "Community Assistant",
    dates: "Aug 2023 – May 2026",
    location: "Vestal, NY",
    // Official logotype from Binghamton's branding toolkit: keep it unaltered.
    logo: "/logos/binghamton-university.png",
    logoAlt: "Binghamton University, State University of New York",
    summary:
      "Maintained resident records and incident reports for 50+ students, documenting concerns and coordinating follow-up with university staff.",
  },
];

function Experience() {
  return (
    <section id="experience" className={`${styles.work} ${styles.tight}`}>
      <div className={styles.inner}>
        <div className={styles.intro} data-reveal="">
          <h2 className={styles.heading}>Experience</h2>
        </div>

        <div className={styles.cards}>
          {ROLES.map((role) => (
            <article key={role.company} className={styles.card} data-reveal="">
              <a
                className={`${styles.preview} ${styles.previewLink}`}
                href={role.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${role.company} (${role.url}) in a new tab`}
              >
                <img
                  className={styles.previewImg}
                  src={role.image}
                  alt={`${role.company} app preview`}
                  loading="lazy"
                />
              </a>

              <div className={styles.body}>
                <div className={styles.kicker}>{role.dates}</div>
                <h3 className={styles.cardTitle}>
                  {role.title} · {role.company}
                </h3>
                <div className={styles.urlLine}>
                  <a
                    className={styles.urlLink}
                    href={role.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {role.url}
                  </a>
                </div>
                <div className={styles.tags}>
                  {role.stack.map((tech, t) => (
                    <span
                      key={tech}
                      className={`${styles.tag} ${t % 2 === 0 ? styles.tagAccent : styles.tagAccent2}`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <ul className={styles.points}>
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}

          {OTHER_ROLES.map((role) => (
            <article
              key={role.title}
              className={styles.smallCard}
              data-reveal=""
            >
              {role.logo && (
                <div className={styles.smallLogoWrap}>
                  <img
                    className={styles.smallLogo}
                    src={role.logo}
                    alt={role.logoAlt}
                  />
                </div>
              )}
              <div className={styles.smallBody}>
                <div className={styles.smallHead}>
                  <h3 className={styles.smallTitle}>
                    {role.title} · {role.org}
                  </h3>
                  <span className={styles.kicker}>
                    {role.dates} · {role.location}
                  </span>
                </div>
                <p className={styles.smallText}>{role.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;
