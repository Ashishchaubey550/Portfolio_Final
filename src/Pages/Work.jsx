import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { projects } from '../data/projects';

function Work() {
  const ref = useRef(null);

  // As the next project slides over, the one underneath sinks back
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 640px)', () => {
      const panels = gsap.utils.toArray('.panel');
      panels.slice(0, -1).forEach((panel, i) => {
        gsap.to(panel.querySelector('.panel-inner'), {
          scale: 0.92,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: 'top top', scrub: true },
        });
      });
    });
  }, { scope: ref });

  return (
    <section id='work' ref={ref} aria-labelledby='work-title'>
      <h2 id='work-title' className='sr-only'>My work</h2>
      {projects.map((p) => (
        <article key={p.id} className={`panel panel-${p.id}`}>
          <div className='panel-inner'>
            <h3>{p.title}</h3>
            <div className='panel-shot'>
              <img src={p.image} alt={p.alt} loading='lazy' width='1280' height='800' />
            </div>
            <div className='panel-copy'>
              <p>{p.description}</p>
              <p className='panel-tools'>Built with {p.tools}</p>
              {p.link && <a className='text-link' href={p.link} target='_blank' rel='noreferrer'>{p.linkText}</a>}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

export default Work;
