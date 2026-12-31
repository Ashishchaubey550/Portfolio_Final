import React from 'react';
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
function ProjectHeading() {
  useGSAP(() => {
    gsap.from(".work-rise", {
      y: 110,
      opacity: 0,
      duration: 0.5,
      ease: "power2.out",
      stagger: 0.2,
      scrollTrigger: {
        trigger: ".work-rise",
        start: "top 80%",
        once: true,
      },
    });
    
  }, []);
  return (
    <>
    <h2 className='overflow-hidden mt-[10px] md:ml-[180px] p-10 flex gap-4 font-[Helvetica] text-[6vw] font-black uppercase'>
      <span className='work-rise underline text-[#666666]' aria-hidden='true'>01.</span>
      <span className='flex flex-col leading-none text-[#ABABAA]'>
        <span className='work-rise'>The{' '}</span>
        <span className='work-rise -mt-1'>Work</span>
      </span>
    </h2>
    <div className=' overflow-hidden px-10 py-10 flex justify-center md:ml-[120px] flex-col'>
      <p className='work-rise font-[Helvetica] text-[2.5vw] font-semibold text-right leading-none text-[#ABABAA] '>The following is a collection of web experiences </p>
      <p className='work-rise font-[Helvetica] text-[2.5vw] text-right font-semibold text-[#ABABAA] '> that I’ve had the pleasure of building.</p>
    </div>
    </>

  );
}

export default ProjectHeading;
