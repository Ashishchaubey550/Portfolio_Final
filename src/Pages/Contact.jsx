import { CONTACT, GITHUB_URL } from '../data/projects';

const link = 'underline decoration-2 underline-offset-4 hover:no-underline';

function Contact() {
  return (
    <div className='flex min-h-[80vh] w-full flex-col bg-[#f6f4f4] px-7 pt-28 text-[#1D1D1C] md:px-16 lg:pt-40'>
      <div className='mx-auto flex w-full max-w-[1200px] flex-1 flex-col'>
        <h2 className='text-[13vw] font-black uppercase leading-[0.95] md:text-[8vw]'>Let’s build yours</h2>
        <p className='mt-8 max-w-[45ch] text-xl md:text-2xl'>Tell me what you need and when you need it. Send a message, email or call.</p>
        <div className='mt-10 flex flex-col items-start gap-6 text-xl font-semibold md:flex-row md:flex-wrap md:items-center md:gap-10'>
          <a href={CONTACT.whatsapp} target='_blank' rel='noreferrer' className='rounded-full bg-[#1D1D1C] px-8 py-4 text-[#F5F5F5] hover:bg-black'>Message me on WhatsApp</a>
          <a href={`mailto:${CONTACT.email}`} className={link}>{CONTACT.email}</a>
          <a href={CONTACT.phoneLink} className={link}>{CONTACT.phone}</a>
        </div>
        <footer className='mt-auto flex flex-wrap justify-between gap-x-8 gap-y-3 pb-8 pt-24 text-base'>
          <p>© {new Date().getFullYear()} Ashish Chaubey</p>
          <div className='flex gap-8'>
            <a href={GITHUB_URL} target='_blank' rel='noreferrer' className={link}>GitHub</a>
            <a href='https://www.kripon.in' target='_blank' rel='noreferrer' className={link}>Kripon Digital</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Contact;
