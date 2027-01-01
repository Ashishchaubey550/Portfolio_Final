import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { projects } from '../../data/projects';
import ProjectCopy from '../../Components/ProjectCopy';

// A dark page: the cursor is the torch. On a phone the torch crosses the page as you scroll.
function Kripon() {
  const project = projects.kripon;
  const ref = useRef(null);
  const [lit, setLit] = useState(false);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const room = ref.current.querySelector('.torch');
    mm.add('(hover: hover)', () => {
      const move = (e) => {
        const r = room.getBoundingClientRect();
        room.style.setProperty('--x', `${e.clientX - r.left}px`);
        room.style.setProperty('--y', `${e.clientY - r.top}px`);
      };
      room.addEventListener('pointermove', move);
      return () => room.removeEventListener('pointermove', move);
    });
    mm.add('(hover: none) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(room, { '--x': '0%' }, { '--x': '100%', ease: 'none', scrollTrigger: { trigger: room, start: 'top 80%', end: 'bottom 20%', scrub: true } });
    });
  }, { scope: ref });

  return (
    <article className='project project-kripon' ref={ref}>
      <div className={`torch ${lit ? 'is-lit' : ''}`}>
        <img src={project.cover} alt='Kripon Digital homepage' loading='lazy' width='1280' height='800' />
        <img src={project.cover} alt='' loading='lazy' width='1280' height='800' className='torch-light' />
      </div>
      <h3>{project.title}</h3>
      <ProjectCopy project={project}>
        <button type='button' className='text-link light-switch' aria-pressed={lit} onClick={() => setLit((v) => !v)}>{lit ? 'Turn the light off' : 'Turn the light on'}</button>
      </ProjectCopy>
    </article>
  );
}

export default Kripon;
