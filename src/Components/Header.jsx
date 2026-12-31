import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import React from 'react';
import { GITHUB_URL } from '../data/projects';

function Header() {
    useGSAP(function(){
// Create a timeline
const mm = gsap.matchMedia();
mm.add("(min-width: 1024px)", () => {
const tl = gsap.timeline({
  repeat: -1,           // Repeat infinitely
  repeatDelay: 3        // 5-second pause after the entire timeline completes
});

tl.to(".hire-button", {
  x: 90,
  duration: 1,
  ease: 'circ.in',
  yoyo: true,           // Reverse the animation back
  repeat: 1,            // Repeat the shake once (2 shakes in total)
  yoyoEase: "circ.out"  // Add easing on the yoyo
});
});

    })



  return (
    <nav className="font-[Helvetica] z-10 fixed flex justify-between items-center h-[5vh] w-full text-sm lg:text-[1.8vh] uppercase text-[#AAABAB] py-[40px] px-5 lg:px-[90px] max-lg:inset-x-3 max-lg:top-3 max-lg:h-16 max-lg:w-auto max-lg:rounded-[32px] max-lg:bg-[#1D1D1C] max-lg:py-0">
      <div className="flex gap-6 font-bold">
        <a href="#page1" className="hover:text-[#F5F5F5]">Ashish</a>
      </div>
      <div className="flex gap-6 font-bold justify-center max-lg:ml-auto max-lg:mr-6">
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hidden lg:inline hover:text-[#F5F5F5]">Quick Info</a>
        <a href="#page2" className="hover:text-[#F5F5F5]">Works</a>
      </div>
      <div className="hidden lg:flex gap-6 font-bold">
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-[#F5F5F5]">Contact</a>
      </div>
      <div className='z-10 lg:p-10'>
      <a href={GITHUB_URL} target='_blank' rel='noreferrer' className='hire-button inline-block normal-case font-[Helvetica] bg-black whitespace-nowrap px-4 lg:px-8 py-2 rounded-full font-bold text-sm lg:text-[1.8vh] border-2 lg:border-4 hover:bg-[#AAABAB] hover:text-black'>Hire Me</a>
      </div>
    </nav>
  );
}

export default Header;
