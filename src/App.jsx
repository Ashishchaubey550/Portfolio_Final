import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Header from './Components/Header';
import Stage from './Components/Stage';
import { About, Hero, Layers, Work } from './Pages/Home';
import Contact from './Pages/Contact';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function App() {
  const [flat, setFlat] = useState(calm);
  const goFlat = useCallback(() => setFlat(true), []);

  // The page turns blue while a dark section holds the middle of the screen
  useEffect(() => {
    const open = new Set();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? open.add(e.target) : open.delete(e.target)));
      document.documentElement.classList.toggle('is-dark', open.size > 0);
    }, { rootMargin: '-50% 0px -50% 0px' });
    document.querySelectorAll('[data-dark]').forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, []);

  // Words fade out as they leave, so they never cross the 3D
  useGSAP(() => {
    if (flat) return;
    gsap.utils.toArray('.layer-copy, .project').forEach((section) => {
      const words = section.querySelector('.project-copy') || section;
      gsap.fromTo([...words.children], { opacity: 1 }, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'bottom 92%', end: 'bottom 62%', scrub: true },
      });
    });
  }, { dependencies: [flat], revertOnUpdate: true });

  return (
    <div className={flat ? 'flat' : ''}>
      <Header />
      {!flat && <Stage onFlat={goFlat} />}
      <main>
        <Hero />
        <Layers />
        <Work />
        <About />
        <Contact />
      </main>
    </div>
  );
}

export default App;
