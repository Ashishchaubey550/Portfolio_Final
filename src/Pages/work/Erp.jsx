import { useState } from 'react';
import { projects } from '../../data/projects';
import ProjectCopy from '../../Components/ProjectCopy';
import ScreenTabs from '../../Components/ScreenTabs';

function Erp() {
  const project = projects.erp;
  const [active, setActive] = useState(0);
  return (
    <article className='project project-erp'>
      <div className='erp-side'>
        <h3>{project.title}</h3>
        <ProjectCopy project={project} />
        <ScreenTabs label='Kripon ERP screens' screens={project.screens} active={active} onPick={setActive} />
        <p className='erp-note' role='status'>{project.screens[active].note}</p>
      </div>
      <div className='erp-screens'>
        {project.screens.map((s, i) => (
          <img key={s.name} src={s.image} alt={i === active ? `Kripon ERP ${s.name.toLowerCase()} screen with sample data` : ''} aria-hidden={i !== active} data-place={Math.sign(i - active)} loading='lazy' width='1600' height='1000' />
        ))}
      </div>
    </article>
  );
}

export default Erp;
