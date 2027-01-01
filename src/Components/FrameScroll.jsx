/* eslint-disable react/prop-types */
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Plays recorded frames of a real site as the visitor scrolls through the section around it.
// The still photo stays underneath until the frames have loaded, and is all that shows with reduced motion.
function FrameScroll({ id, count, still, alt, trigger }) {
  const ref = useRef(null);

  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const canvas = ref.current.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const step = window.innerWidth < 700 ? 2 : 1;
      const frames = [];
      let wanted = 0;
      let drawn = -1;

      const draw = () => {
        // Nearest loaded frame to the one wanted
        let best = -1;
        frames.forEach((img, i) => { if (img.ready && (best < 0 || Math.abs(i - wanted) < Math.abs(best - wanted))) best = i; });
        if (best < 0 || best === drawn) return;
        drawn = best;
        ctx.drawImage(frames[best], 0, 0, canvas.width, canvas.height);
        canvas.style.opacity = 1;
      };
      const load = () => {
        for (let i = 0; i < count; i += step) {
          const img = new Image();
          img.onload = () => { img.ready = true; draw(); };
          img.src = `/seq/${id}/${String(i).padStart(2, '0')}.webp`;
          frames.push(img);
        }
      };
      const section = ref.current.closest(trigger);
      const near = ScrollTrigger.create({ trigger: section, start: 'top 250%', once: true, onEnter: load });
      const tall = section.offsetHeight > window.innerHeight * 1.5;
      const play = ScrollTrigger.create({
        trigger: section,
        start: tall ? 'top top' : 'top 70%',
        end: tall ? 'bottom bottom' : 'bottom 40%',
        onUpdate: (self) => { wanted = Math.round(Math.min(1, self.progress * 1.06) * (frames.length - 1)); draw(); },
      });
      return () => { near.kill(); play.kill(); frames.forEach((f) => { f.onload = null; }); };
    });
  }, { scope: ref });

  return (
    <div className='frames' ref={ref}>
      <img src={still} alt={alt} loading='lazy' width='1280' height='800' />
      <canvas width='1440' height='900' aria-hidden='true' />
    </div>
  );
}

export default FrameScroll;
