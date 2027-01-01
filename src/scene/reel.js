import * as THREE from 'three';

// Draws the projects' screens onto the two faces of the 3D screen.
export function createReel(projects) {
  const faces = [0, 1].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1440;
    canvas.height = 900;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.NoColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    return { ctx: canvas.getContext('2d'), texture, key: '' };
  });
  const images = projects.map(() => null);

  const load = (i) => {
    if (!projects[i] || images[i]) return;
    const { screens, blend } = projects[i];
    const skip = !blend && window.innerWidth < 700 ? 2 : 1;
    images[i] = screens.filter((_, n) => n % skip === 0 || n === screens.length - 1).map((src) => {
      const img = new Image();
      img.onload = () => { img.ready = true; };
      img.src = src;
      return img;
    });
  };

  const nearest = (list, n) => {
    for (let d = 0; d < list.length; d += 1) {
      if (list[n - d]?.ready) return n - d;
      if (list[n + d]?.ready) return n + d;
    }
    return -1;
  };

  // Shows project i at progress p (0 to 1) on its face: even projects in front, odd ones behind
  const show = (i, p) => {
    const list = images[i];
    if (!list) return false;
    const face = faces[i % 2];
    let at = p * (list.length - 1);
    let fade = 0;
    if (projects[i].blend) {
      const base = Math.floor(at);
      fade = Math.min(1, Math.max(0, (at - base - 0.35) / 0.3));
      at = base;
    }
    const a = nearest(list, Math.round(at));
    if (a < 0) return false;
    const b = fade > 0 && list[a + 1]?.ready ? a + 1 : -1;
    const key = `${i}/${a}/${b}/${b < 0 ? 0 : fade.toFixed(2)}`;
    if (key === face.key) return true;
    face.key = key;
    const { ctx } = face;
    ctx.globalAlpha = 1;
    ctx.drawImage(list[a], 0, 0, 1440, 900);
    if (b >= 0) {
      ctx.globalAlpha = fade;
      ctx.drawImage(list[b], 0, 0, 1440, 900);
    }
    face.texture.needsUpdate = true;
    return true;
  };

  return { textures: faces.map((f) => f.texture), load, show, dispose: () => faces.forEach((f) => f.texture.dispose()) };
}
