/* eslint-disable react/prop-types */
function TiltText({ tiltRef }) {
  return (
    <h1 id='tiltDev' ref={tiltRef} className='m-auto flex flex-col items-center justify-center text-center font-bold uppercase leading-[1.1] text-[#AAAAAA] max-lg:gap-1'>
      <span className='hero-rise block text-[min(8.5vw,7.5vh)] lg:text-[4.1vw]'>I’m a&nbsp;<span className='inline-block text-[#F5F5F5]'>Freelance Web & App</span></span>
      <span className='hero-rise block text-[min(10vw,9vh)] lg:text-[5vw]'>Developer Available</span>
      <span className='hero-rise block text-[min(8.5vw,7.5vh)] lg:text-[4.1vw]'>To hire</span>
    </h1>
  )
}

export default TiltText
