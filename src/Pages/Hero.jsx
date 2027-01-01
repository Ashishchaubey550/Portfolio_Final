import OrderStack from '../Components/OrderStack';

function Hero() {
  return (
    <section id='home' className='hero'>
      <div className='hero-copy'>
        <h1>I build websites and everything behind them</h1>
        <p>I’m Ashish, a freelance web and app developer in Raipur, India. I work with clients anywhere, and I’m open to new projects.</p>
        <div className='actions'>
          <a href='#contact' className='button'>Tell me what you need</a>
          <a href='#work' className='text-link'>See my work</a>
        </div>
      </div>
      <OrderStack />
    </section>
  );
}

export default Hero;
