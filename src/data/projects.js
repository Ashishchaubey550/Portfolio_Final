import karw from '../assets/projects/karw-demo.jpg';
import mark from '../assets/projects/mark-construction-v2.jpg';
import erpDashboard from '../assets/shots/erp-dashboard.webp';
import erpPurchase from '../assets/shots/erp-purchase.webp';
import erpStock from '../assets/shots/erp-stock.webp';
import roopHome from '../assets/shots/roop-home.webp';
import roopDrops from '../assets/shots/roop-drops.webp';
import roopLookbook from '../assets/shots/roop-lookbook.webp';
import kripon from '../assets/shots/kripon.webp';

export const GITHUB_URL = 'https://github.com/Ashishchaubey550';

export const CONTACT = {
  email: 'digital@kripon.in',
  phone: '+91 88238 50908',
  phoneLink: 'tel:+918823850908',
  whatsapp: '917024306915',
};

const phone = (id, count) => Array.from({ length: count }, (_, i) => `/phone/${id}-${i}.webp`);
const frames = (id, count) => Array.from({ length: count }, (_, i) => `/seq/${id}/${String(i).padStart(2, '0')}.webp`);

// "screens" play in order on the 3D screen as the visitor scrolls through the project.
// "blend" fades from one to the next; recorded frames just follow each other.
// "hold" is how many screens of scrolling the project stays for.
// "phone" is the same site on a phone.
// "cover" shows when 3D is off. A project without a link is shown without one.
export const projects = [
  {
    id: 'erp',
    hold: 1.2,
    title: 'Kripon ERP',
    description: 'Runs a factory’s purchase, store, dispatch, invoices and GST reports, for many companies from one system.',
    tools: 'Next.js, Node.js, PostgreSQL',
    cover: erpDashboard,
    screens: [erpDashboard, erpPurchase, erpStock],
    phone: phone('erp', 3),
    blend: true,
  },
  {
    id: 'mark',
    hold: 1.7,
    title: 'Mark Construction',
    description: 'Website for a builder in Hyderabad, where a floor plan grows into a finished home.',
    tools: 'Next.js, GSAP, Three.js',
    cover: mark,
    screens: frames('mark', 56),
    phone: phone('mark', 3),
    link: `${GITHUB_URL}/mark-construction-v2`,
    linkText: 'View the code',
  },
  {
    id: 'roop',
    hold: 1.2,
    title: 'ROOP',
    description: 'Online store for a streetwear brand, with search, wishlist, cart and customer accounts.',
    tools: 'React, Wix',
    cover: roopHome,
    screens: [roopHome, roopDrops, roopLookbook],
    phone: phone('roop', 3),
    blend: true,
    link: 'https://roop-alpha.vercel.app',
    linkText: 'Visit the store',
  },
  {
    id: 'karw',
    hold: 1.7,
    title: 'KARW Studio',
    description: 'Homepage for an interior and architecture studio, where an arch in the wall opens into the room.',
    tools: 'Next.js, GSAP, WebGL',
    cover: karw,
    screens: frames('karw', 44),
    phone: phone('karw', 3),
    link: `${GITHUB_URL}/karw-demo`,
    linkText: 'View the code',
  },
  {
    id: 'kripon',
    hold: 0.8,
    title: 'Kripon Digital',
    description: 'Website for my own studio, working with businesses across India, Nepal and Bhutan.',
    tools: 'React, GSAP',
    cover: kripon,
    screens: [kripon],
    phone: phone('kripon', 2),
    link: 'https://www.kripon.in',
    linkText: 'Visit the site',
  },
];
