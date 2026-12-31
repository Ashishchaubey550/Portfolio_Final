import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'remixicon/fonts/remixicon.css';
import { useGSAP } from '@gsap/react';
import { projects } from '../data/projects';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ProjectCards() {
  const gridRef = useRef(null);

  useGSAP(() => {
    gsap.utils.toArray('.project-card').forEach((card) => {
      gsap.from(card, {
        y: 80,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 85%', once: true },
      });
    });
  }, { scope: gridRef });

  return (
    <div ref={gridRef} className='mx-auto grid max-w-[1200px] grid-cols-1 gap-16 pb-16 md:grid-cols-2 md:gap-x-[100px] md:px-10'>
      {projects.map((project, index) => (
        <div key={project.title} className={`project-card ${index % 2 ? 'md:mt-[120px]' : ''}`}>
          <a href={project.link} target='_blank' rel='noreferrer' className='group block text-[#AAAAAA] hover:text-[#F5F5F5]'>
            <div className='overflow-hidden'>
              <img
                src={project.image}
                alt={`${project.title} homepage`}
                loading='lazy'
                width='1280'
                height='800'
                className='h-auto w-full object-cover grayscale transition duration-300 group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0'
              />
            </div>
            <h3 className='mt-4 font-[Helvetica] text-3xl font-semibold'>{project.title}</h3>
            <p className='mt-2 font-[Helvetica] text-base'>{project.description}</p>
            <p className='mt-3 flex gap-2 font-[Helvetica] text-lg font-semibold'>
              {project.linkText}
              <span className='ri-arrow-right-line' aria-hidden='true'></span>
            </p>
          </a>
        </div>
      ))}
    </div>
  );
}

export default ProjectCards;
