import { useEffect, useRef, useState } from 'react';

const STEPS = [
  { title: 'We talk', text: 'You tell me what you need. We agree on what to build, the price and the date before I start.' },
  { title: 'You see the design', text: 'I show you the pages first, and change them until you like them.' },
  { title: 'I build it', text: 'The pages, the server and the database, on a private link where you can follow along.' },
  { title: 'It goes live', text: 'I put it online and show you how to run it.' },
];

// The 3D object is built up beside these steps as the visitor scrolls
function Process() {
  const ref = useRef(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const box = ref.current.getBoundingClientRect();
      const p = -box.top / Math.max(1, box.height - window.innerHeight);
      setNow(Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id='process' className='process' ref={ref}>
      <div className='process-copy'>
        <h2>How your project goes</h2>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title} className={i === now ? 'is-now' : ''}>
              <h3>{i + 1}. {s.title}</h3>
              <div><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Process;
