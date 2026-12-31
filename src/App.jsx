import { useEffect, useRef, useState } from 'react';
import styles from './App.module.css';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Experience from './components/Experience/Experience';
import Work from './components/Work/Work';
import Footer from './components/Footer/Footer';

const NAV = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

const MOVES = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

function App() {
  const rootRef = useRef(null);
  const [active, setActive] = useState(null);

  // Arriving at a section, such as /#projects: it doesn't exist until this renders, so the
  // browser can't jump to it. Stay on it while the live cards above load, until the visitor moves.
  useEffect(() => {
    const target = NAV.some(({ id }) => `#${id}` === window.location.hash)
      ? document.getElementById(window.location.hash.slice(1))
      : null;
    // On Back and Forward, the browser returns to where the visitor was.
    if (!target || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;

    const jump = () => target.scrollIntoView({ behavior: 'instant' });
    jump();
    const resize = new ResizeObserver(jump);
    resize.observe(document.body);
    const stop = () => {
      resize.disconnect();
      clearTimeout(timer);
      MOVES.forEach((type) => window.removeEventListener(type, stop));
    };
    const timer = setTimeout(stop, 5000);
    MOVES.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return stop;
  }, []);

  // Scroll reveal: hide elements that start below the fold, reveal on entry.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const vh = window.innerHeight || 800;
    const queue = [];
    root.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top > vh * 0.8) {
        el.setAttribute('data-reveal', 'hidden');
        el.style.transitionDelay = `${el.getAttribute('data-delay') || '0'}ms`;
        queue.push(el);
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', '');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -7% 0px' },
    );
    queue.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Scroll spy: highlight the nav link for the section in view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sections = NAV.map((item) => root.querySelector(`#${item.id}`)).filter(Boolean);
    if (!sections.length) return;

    const ratios = {};
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
        });
        let best = null;
        let bestRatio = 0;
        Object.keys(ratios).forEach((id) => {
          if (ratios[id] > bestRatio) {
            bestRatio = ratios[id];
            best = id;
          }
        });
        setActive(atBottom() ? NAV[NAV.length - 1].id : best);
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1], rootMargin: '-25% 0px -45% 0px' },
    );
    sections.forEach((section) => io.observe(section));

    // The last section (Contact) is short and sits at the very bottom, so it can
    // never scroll into the observer's band: highlight it once the page bottoms out.
    function atBottom() {
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    }
    function onScroll() {
      if (atBottom()) setActive(NAV[NAV.length - 1].id);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.layer}>
        <Header nav={NAV} active={active} />
        <main>
          <Hero />
          <Experience />
          <Work />
          <About />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;
