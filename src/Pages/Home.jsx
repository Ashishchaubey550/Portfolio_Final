import { useEffect, useState } from 'react';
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
  const [current, setCurrent] = useState('');
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) setCurrent(e.target.id);
      else setCurrent((id) => (id === e.target.id ? '' : id));
    }), { rootMargin: '-50% 0px -50% 0px' });
    projects.forEach((p) => watch.observe(document.getElementById(p.id)));
    return () => watch.disconnect();
  }, []);
  return (
    <nav className={`project-list ${current ? 'is-on' : ''}`} aria-label='Projects'>
      {projects.map((p) => <a key={p.id} href={`#${p.id}`} aria-current={current === p.id ? 'true' : undefined}>{p.title}</a>)}
    </nav>
  );
}

export function Hero() {
  return (
    <section id='home' className='hero'>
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
    </section>
  );
}

export function Layers() {
  return LAYERS.map((l) => (
    <section key={l.id} id={l.id} className='layer'>
      <div className='layer-copy'>
        <h2>{l.title}</h2>
        <p>{l.text}</p>
      </div>
    </section>
  ));
}

export function Work() {
  return (
    <section id='work' aria-labelledby='work-title' data-dark=''>
      <h2 id='work-title' className='sr-only'>My work</h2>
      <ProjectList />
      {projects.map((p) => (
        <article key={p.id} id={p.id} className={`project ${p.blend ? '' : 'is-long'}`}>
          <div className='project-copy'>
            <img src={p.cover} alt={`${p.title} website`} loading='lazy' width='1280' height='800' />
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <p>Built with {p.tools}</p>
            {p.link && <a className='text-link' href={p.link} target='_blank' rel='noreferrer'>{p.linkText}</a>}
          </div>
        </article>
      ))}
    </section>
  );
}

export function About() {
  return (
    <section id='about' className='about'>
      <h2>You talk to the person who writes the code.</h2>
      <p className='about-lead'>I design the pages, write the server and set up the database myself. I also run <a href='https://www.kripon.in' target='_blank' rel='noreferrer'>Kripon Digital</a>, my web and app studio.</p>
      <dl>
        {SERVICES.map((s) => (
          <div key={s.title}>
            <dt>{s.title}</dt>
            <dd>{s.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
