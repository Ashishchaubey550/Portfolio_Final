import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { projects } from '../data/projects';

function ProjectCards() {
  const gridRef = useRef(null);

  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.project-card').forEach((card) => {
        gsap.from(card, {
          y: 80,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 85%', once: true },
        });
      });
    });
  }, { scope: gridRef });

  return (
    <div ref={gridRef} className='grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-x-[100px]'>
      {projects.map((project, index) => {
        const Box = project.link ? 'a' : 'div';
        const linkProps = project.link ? { href: project.link, target: '_blank', rel: 'noreferrer' } : {};
        const place = project.wide ? 'md:col-span-2' : index % 2 === 0 ? 'md:mt-[120px]' : '';
        return (
          <div key={project.title} className={`project-card ${place}`}>
            <Box {...linkProps} className='group block text-[#AAAAAA] hover:text-[#F5F5F5]'>
              <div className='overflow-hidden'>
                <img
                  src={project.image}
                  alt={project.wide ? `${project.title} dashboard` : `${project.title} homepage`}
                  loading='lazy'
                  width='1280'
                  height='800'
                  className={`h-auto w-full object-cover transition duration-300 ${project.wide ? '' : 'group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0 [@media(hover:hover)]:grayscale'}`}
                />
              </div>
              <h3 className='mt-4 text-3xl font-semibold'>{project.title}</h3>
              <p className='mt-2 max-w-[65ch] text-base'>{project.description}</p>
              {project.link && <p className='mt-3 text-lg font-semibold underline underline-offset-4'>{project.linkText}</p>}
            </Box>
          </div>
        );
      })}
    </div>
  );
}

export default ProjectCards;
