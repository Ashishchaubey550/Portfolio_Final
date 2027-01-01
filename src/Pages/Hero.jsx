/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import SiteStage from '../Components/SiteStage';
import { KINDS } from '../data/samples';
import { calm } from '../hooks/media';

function Hero({ name, setName, kindId, setKindId }) {
  const [look, setLook] = useState(0);
  const [touched, setTouched] = useState(false);
  const kind = KINDS.find((k) => k.id === kindId);

  // Shows each kind of business once, and stops as soon as the visitor does anything here
  useEffect(() => {
    if (touched || calm()) return undefined;
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setKindId(KINDS[i % KINDS.length].id);
      if (i === KINDS.length) clearInterval(t);
    }, 3200);
    return () => clearInterval(t);
  }, [touched, setKindId]);

  const stop = () => setTouched(true);

  return (
    <section id='home' className='hero' onPointerDown={stop} onKeyDown={stop}>
      <div className='hero-copy'>
        <h1>I build websites and everything behind them</h1>
        <p className='hero-lead'>I’m Ashish, a freelance developer in Raipur, India. Don’t take my word for it, try me:</p>
        <label className='hero-name'>
          <span>What’s your business called?</span>
          <input value={name} placeholder={kind.name} maxLength={28} autoComplete='organization' onFocus={stop} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className='chips' role='group' aria-label='What kind of business is it?'>
          {KINDS.map((k) => (
            <button key={k.id} type='button' aria-pressed={k.id === kind.id} onClick={() => { stop(); setKindId(k.id); setLook(0); }}>{k.label}</button>
          ))}
        </div>
        <div className='actions'>
          <a href='#contact' className='button' onClick={stop}>Build this for me</a>
          <a href='#work' className='text-link'>See real work</a>
        </div>
      </div>
      <SiteStage kind={kind} name={name.trim() || kind.name} look={look} onEnter={stop} onLook={() => { stop(); setLook((l) => (l + 1) % 3); }} />
    </section>
  );
}

export default Hero;
