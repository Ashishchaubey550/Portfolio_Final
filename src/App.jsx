import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './Components/Header';
import Stage from './Components/Stage';
import { About, Hero, Layers, Process, Services, Work } from './Pages/Home';
import Contact from './Pages/Contact';
import { startClock } from './scene/clock';
import { startWords } from './scene/words';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function App() {
  const [flat, setFlat] = useState(calm);
  const flood = useRef(null);
  const goFlat = useCallback(() => setFlat(true), []);

  useEffect(() => {
    if (flat) return undefined;
    const stopWords = startWords(flood.current);
    const stopClock = startClock();
    return () => { stopClock(); stopWords(); };
  }, [flat]);

  return (
    <div className={flat ? 'flat' : 'staged'}>
      {!flat && <div className='flood' ref={flood} aria-hidden='true' />}
      <Header />
      {!flat && <Stage onFlat={goFlat} />}
      <main>
        <Hero />
        <Layers />
        <Work />
        <About />
        <Services />
        <Process />
        <Contact />
      </main>
    </div>
  );
}

export default App;
