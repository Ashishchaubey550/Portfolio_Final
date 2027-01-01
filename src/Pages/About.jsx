import SectionTitle from '../Components/SectionTitle';

const services = [
  { title: 'Websites', text: 'Fast, animated sites for businesses, studios and agencies.', tools: 'React, Next.js, Tailwind CSS, GSAP, Three.js' },
  { title: 'Online stores', text: 'Search, wishlist, cart and customer accounts.', tools: 'React, Wix' },
  { title: 'Business software', text: 'Stock, purchase, billing and reports, with a login for each person’s job.', tools: 'Next.js, Node.js, Express, PostgreSQL' },
];

function About() {
  return (
    <div className='w-full bg-[#1D1D1C] px-7 pb-28 pt-16 text-[#ABABAA] md:px-16'>
      <div className='mx-auto max-w-[1200px]'>
        <SectionTitle number='02'>About</SectionTitle>
        <div className='mt-12 grid gap-16 md:mt-20 md:grid-cols-2 md:gap-x-[100px]'>
          <div className='space-y-6 text-xl leading-relaxed md:text-2xl md:leading-relaxed'>
            <p className='text-[#F5F5F5]'>I’m Ashish Chaubey, a freelance web and app developer in Raipur, India.</p>
            <p>I design and build the whole thing: the pages people see, the server behind them and the database. You talk to the person who writes the code.</p>
            <p>I also run <a href='https://www.kripon.in' target='_blank' rel='noreferrer' className='text-[#F5F5F5] underline underline-offset-4'>Kripon Digital</a>, my web and app studio.</p>
          </div>
          <dl className='space-y-10'>
            {services.map((s) => (
              <div key={s.title}>
                <dt className='text-3xl font-semibold text-[#F5F5F5]'>{s.title}</dt>
                <dd className='mt-2 text-lg'>{s.text}</dd>
                <dd className='mt-1 text-base'>Built with {s.tools}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default About;
