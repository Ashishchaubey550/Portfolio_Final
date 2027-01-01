import erp from '../assets/projects/kripon-erp.jpg';
import karw from '../assets/projects/karw-demo.jpg';
import mark from '../assets/projects/mark-construction-v2.jpg';
import roop from '../assets/projects/roop.jpg';
import kripon from '../assets/projects/kriponfinal.jpg';

export const GITHUB_URL = 'https://github.com/Ashishchaubey550';

export const CONTACT = {
  email: 'digital@kripon.in',
  phone: '+91 88238 50908',
  phoneLink: 'tel:+918823850908',
  whatsapp: '917024306915',
};

// Each project gets its own full-screen section. "id" picks its colours and layout in index.css.
// A project without a link is shown without one.
export const projects = [
  {
    id: 'erp',
    title: 'Kripon ERP',
    description: 'Runs a factory’s purchase, gate, store, dispatch, invoices and GST reports, for many companies from one system.',
    tools: 'Next.js, Node.js, PostgreSQL',
    image: erp,
    alt: 'Kripon ERP dashboard with sample data',
  },
  {
    id: 'roop',
    title: 'ROOP',
    description: 'Online store for a streetwear brand, with search, wishlist, cart and customer accounts.',
    tools: 'React, Wix',
    image: roop,
    alt: 'ROOP store homepage',
    link: 'https://roop-alpha.vercel.app',
    linkText: 'Visit the store',
  },
  {
    id: 'karw',
    title: 'KARW Studio',
    description: 'Homepage for an interior and architecture studio, with smooth scrolling and a custom WebGL effect.',
    tools: 'Next.js, GSAP',
    image: karw,
    alt: 'KARW Studio homepage',
    link: `${GITHUB_URL}/karw-demo`,
    linkText: 'View the code',
  },
  {
    id: 'mark',
    title: 'Mark Construction',
    description: 'Website for a construction and interiors company in Hyderabad.',
    tools: 'Next.js, GSAP, Three.js',
    image: mark,
    alt: 'Mark Construction homepage',
    link: `${GITHUB_URL}/mark-construction-v2`,
    linkText: 'View the code',
  },
  {
    id: 'kripon',
    title: 'Kripon Digital',
    description: 'Website for my own studio, working with businesses across India, Nepal and Bhutan.',
    tools: 'React, GSAP',
    image: kripon,
    alt: 'Kripon Digital homepage',
    link: 'https://www.kripon.in',
    linkText: 'Visit the site',
  },
];
