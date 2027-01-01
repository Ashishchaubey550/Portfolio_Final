/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import SampleArt from './SampleArt';
import { calm } from '../hooks/media';

// A sample site for the visitor's business, with the server and database behind it.
// Pressing the site's button sends a real-looking order through all three.
function SiteStage({ kind, name, look, onLook, onEnter }) {
  const ref = useRef(null);
  const timers = useRef([]);
  const [step, setStep] = useState('idle'); // idle, server, saved
  const [count, setCount] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [bg, fg, accent, onAccent] = kind.looks[look];

  // Changing the business or the look shows the outline first, then paints it in
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setStep('idle');
    setCount(0);
    if (calm()) return undefined;
    setDrawing(true);
    const t = setTimeout(() => setDrawing(false), 420);
    return () => clearTimeout(t);
  }, [kind, look]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 700px)', () => {
      gsap.from('.layer-server', { x: 120, y: 180, duration: 1.4, ease: 'expo.out', delay: 0.2 });
      gsap.from('.layer-data', { x: -180, y: 220, duration: 1.4, ease: 'expo.out', delay: 0.3 });
    });
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
      const hero = ref.current.closest('section');
      const options = { duration: 1.2, ease: 'power2.out' };
      const turnY = gsap.quickTo('.stage-turn', 'rotationY', options);
      const turnX = gsap.quickTo('.stage-turn', 'rotationX', options);
      const move = (e) => {
        turnY((e.clientX / window.innerWidth - 0.5) * 12);
        turnX(-(e.clientY / window.innerHeight - 0.5) * 9);
      };
      hero.addEventListener('mousemove', move);
      return () => hero.removeEventListener('mousemove', move);
    });
  }, { scope: ref });

  const fly = (from, to) => {
    const box = ref.current.getBoundingClientRect();
    const mid = (el) => {
      const r = ref.current.querySelector(el).getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + Math.min(r.height / 2, 70) };
    };
    const a = mid(from);
    const b = mid(to);
    gsap.timeline()
      .set('.packet', { x: a.x, y: a.y, scale: 0.4, opacity: 1 })
      .to('.packet', { x: b.x, y: b.y, scale: 1, duration: 0.65, ease: 'power2.inOut' })
      .to('.packet', { opacity: 0, scale: 0.6, duration: 0.2 });
  };

  const send = contextSafe(() => {
    if (step === 'server') return;
    const still = calm();
    setStep('server');
    if (!still) fly('.site-cta', '.layer-server');
    timers.current = [
      setTimeout(contextSafe(() => { if (!still) fly('.layer-server', '.layer-data'); }), 1100),
      setTimeout(() => { setCount((c) => c + 1); setStep('saved'); }, still ? 0 : 1800),
    ];
  });

  const rows = [...Array.from({ length: count }, (_, i) => ({ id: 1042 + count - i, cells: kind.added })), ...kind.rows.map((cells, i) => ({ id: 1042 - i, cells }))].slice(0, 3);
  // The name shrinks to fit: by its longest word, and by its whole length
  const word = Math.max(5, ...name.split(' ').map((w) => w.length));
  const size = Math.min(15, 128 / Math.max(6, word * 1.15, name.length * 0.62));

  return (
    <div className='stage' ref={ref} onPointerEnter={onEnter}>
      <div className='stage-turn'>
        <div className={`layer layer-data ${step === 'saved' ? 'is-busy' : ''}`}>
          <p className='layer-name'>The database</p>
          <table>
            <thead className='sr-only'><tr><th scope='col'>Number</th><th scope='col'>{kind.head}</th><th scope='col'>Detail</th></tr></thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id} className={step === 'saved' && i === 0 ? 'is-new' : ''}>
                  <td>{row.id}</td><td>{row.cells[0]}</td><td>{row.cells[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`layer layer-server ${step === 'server' ? 'is-busy' : ''}`}>
          <p className='layer-name'>The server</p>
          <pre aria-hidden='true'><code><span>{`app.post('${kind.route}', async (req, res) => {`}</span><span className='hot'>{'  const saved = await db.save(req.body)'}</span><span className='hot'>{'  res.json({ ok: true, saved })'}</span></code></pre>
        </div>
        <div className={`site look-${look} ${drawing ? 'is-drawing' : ''}`} style={{ '--bg': bg, '--fg': fg, '--ac': accent, '--on': onAccent, '--word': word, '--name': `${size}cqw` }}>
          <div className='site-copy'>
            <p className='site-name'>{name}</p>
            <p className='site-line'>{kind.line}</p>
            <button type='button' className='site-cta' onClick={send}>{kind.cta}</button>
          </div>
          <SampleArt kind={kind.id} />
        </div>
      </div>
      <span className='packet' aria-hidden='true'>{kind.added[0]}</span>
      <div className='stage-foot'>
        <p role='status'>
          {step === 'idle' && `Press “${kind.cta}” and watch what happens behind the page.`}
          {step === 'server' && 'The server has it.'}
          {step === 'saved' && `Number ${rows[0].id} is saved. I build all three parts.`}
        </p>
        <button type='button' className='text-link' onClick={onLook}>Try another look</button>
      </div>
    </div>
  );
}

export default SiteStage;
