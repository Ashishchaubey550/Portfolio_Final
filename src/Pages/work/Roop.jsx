import { useState } from 'react';
import { projects } from '../../data/projects';
import LiquidScreens from '../../Components/LiquidScreens';
import ProjectCopy from '../../Components/ProjectCopy';
import ScreenTabs from '../../Components/ScreenTabs';

function Roop() {
  const project = projects.roop;
  const [active, setActive] = useState(0);
  return (
    <article className='project project-roop'>
      <h3>{project.title}</h3>
      <LiquidScreens screens={project.screens} active={active} title={project.title} />
      <div className='roop-side'>
        <ScreenTabs label='ROOP screens' screens={project.screens} active={active} onPick={setActive} />
        <ProjectCopy project={project} />
      </div>
    </article>
  );
}

export default Roop;
