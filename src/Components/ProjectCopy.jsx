/* eslint-disable react/prop-types */
function ProjectCopy({ project, children }) {
  return (
    <div className='project-copy'>
      <p>{project.description}</p>
      <p className='project-tools'>Built with {project.tools}</p>
      {children}
      {project.link && <a className='text-link' href={project.link} target='_blank' rel='noreferrer'>{project.linkText}</a>}
    </div>
  );
}

export default ProjectCopy;
