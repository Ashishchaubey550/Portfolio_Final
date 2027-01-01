import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Header from './Components/Header';
import Hero from './Pages/Hero';
import Work from './Pages/Work';
import About from './Pages/About';
import Contact from './Pages/Contact';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Work />
        <About />
        <Contact />
      </main>
    </>
  );
}

export default App;
