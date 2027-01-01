import { useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Header from './Components/Header';
import Hero from './Pages/Hero';
import Erp from './Pages/work/Erp';
import Roop from './Pages/work/Roop';
import Karw from './Pages/work/Karw';
import Mark from './Pages/work/Mark';
import Kripon from './Pages/work/Kripon';
import About from './Pages/About';
import Contact from './Pages/Contact';
import { KINDS } from './data/samples';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function App() {
  // The name and kind picked in the hero carry through to the message in Contact
  const [name, setName] = useState('');
  const [kindId, setKindId] = useState(KINDS[0].id);

  return (
    <>
      <Header />
      <main>
        <Hero name={name} setName={setName} kindId={kindId} setKindId={setKindId} />
        <section id='work' aria-labelledby='work-title'>
          <h2 id='work-title' className='sr-only'>My work</h2>
          <Erp />
          <Mark />
          <Roop />
          <Karw />
          <Kripon />
        </section>
        <About />
        <Contact name={name} setName={setName} need={KINDS.find((k) => k.id === kindId).need} />
      </main>
    </>
  );
}

export default App;
