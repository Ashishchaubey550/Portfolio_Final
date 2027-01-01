import * as THREE from 'three';

const face = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  return { ctx: canvas.getContext('2d'), width, height, texture, key: '' };
};

const fetchImage = (src) => {
  const img = new Image();
  img.src = src;
  img.decode().then(() => { img.ready = true; }).catch(() => {});
  return img;
};

// Draws the projects' screens onto the two faces of the 3D screen, and onto the phone.
export function createReel(projects, small) {
  const faces = small ? [face(960, 600), face(960, 600)] : [face(1440, 900), face(1440, 900)];
  const phone = face(480, 1039);
  const images = projects.map(() => null);
  const mobiles = projects.map(() => null);

  const load = (i) => {
    if (!projects[i] || images[i]) return;
    const { screens, blend, phone: mobile } = projects[i];
    const skip = !blend && small ? 2 : 1;
    images[i] = screens.filter((_, n) => n % skip === 0 || n === screens.length - 1).map(fetchImage);
    mobiles[i] = mobile.map(fetchImage);
  };

  const nearest = (list, n) => {
    for (let d = 0; d < list.length; d += 1) {
      if (list[n - d]?.ready) return n - d;
      if (list[n + d]?.ready) return n + d;
    }
    return -1;
  };

  // Shows project i at progress p (0 to 1) on its face: even projects in front, odd ones behind.
  // Says whether anything changed, so a picture that arrives late still gets drawn
  const show = (i, p) => {
    const list = images[i];
    if (!list) return false;
    const f = faces[i % 2];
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
    if (key === f.key) return false;
    f.key = key;
    f.ctx.globalAlpha = 1;
    f.ctx.drawImage(list[a], 0, 0, f.width, f.height);
    if (b >= 0) {
      f.ctx.globalAlpha = fade;
      f.ctx.drawImage(list[b], 0, 0, f.width, f.height);
    }
    f.texture.needsUpdate = true;
    return true;
  };

  // The phone swipes from one screen to the next
  const showPhone = (i, p) => {
    const list = mobiles[i];
    if (!list?.every((img) => img.ready)) return false;
    const at = Math.min(1, Math.max(0, (p - 0.3) / 0.65)) * (list.length - 1);
    const n = Math.floor(at);
    const t = Math.min(1, Math.max(0, (at - n - 0.3) / 0.4));
    const slide = Math.round(t * t * (3 - 2 * t) * phone.height);
    const key = `${i}/${n}/${slide}`;
    if (key === phone.key) return true;
    phone.key = key;
    phone.ctx.drawImage(list[n], 0, -slide, phone.width, phone.height);
    if (slide) phone.ctx.drawImage(list[n + 1], 0, phone.height - slide, phone.width, phone.height);
    phone.texture.needsUpdate = true;
    return true;
  };

  return {
    textures: faces.map((f) => f.texture),
    phoneTexture: phone.texture,
    load,
    show,
    showPhone,
    dispose: () => [...faces, phone].forEach((f) => f.texture.dispose()),
  };
}
