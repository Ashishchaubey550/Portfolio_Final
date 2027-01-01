import SectionTitle from './SectionTitle';

function ProjectHeading() {
  return (
    <div className='mb-16 md:mb-24'>
      <SectionTitle number='01'>The work</SectionTitle>
      <p className='mt-8 max-w-[22ch] text-2xl font-semibold leading-snug text-[#ABABAA] md:ml-auto md:text-right md:text-[2.5vw]'>
        Websites, stores and software I’ve had the pleasure of building.
      </p>
    </div>
  );
}

export default ProjectHeading;
