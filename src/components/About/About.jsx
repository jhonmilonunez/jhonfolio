import { useState } from 'react';
import styles from './About.module.css';
import TFTStatusCard from '../TFTStatusCard/TFTStatusCard';

// A short, focused skills list: what you'd defend in an interview. The full
// tool inventory lives on the resume.
const SKILLS = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Java', 'SQL'] },
  { group: 'Frontend', items: ['React', 'React Native', 'Expo'] },
  { group: 'Backend', items: ['Node.js', 'JAX-RS', 'PostgreSQL', 'Supabase'] },
  { group: 'Delivery', items: ['Git', 'GitHub Actions', 'Docker', 'CI/CD'] },
];

function About() {
  const [tftAvailable, setTftAvailable] = useState(true);

  return (
    <section id="about" className={styles.about}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.story} data-reveal="">
            <h2 className={styles.heading}>About me</h2>
            <p className={styles.lead}>
              I like owning a feature from the database to the screen: designing the schema, writing
              the API, and polishing the interface until it&apos;s easy for anyone to use. My
              cybersecurity background means I think about access control and failure cases early,
              not after launch.
            </p>
            <p className={styles.lead}>
              Outside of work you&apos;ll find me at the gym, trying new recipes, or climbing the
              ranked ladder in Teamfight Tactics.
            </p>
          </div>

          <div className={styles.side} data-reveal="" data-delay="80">
            <div className={styles.card}>
              <div className={styles.label}>Core skills</div>
              <dl className={styles.skillGroups}>
                {SKILLS.map(({ group, items }) => (
                  <div key={group} className={styles.skillRow}>
                    <dt className={styles.skillGroup}>{group}</dt>
                    <dd className={styles.chips}>
                      {items.map((item) => (
                        <span key={item} className={styles.chip}>
                          {item}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className={styles.card}>
              <div className={styles.label}>Education</div>
              <div className={styles.eduTitle}>B.S. Computer Science, Cybersecurity Track</div>
              <div className={styles.eduBody}>Binghamton University · May 2026</div>
            </div>
          </div>
        </div>

        <div className={`${styles.extras} ${tftAvailable ? '' : styles.extrasSolo}`}>
          {tftAvailable && (
            <div data-reveal="">
              <TFTStatusCard compact onUnavailable={() => setTftAvailable(false)} />
            </div>
          )}

          <article className={`${styles.card} ${styles.gym}`} data-reveal="" data-delay="80">
            {/* Placeholder until the gym card is designed. */}
            <p className={styles.gymSoon}>Gym card coming soon!</p>
          </article>
        </div>
      </div>
    </section>
  );
}

export default About;
