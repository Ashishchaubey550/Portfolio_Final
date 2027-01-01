import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Header from './Components/Header';
import Page1 from './Pages/Page1';
import Projects from './Pages/Projects';
import About from './Pages/About';
import Contact from './Pages/Contact';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function App() {
  return (
    <div id="main" className="font-sans">
      <Header />
      <main>
        <section id="home"><Page1 /></section>
        <section id="work"><Projects /></section>
        <section id="about"><About /></section>
        <section id="contact"><Contact /></section>
      </main>
    </div>
  );
}

export default App;
