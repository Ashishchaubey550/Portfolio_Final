import { useEffect, useState } from 'react';
import Beat from '../Components/Beat';
import { useBeat, useStep } from '../scene/hooks';
import { projects } from '../data/projects';

const LAYERS = [
  { id: 'page', title: 'The page people see', text: 'Fast, clear and easy to use, on a phone or a big screen.' },
  { id: 'server', title: 'The server that does the work', text: 'Takes each order, checks it and sends it where it needs to go.' },
  { id: 'database', title: 'The database that remembers', text: 'Every customer, order and payment, saved and easy to find.' },
];

const SERVICES = [
  { title: 'Websites', text: 'Animated sites for businesses, studios and agencies.' },
  { title: 'Online stores', text: 'Search, wishlist, cart and customer accounts.' },
  { title: 'Business software', text: 'Stock, purchase, billing and reports, with a login for each person’s job.' },
];

const STEPS = [
  { title: 'We talk', text: 'You tell me what you need. We agree on what to build, the price and the date before I start.' },
  { title: 'You see the design', text: 'I show you the pages first, and change them until you like them.' },
  { title: 'I build it', text: 'The pages, the server and the database, on a private link where you can follow along.' },
  { title: 'It goes live', text: 'I put it online and show you how to run it.' },
];

// Tells the visitor what the 3D can do, then what they just did
function Hint() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const saved = () => setCount((n) => n + 1);
    window.addEventListener('order-saved', saved);
    return () => window.removeEventListener('order-saved', saved);
  }, []);
  return (
    <p className='hint' aria-live='polite'>
      {count === 0
        ? 'Press the 3D page to send an order through, or drag to turn it.'
        : `Saved. ${count === 1 ? 'Your order' : `Order ${count}`} went from the page to the server to the database.`}
    </p>
  );
}

// Lets a busy visitor jump straight to one project
function ProjectList() {
  const now = useBeat();
  const on = projects.some((p) => p.id === now);
  return (
    <nav className={`project-list ${on ? 'is-on' : ''}`} aria-label='Projects'>
      {projects.map((p) => <a key={p.id} href={`#${p.id}`} aria-current={now === p.id ? 'true' : undefined}>{p.title}</a>)}
    </nav>
  );
}

export function Hero() {
  return (
    <Beat id='home' hold={0.2} pinClass='hero'>
      <h1>
        {['I build', 'websites and', 'everything', 'behind them'].map((line, i) => (
          <span key={line} className='line'><span style={{ animationDelay: `${0.1 + i * 0.09}s` }}>{line} </span></span>
        ))}
      </h1>
      <div className='hero-foot'>
        <p>Ashish Chaubey, freelance web developer in Raipur, India. Working worldwide.</p>
        <a href='#contact' className='button'>Start a project</a>
        <Hint />
      </div>
    </Beat>
  );
}

export function Layers() {
  return LAYERS.map((l) => (
    <Beat key={l.id} id={l.id} hold={0.45} pinClass='side-copy'>
      <h2>{l.title}</h2>
      <p>{l.text}</p>
    </Beat>
  ));
}

export function Work() {
  return (
    <section id='work' aria-labelledby='work-title'>
      <h2 id='work-title' className='sr-only'>My work</h2>
      <ProjectList />
      {projects.map((p) => (
        <Beat as='article' key={p.id} id={p.id} hold={p.hold} className='project' pinClass='project-copy'>
          <img src={p.cover} alt={`${p.title} website`} loading='lazy' width='1280' height='800' />
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <p>Built with {p.tools}</p>
          {p.link && <a className='text-link' href={p.link} target='_blank' rel='noreferrer'>{p.linkText}</a>}
        </Beat>
      ))}
    </section>
  );
}

export function About() {
  return (
    <Beat id='about' hold={0.45} pinClass='side-copy'>
      <h2>You talk to the person who writes the code</h2>
      <p>I design the pages, write the server and set up the database myself. I also run <a href='https://www.kripon.in' target='_blank' rel='noreferrer'>Kripon Digital</a>, my web and app studio.</p>
    </Beat>
  );
}

export function Services() {
  const now = useStep('services', SERVICES.length);
  return (
    <Beat id='services' hold={1.5} pinClass='side-copy services'>
      <h2 className='sr-only'>What I build</h2>
      <ul className='steps'>
        {SERVICES.map((s, i) => (
          <li key={s.title} className={i === now ? 'is-now' : ''}>
            <h3>{s.title}</h3>
            <div><p>{s.text}</p></div>
          </li>
        ))}
      </ul>
    </Beat>
  );
}

export function Process() {
  const now = useStep('process', STEPS.length);
  return (
    <Beat id='process' hold={2.4} pinClass='side-copy process'>
      <h2>How your project goes</h2>
      <ol className='steps'>
        {STEPS.map((s, i) => (
          <li key={s.title} className={i === now ? 'is-now' : ''}>
            <h3>{i + 1}. {s.title}</h3>
            <div><p>{s.text}</p></div>
          </li>
        ))}
      </ol>
    </Beat>
  );
}
