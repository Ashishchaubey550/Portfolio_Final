import { useRef } from 'react'
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import PageBottom from '../Components/PageBottom'
import TiltText from '../Components/TiltText';

function Page1() {
  const pageRef = useRef(null);
  const tiltRef = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-rise', { y: 60, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.1 });
    });
    // The headline leans towards the mouse
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
      const page = pageRef.current;
      const tiltX = gsap.quickTo(tiltRef.current, 'rotationX', { duration: 1.5, ease: 'power2.out' });
      const tiltY = gsap.quickTo(tiltRef.current, 'rotationY', { duration: 1.5, ease: 'power2.out' });
      const move = (e) => {
        const box = page.getBoundingClientRect();
        tiltY(((e.clientX - box.left) / box.width - 0.5) * 30);
        tiltX(-((e.clientY - box.top) / box.height - 0.5) * 50);
      };
      const leave = () => { tiltX(0); tiltY(0); };
      page.addEventListener('mousemove', move);
      page.addEventListener('mouseleave', leave);
      return () => {
        page.removeEventListener('mousemove', move);
        page.removeEventListener('mouseleave', leave);
      };
    });
  }, { scope: pageRef });

  return (
    <div ref={pageRef} className='relative h-screen w-full bg-[#f6f4f4] px-3 py-3 supports-[height:100svh]:h-[100svh] lg:px-7'>
      <div id='page-in' className='relative flex h-full w-full items-center overflow-hidden rounded-[32px] bg-[#1D1D1C] px-5 shadow-md shadow-gray-300 lg:rounded-[50px]'>
        <TiltText tiltRef={tiltRef} />
        <PageBottom />
      </div>
    </div>
  )
}

export default Page1
