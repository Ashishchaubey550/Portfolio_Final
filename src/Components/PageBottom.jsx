import React from 'react'
import 'remixicon/fonts/remixicon.css'; 
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

function PageBottom() {
  useGSAP(function(){
    gsap.from(".hero-rise, i",{
      y:100,
      opacity: 0,
      duration: 1,
      delay:1.5,
      ease: "power2.out",
      stagger:0.3
    })
  })
  return (
    <div className= ' overflow-hidden py-[20px] lg:px-[80px] font-[Helvetica] flex flex-col items-center gap-2 text-sm lg:text-base lg:flex-row lg:items-stretch lg:justify-between lg:gap-0 text-[#AAABAB] rounded-[50px] absolute bottom-4 lg:bottom-10 max-lg:landscape:flex-row max-lg:landscape:justify-center max-lg:landscape:gap-6 max-lg:landscape:bottom-0 max-lg:inset-x-0 lg:w-[96%] lg:ml-[-110px] uppercase'>
      <p className='hero-rise'>Based in Raipur, Chhattisgarh</p>
      <div className='flex gap-3'>
      <i className="ri-global-line"></i>
      <p className='hero-rise'>Working Worldwide</p>
      </div>
      <div className='animate flex gap-3 justify-center items-center '>
        <div className='bg-green-600 h-[8px] w-[8px] blinking-dot'></div>
        <p className='hero-rise'>Open to new Projects</p>
      </div>
    </div>
  )
}

export default PageBottom
