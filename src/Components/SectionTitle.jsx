/* eslint-disable react/prop-types */
function SectionTitle({ number, children }) {
  return (
    <h2 className='flex gap-4 text-5xl font-black uppercase leading-none text-[#ABABAA] md:text-[6vw]'>
      <span className='text-[#8A8A89] underline' aria-hidden='true'>{number}.</span>
      <span>{children}</span>
    </h2>
  );
}

export default SectionTitle;
