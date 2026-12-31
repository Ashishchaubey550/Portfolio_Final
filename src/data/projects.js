import karw from '../assets/projects/karw-demo.jpg';
import mark from '../assets/projects/mark-construction-v2.jpg';
import roop from '../assets/projects/roop.jpg';
import kripon from '../assets/projects/kriponfinal.jpg';

export const GITHUB_URL = 'https://github.com/Ashishchaubey550';

export const projects = [
  {
    title: 'KARW Studio',
    description: 'Homepage for an interior and architecture design studio, with smooth scrolling and a custom WebGL effect. Built with Next.js and GSAP.',
    image: karw,
    link: `${GITHUB_URL}/karw-demo`,
    linkText: 'View code',
  },
  {
    title: 'Mark Construction',
    description: 'Website for a construction and interiors company in Hyderabad. Built with Next.js, GSAP and Three.js.',
    image: mark,
    link: `${GITHUB_URL}/mark-construction-v2`,
    linkText: 'View code',
  },
  {
    title: 'ROOP',
    description: 'Online store for a streetwear brand, with search, wishlist, cart and customer accounts. Built with React and Wix.',
    image: roop,
    link: 'https://roop-alpha.vercel.app',
    linkText: 'Visit site',
  },
  {
    title: 'Kripon Digital',
    description: 'Website for a web, app and UI/UX agency working across India, Nepal and Bhutan. Built with React and GSAP.',
    image: kripon,
    link: 'https://www.kripon.in',
    linkText: 'Visit site',
  },
];
