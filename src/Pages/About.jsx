import { projects } from '../data/projects';

const services = [
  { title: 'Websites', text: 'Fast, animated sites for businesses, studios and agencies.', made: ['karw', 'mark', 'kripon'] },
  { title: 'Online stores', text: 'Search, wishlist, cart and customer accounts.', made: ['roop'] },
  { title: 'Business software', text: 'Stock, purchase, billing and reports, with a login for each person’s job.', made: ['erp'] },
];

function About() {
  return (
    <section id='about' className='about'>
      <h2>You talk to the person who writes the code.</h2>
      <p className='about-lead'>I design the pages, write the server and set up the database myself. I also run <a href='https://www.kripon.in' target='_blank' rel='noreferrer'>Kripon Digital</a>, my web and app studio.</p>
      <ul className='services'>
        {services.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <div className='service-shots'>
              {s.made.map((id) => {
                const p = projects.find((x) => x.id === id);
                return <img key={id} src={p.image} alt={p.title} loading='lazy' width='1280' height='800' />;
              })}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default About;
