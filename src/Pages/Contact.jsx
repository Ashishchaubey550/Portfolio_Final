/* eslint-disable react/prop-types */
import { useState } from 'react';
import { CONTACT, GITHUB_URL } from '../data/projects';

const WHAT = ['a website', 'an online store', 'business software', 'an app', 'help with my current site'];
const WHEN = ['as soon as possible', 'within a month', 'in two or three months', 'whenever suits you'];

function Contact({ name: who, setName: setWho, need }) {
  const [picked, setWhat] = useState(null);
  const what = picked ?? need;
  const [when, setWhen] = useState(WHEN[1]);

  const message = `Hi Ashish, I need ${what} for ${who.trim() || 'my business'}. I’d like it ready ${when}.`;
  const whatsapp = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
  const email = `mailto:${CONTACT.email}?subject=${encodeURIComponent('New project')}&body=${encodeURIComponent(message)}`;

  return (
    <section id='contact' className='contact'>
      <h2>Fill in the blanks, then send it to me</h2>
      <p className='brief'>
        Hi Ashish, I need{' '}
        <select aria-label='What you need' value={what} onChange={(e) => setWhat(e.target.value)}>
          {WHAT.map((o) => <option key={o}>{o}</option>)}
        </select>{' '}
        for{' '}
        <input aria-label='Your business' placeholder='my business' maxLength={60} autoComplete='organization' value={who} size={Math.max(11, who.length)} onChange={(e) => setWho(e.target.value)} />
        . I’d like it ready{' '}
        <select aria-label='When you need it' value={when} onChange={(e) => setWhen(e.target.value)}>
          {WHEN.map((o) => <option key={o}>{o}</option>)}
        </select>
        .
      </p>
      <div className='actions'>
        <a className='button' href={whatsapp} target='_blank' rel='noreferrer'>Send on WhatsApp</a>
        <a className='text-link' href={email}>Send by email</a>
      </div>
      <footer>
        <p>© {new Date().getFullYear()} Ashish Chaubey</p>
        <a href={CONTACT.phoneLink}>{CONTACT.phone}</a>
        <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <a href={GITHUB_URL} target='_blank' rel='noreferrer'>GitHub</a>
      </footer>
    </section>
  );
}

export default Contact;
