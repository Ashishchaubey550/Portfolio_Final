function PageBottom() {
  return (
    <div className='absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 text-sm uppercase text-[#AAABAB] max-lg:landscape:bottom-3 max-lg:landscape:flex-row max-lg:landscape:justify-center max-lg:landscape:gap-6 lg:bottom-10 lg:flex-row lg:justify-between lg:px-16 lg:text-base'>
      <p className='hero-rise'>Based in Raipur, Chhattisgarh</p>
      <p className='hero-rise'>Working worldwide</p>
      <p className='hero-rise flex items-center gap-3'>
        <span className='blinking-dot h-2 w-2 rounded-full bg-green-500' aria-hidden='true'></span>
        Open to new projects
      </p>
    </div>
  )
}

export default PageBottom
