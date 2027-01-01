import { useEffect, useState } from 'react';

function Header() {
  const [state, setState] = useState('top'); // top, shown, hidden

  // Steps aside while reading down, comes back on the way up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 60) setState('top');
      else if (Math.abs(y - last) > 6) setState(y > last ? 'hidden' : 'shown');
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav aria-label='Main' className={`nav is-${state}`}>
      <a href='#home' className='nav-name'>Ashish Chaubey</a>
      <a href='#work'>Work</a>
      <a href='#about'>About</a>
      <a href='#contact'>Contact</a>
    </nav>
  );
}

export default Header;
