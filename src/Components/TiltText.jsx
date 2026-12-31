import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import React from 'react'

function TiltText({tiltRef}) {
  useGSAP(function(){
    gsap.from("#dark-text",{
      y:100,
      opacity: 0,
      duration: 1.5,
      delay:2,
      ease: "power2.out",
      stagger:0.3
    })
  })
  return (
    <h1 id='tiltDev' ref={tiltRef} className=' m-auto items-center justify-center flex flex-col text-center max-lg:gap-1 lg:mt-[10%]'>
      <span className='hero-rise block overflow-hidden text-[#AAAAAA] text-[min(8.5vw,7.5vh)] leading-[1.1] lg:text-[4.1vw] font-semibold lg:leading-[3.5vw] uppercase font-[Helvetica]'>I’m a&nbsp;<span id='dark-text' className=' inline-block text-[#F5F5F5]'>Freelance Web & App</span></span>
      <span className='hero-rise block font-bold text-[#AAAAAA] text-[min(10vw,9vh)] leading-[1.1] lg:leading-[5.5vw] lg:text-[5vw] uppercase font-[Helvetica]'>Developer Available</span>
      <span className='hero-rise block font-semibold text-[#AAAAAA] text-[min(8.5vw,7.5vh)] leading-[1.1] lg:text-[4.1vw] lg:leading-[3.5vw] uppercase font-[Helvetica]'>To hire</span>
    </h1>
  )
}

export default TiltText
