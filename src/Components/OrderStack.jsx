import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const FIRST_ROWS = [
  { id: 1042, item: 'Jasmine string', price: 60 },
  { id: 1041, item: 'Rose garland', price: 150 },
];
const REDUCED = '(prefers-reduced-motion: reduce)';

// A tiny working example: press Buy on the page, the server handles it, the database keeps it.
function OrderStack() {
  const ref = useRef(null);
  const [rows, setRows] = useState(FIRST_ROWS);
  const [step, setStep] = useState('idle'); // idle, server, saved
  const timers = useRef([]);

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.layer', { x: 0, y: 0, z: 0, duration: 1.4, ease: 'expo.out', delay: 0.15 });
    });
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover)', () => {
      const hero = ref.current.closest('section');
      const options = { duration: 1.2, ease: 'power2.out' };
      const turnY = gsap.quickTo('.stack-turn', 'rotationY', options);
      const turnX = gsap.quickTo('.stack-turn', 'rotationX', options);
      const move = (e) => {
        turnY((e.clientX / window.innerWidth - 0.5) * 16);
        turnX(-(e.clientY / window.innerHeight - 0.5) * 12);
      };
      hero.addEventListener('mousemove', move);
      return () => hero.removeEventListener('mousemove', move);
    });
    return () => timers.current.forEach(clearTimeout);
  }, { scope: ref });

  const buy = contextSafe(() => {
    if (step === 'server') return;
    const pause = window.matchMedia(REDUCED).matches ? 0 : 900;
    setStep('server');
    if (pause) gsap.fromTo('.layer-server', { scale: 1 }, { scale: 1.04, duration: 0.2, yoyo: true, repeat: 1 });
    timers.current.push(setTimeout(() => {
      setRows((old) => [{ id: old[0].id + 1, item: 'Marigold garland', price: 120 }, ...old].slice(0, 4));
      setStep('saved');
      if (pause) gsap.fromTo('.layer-data', { scale: 1 }, { scale: 1.04, duration: 0.2, yoyo: true, repeat: 1 });
    }, pause));
  });

  return (
    <div className='stack' ref={ref}>
      <div className='stack-turn'>
        <div className='layer layer-data'>
          <p className='layer-name'>The database</p>
          <table>
            <thead><tr><th scope='col'>Order</th><th scope='col'>Item</th><th scope='col'>Price</th></tr></thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id} className={step === 'saved' && i === 0 ? 'is-new' : ''}>
                  <td>{row.id}</td><td>{row.item}</td><td>₹{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`layer layer-server ${step === 'server' ? 'is-busy' : ''}`}>
          <p className='layer-name'>The server</p>
          <pre aria-hidden='true'><code><span>{"app.post('/orders', async (req, res) => {"}</span><span className='hot'>{'  const order = await save(req.body)'}</span><span className='hot'>{'  res.json({ paid: true, order })'}</span><span>{'})'}</span></code></pre>
        </div>
        <div className='layer layer-page'>
          <p className='layer-name'>The page</p>
          <svg viewBox='0 0 240 92' className='garland' aria-hidden='true'>
            <path d='M6 6 Q120 120 234 6' fill='none' stroke='#2F6B3C' strokeWidth='3' />
            {Array.from({ length: 13 }, (_, i) => {
              const t = (i + 0.5) / 13;
              const x = (1 - t) ** 2 * 6 + 2 * (1 - t) * t * 120 + t ** 2 * 234;
              const y = (1 - t) ** 2 * 6 + 2 * (1 - t) * t * 120 + t ** 2 * 6;
              return (
                <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 20})`}>
                  {[0, 45, 90, 135].map((a) => <ellipse key={a} rx='13' ry='6' fill={i % 2 ? '#E2571A' : '#F5A300'} transform={`rotate(${a})`} />)}
                  <circle r='4.5' fill={i % 2 ? '#B53C0C' : '#D97E00'} />
                </g>
              );
            })}
          </svg>
          <p className='shop-item'>Marigold garland <span>₹120</span></p>
          <button type='button' onClick={buy}>{step === 'server' ? 'Sending order' : step === 'saved' ? 'Buy another' : 'Buy now'}</button>
        </div>
      </div>
      <p className='stack-note' role='status'>
        {step === 'idle' && 'Press Buy now and watch what happens behind the page.'}
        {step === 'server' && 'The server has your order.'}
        {step === 'saved' && `Order ${rows[0].id} is saved. I build all three parts.`}
      </p>
    </div>
  );
}

export default OrderStack;
