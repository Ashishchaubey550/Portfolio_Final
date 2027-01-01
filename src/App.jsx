import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Header from './Components/Header';
import Stage from './Components/Stage';
import { About, Hero, Layers, Work } from './Pages/Home';
import Process from './Pages/Process';
import { live } from './scene/live';
import Contact from './Pages/Contact';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function App() {
  const [flat, setFlat] = useState(calm);
  const goFlat = useCallback(() => setFlat(true), []);

  // The page turns blue while a dark section holds the middle of the screen.
  // The blue spreads from wherever the 3D object is, and shrinks back into it.
  useEffect(() => {
    const root = document.documentElement;
    const open = new Set();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? open.add(e.target) : open.delete(e.target)));
      const dark = open.size > 0;
      if (dark === root.classList.contains('is-dark')) return;
      root.style.setProperty('--spot', `${live.spot.x}% ${live.spot.y}%`);
      root.classList.toggle('is-dark', dark);
      document.querySelector('meta[name="theme-color"]').content = dark ? '#1313B0' : '#E8EAEF';
    }, { rootMargin: '-50% 0px -50% 0px' });
    document.querySelectorAll('[data-dark]').forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, []);

  // Words fade out as they leave, so they never cross the 3D
  useGSAP(() => {
    if (flat) return;
    gsap.utils.toArray('.layer, .project').forEach((section) => {
      const words = section.firstElementChild;
      gsap.fromTo([...words.children], { opacity: 1 }, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'bottom 92%', end: 'bottom 62%', scrub: true },
      });
    });
    // Big headings rise into place line by line
    gsap.utils.toArray('main h2:not(.sr-only):not(.contact h2), .project h3').forEach((heading) => {
      SplitText.create(heading, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        onSplit: (split) => gsap.from(split.lines, {
          yPercent: 110,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.09,
          scrollTrigger: { trigger: heading.closest('section, article'), start: 'top 45%', toggleActions: 'play none none reset' },
        }),
      });
    });
  }, { dependencies: [flat], revertOnUpdate: true });

  return (
    <div className={flat ? 'flat' : ''}>
      {!flat && <div className='flood' aria-hidden='true' />}
      <Header />
      {!flat && <Stage onFlat={goFlat} />}
      <main>
        <Hero />
        <Layers />
        <Work />
        <About />
        <Process />
        <Contact />
      </main>
    </div>
  );
}

export default App;
