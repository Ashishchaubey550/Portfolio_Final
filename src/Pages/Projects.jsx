import ProjectHeading from '../Components/ProjectHeading'
import ProjectCards from '../Components/ProjectCards'

function Projects() {
  return (
    <div className='w-full bg-[#1D1D1C] px-7 pb-24 pt-20 md:px-16 lg:pt-32'>
      <div className='mx-auto max-w-[1200px]'>
        <ProjectHeading />
        <ProjectCards />
      </div>
    </div>
  )
}

export default Projects
