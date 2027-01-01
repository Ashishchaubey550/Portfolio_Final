import { projects } from '../../data/projects';
import FrameScroll from '../../Components/FrameScroll';
import ProjectCopy from '../../Components/ProjectCopy';

function Karw() {
  const project = projects.karw;
  return (
    <article className='project project-karw project-tall'>
      <div className='project-stick'>
        <FrameScroll id='karw' count={project.frames} still={project.cover} alt='KARW Studio homepage' trigger='.project-karw' />
        <div className='karw-bar'>
          <h3>{project.title}</h3>
          <ProjectCopy project={project} />
        </div>
      </div>
    </article>
  );
}

export default Karw;
