import { CONTACT } from '../data/projects';

const link = 'py-2 hover:text-[#F5F5F5]';

function Header() {
  return (
    <nav aria-label='Main' className='fixed inset-x-3 top-3 z-10 flex h-16 items-center justify-between rounded-[32px] bg-[#1D1D1C] pl-5 pr-3 text-sm font-bold uppercase text-[#AAABAB] lg:inset-x-7 lg:h-20 lg:rounded-[50px] lg:px-16 lg:text-base'>
      <a href='#home' className={link}>Ashish</a>
      <div className='flex items-center gap-4 sm:gap-8'>
        <a href='#work' className={link}>Work</a>
        <a href='#about' className={link}>About</a>
        <a href='#contact' className={`${link} hidden sm:inline`}>Contact</a>
        <a href={CONTACT.whatsapp} target='_blank' rel='noreferrer' className='whitespace-nowrap rounded-full border-2 border-current bg-black px-4 py-2 normal-case text-[#F5F5F5] hover:bg-[#F5F5F5] hover:text-black lg:px-8'>Hire me</a>
      </div>
    </nav>
  );
}

export default Header;
