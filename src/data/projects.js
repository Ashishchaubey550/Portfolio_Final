import karw from '../assets/projects/karw-demo.jpg';
import mark from '../assets/projects/mark-construction-v2.jpg';
import erpDashboard from '../assets/shots/erp-dashboard.webp';
import erpPurchase from '../assets/shots/erp-purchase.webp';
import erpStock from '../assets/shots/erp-stock.webp';
import erpReceivables from '../assets/shots/erp-receivables.webp';
import erpTools from '../assets/shots/erp-tools.webp';
import roopHome from '../assets/shots/roop-home.webp';
import roopDrops from '../assets/shots/roop-drops.webp';
import roopLookbook from '../assets/shots/roop-lookbook.webp';
import roopFit from '../assets/shots/roop-fit.webp';
import kripon from '../assets/shots/kripon.webp';

export const GITHUB_URL = 'https://github.com/Ashishchaubey550';

export const CONTACT = {
  email: 'digital@kripon.in',
  phone: '+91 88238 50908',
  phoneLink: 'tel:+918823850908',
  whatsapp: '917024306915',
};

// Each project has its own section in src/Pages/work. A project without a link is shown without one.
export const projects = {
  erp: {
    title: 'Kripon ERP',
    description: 'Runs a factory’s purchase, gate, store, dispatch, invoices and GST reports, for many companies from one system.',
    tools: 'Next.js, Node.js, PostgreSQL',
    cover: erpDashboard,
    screens: [
      { name: 'Dashboard', image: erpDashboard, note: 'What needs attention today.' },
      { name: 'Purchase', image: erpPurchase, note: 'Every order, from request to approval.' },
      { name: 'Stock', image: erpStock, note: 'What is on the shelf, and what is running out.' },
      { name: 'Money owed', image: erpReceivables, note: 'Who has to pay, and how late they are.' },
      { name: 'Tools', image: erpTools, note: 'Who took which tool, and when it is due back.' },
    ],
  },
  roop: {
    title: 'ROOP',
    description: 'Online store for a streetwear brand, with search, wishlist, cart and customer accounts.',
    tools: 'React, Wix',
    cover: roopHome,
    link: 'https://roop-alpha.vercel.app',
    linkText: 'Visit the store',
    screens: [
      { name: 'Home', image: roopHome },
      { name: 'Latest drops', image: roopDrops },
      { name: 'Lookbook', image: roopLookbook },
      { name: 'Classics', image: roopFit },
    ],
  },
  karw: {
    title: 'KARW Studio',
    description: 'Homepage for an interior and architecture studio. Scroll, and the arch in the wall opens into the room.',
    tools: 'Next.js, GSAP, WebGL',
    cover: karw,
    link: `${GITHUB_URL}/karw-demo`,
    linkText: 'View the code',
    frames: 44,
  },
  mark: {
    title: 'Mark Construction',
    description: 'Website for a builder in Hyderabad. Scroll, and a floor plan grows into a finished home with the lights on.',
    tools: 'Next.js, GSAP, Three.js',
    cover: mark,
    link: `${GITHUB_URL}/mark-construction-v2`,
    linkText: 'View the code',
    frames: 56,
  },
  kripon: {
    title: 'Kripon Digital',
    description: 'Website for my own studio, working with businesses across India, Nepal and Bhutan.',
    tools: 'React, GSAP',
    cover: kripon,
    link: 'https://www.kripon.in',
    linkText: 'Visit the site',
  },
};
