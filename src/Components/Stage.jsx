/* eslint-disable react/prop-types */
import { useEffect, useRef } from 'react';
import { projects } from '../data/projects';

// The 3D layer behind the page. The words load first; the 3D arrives when it is ready.
// With reduced motion or without WebGL the page shows plain pictures instead (the "flat" class).
function Stage({ onFlat }) {
  const ref = useRef(null);

  useEffect(() => {
    let stop;
    let gone = false;
    const canvas = ref.current;
    import('../scene/scene')
      .then(({ createScene }) => createScene(canvas, projects))
      .then((end) => {
        if (gone) { end(); return; }
        stop = end;
        canvas.classList.add('is-ready');
      })
      .catch(onFlat);
    const lost = () => onFlat();
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      gone = true;
      canvas.removeEventListener('webglcontextlost', lost);
      stop?.();
    };
  }, [onFlat]);

  return <canvas ref={ref} className='stage' aria-hidden='true' />;
}

export default Stage;
