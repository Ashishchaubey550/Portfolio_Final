import * as THREE from 'three';

const face = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 8;
  return { ctx, width, height, texture, key: '' };
};

const fetchImage = (src) => {
  const img = new Image();
  img.src = src;
  img.done = img.decode().then(() => { img.ready = true; }).catch(() => {});
  return img;
};

const SCREEN = (small) => (small ? [960, 600] : [1440, 900]);

// Draws the projects onto their screens and phones, and the visitor's name onto the last screen
export function createReel(projects, small) {
  const size = SCREEN(small);
  const faces = projects.map(() => face(...size));
  const phones = projects.map(() => face(360, 779));
  const covers = projects.map((p) => fetchImage(p.cover));
  const mobiles = projects.map((p) => p.phone.map(fetchImage));
  const images = projects.map(() => null);
  const yours = face(1440, 900);

  // The moving pictures of a project, fetched shortly before they are needed
  const load = (i) => {
    if (!projects[i] || images[i]) return;
    const { screens, blend } = projects[i];
    const skip = !blend && small ? 2 : 1;
    images[i] = screens.filter((_, n) => n % skip === 0 || n === screens.length - 1).map(fetchImage);
  };

  const nearest = (list, n) => {
    for (let d = 0; d < list.length; d += 1) {
      if (list[n - d]?.ready) return list[n - d];
      if (list[n + d]?.ready) return list[n + d];
    }
    return null;
  };

  // Shows project i at progress p, 0 to 1. Starts on its home page; a recording then fades in and plays.
  // Says whether anything changed, so a picture that arrives late still gets drawn.
  const show = (i, p) => {
    const f = faces[i];
    const list = images[i] ?? [];
    let a = covers[i].ready ? covers[i] : null;
    let b = null;
    let fade = 0;
    if (projects[i].blend) {
      const at = p * (projects[i].screens.length - 1);
      const base = Math.floor(at);
      fade = Math.min(1, Math.max(0, (at - base - 0.35) / 0.3));
      if (base > 0 && list[base]?.ready) a = list[base];
      if (fade > 0 && list[base + 1]?.ready) b = list[base + 1];
    } else if (list.length > 1 && p > 0.1) {
      b = nearest(list, Math.round(Math.max(0, (p - 0.2) / 0.8) * (list.length - 1)));
      fade = Math.min(1, (p - 0.1) / 0.1);
      if (b && fade === 1) { a = b; b = null; }
    }
    if (!a) return false;
    const key = `${a.src}/${b ? b.src + fade.toFixed(2) : ''}`;
    if (key === f.key) return false;
    f.key = key;
    f.ctx.globalAlpha = 1;
    f.ctx.drawImage(a, 0, 0, f.width, f.height);
    if (b) {
      f.ctx.globalAlpha = fade;
      f.ctx.drawImage(b, 0, 0, f.width, f.height);
    }
    f.texture.needsUpdate = true;
    return true;
  };

  // The phone swipes from one screen to the next
  const showPhone = (i, p) => {
    const list = mobiles[i];
    const f = phones[i];
    if (!list.every((img) => img.ready)) return false;
    const at = Math.min(1, Math.max(0, (p - 0.3) / 0.65)) * (list.length - 1);
    const n = Math.floor(at);
    const t = Math.min(1, Math.max(0, (at - n - 0.3) / 0.4));
    const slide = Math.round(t * t * (3 - 2 * t) * f.height);
    const key = `${n}/${slide}`;
    if (key === f.key) return false;
    f.key = key;
    f.ctx.drawImage(list[n], 0, -slide, f.width, f.height);
    if (slide) f.ctx.drawImage(list[n + 1], 0, f.height - slide, f.width, f.height);
    f.texture.needsUpdate = true;
    return true;
  };

  // The visitor's own website: their name, and its first letter as the logo
  const write = (name) => {
    const { ctx } = yours;
    const text = name || 'Your business';
    const font = (px, weight = 640) => { ctx.font = `${weight} ${px}px "Archivo Variable", Arial, sans-serif`; ctx.letterSpacing = `${-0.045 * px}px`; };
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1440, 900);
    ctx.fillStyle = '#FF5A36';
    ctx.fillRect(900, 0, 540, 900);
    ctx.fillStyle = '#1313B0';
    ctx.textBaseline = 'alphabetic';
    font(560, 700);
    ctx.textAlign = 'center';
    ctx.fillText([...text][0].toUpperCase(), 1160, 650);
    ctx.textAlign = 'left';
    const words = text.split(/\s+/);
    // One to three lines: whichever lets the name be biggest
    const options = [];
    const split = (rest, lines) => {
      options.push([...lines, rest.join(' ')]);
      if (lines.length < 2) for (let i = 1; i < rest.length; i += 1) split(rest.slice(i), [...lines, rest.slice(0, i).join(' ')]);
    };
    split(words, []);
    font(100);
    const best = options.map((lines) => ({ lines, px: Math.min(150, 74000 / Math.max(...lines.map((l) => ctx.measureText(l).width), 1)) })).sort((a, b) => b.px - a.px)[0];
    font(best.px);
    const top = 470 - ((best.lines.length - 2) * best.px) / 2;
    best.lines.forEach((l, i) => ctx.fillText(l, 76, top + i * best.px * 0.98));
    font(34, 560);
    ctx.letterSpacing = '-0.5px';
    ctx.fillText('Your new website starts here', 80, 800);
    yours.texture.needsUpdate = true;
  };

  return {
    faces: faces.map((f) => f.texture),
    phones: phones.map((f) => f.texture),
    yours: yours.texture,
    ready: Promise.all([...covers, ...mobiles.map((m) => m[0])].map((img) => img.done)),
    load,
    show,
    showPhone,
    write,
    dispose: () => [...faces, ...phones, yours].forEach((f) => f.texture.dispose()),
  };
}
