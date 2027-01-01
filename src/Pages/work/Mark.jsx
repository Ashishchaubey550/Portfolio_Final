import { projects } from '../../data/projects';
import FrameScroll from '../../Components/FrameScroll';
import ProjectCopy from '../../Components/ProjectCopy';

function Mark() {
  const project = projects.mark;
  return (
    <article className='project project-mark project-tall'>
      <div className='project-stick'>
        <h3>{project.title}</h3>
        <FrameScroll id='mark' count={project.frames} still={project.cover} alt='Mark Construction website' trigger='.project-mark' />
        <ProjectCopy project={project} />
      </div>
    </article>
  );
}

export default Mark;
