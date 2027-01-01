import * as THREE from 'three';
import { createMaker, studioLight } from './models';
import { createReel } from './reel';
import { live } from './live';
import { beat, clock, follow, measureBeats, within } from './clock';

const { lerp, clamp, damp } = THREE.MathUtils;
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (v, from, to) => smooth(clamp((v - from) / (to - from), 0, 1));
const FULL = Math.PI * 2;

// Where the whole arrangement is and how it is turned
const BASE = { x: 0, y: 0, scale: 1, rx: 0, ry: 0, rz: 0, float: 1, sketch: 0 };
const KEYS = Object.keys(BASE);
const QUEUE = 3; // how many projects can be seen waiting behind the one in front

// The real projects as thin screens and phones. Every section arranges them differently,
// and scrolling moves each one from its place in one arrangement to its place in the next.
export function createScene(canvas, projects) {
  const small = window.innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 40);
  camera.position.z = 10;
  const studio = studioLight(renderer);
  scene.environment = studio.texture;
  const rig = new THREE.Group();
  rig.rotation.order = 'YXZ';
  scene.add(rig);

  const reel = createReel(projects, small);
  const maker = createMaker();
  const count = projects.length;
  // Screens first, then their phones, then the visitor's own screen
  const items = [
    ...projects.map((p, i) => ({ ...maker.screen(reel.faces[i]), project: i })),
    ...projects.map((p, i) => ({ ...maker.phone(reel.phones[i]), project: i, phone: true })),
    { ...maker.screen(reel.yours), project: -1 },
  ].map((item) => Object.assign(item, { lift: 0 }));
  items.forEach((item) => rig.add(item.group));
  const YOURS = count * 2;
  const index = Object.fromEntries(projects.map((p, i) => [p.id, i]));
  const S = (id) => index[id];
  const P = (id) => index[id] + count;
  const sketch = new THREE.TextureLoader().load('/sketch.webp');
  sketch.colorSpace = THREE.NoColorSpace;
  sketch.anisotropy = 8;
  items[S('mark')].looks.over.value = sketch;

  let stops = [];
  let size = { w: 1, h: 1, vw: 1, vh: 1, tall: false };
  let quality = 1;

  const setSize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2) * quality);
    renderer.setSize(size.w, size.h, false);
  };

  const measure = () => {
    const w = window.innerWidth;
    const h = canvas.clientHeight;
    const vh = 2 * 10 * Math.tan(Math.PI / 12);
    size = { w, h, vh, vw: (vh * w) / h, tall: w / h < 0.95 };
    setSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const { vw, tall } = size;
    const unit = vh / h;
    const low = h < 560;
    measureBeats();
    stops = [];
    // Arrangements for one beat, spread over its hold. Between two beats everything is on the move.
    // slots: which item goes where, as { x, y, z, ry, scale, dim }
    const play = (id, poses) => {
      const { a, b } = beat(id);
      const end = b === Infinity ? a : b;
      poses.forEach((pose, i) => {
        const n = poses.length;
        const full = { ...BASE, ...pose };
        stops.push({ at: i === 0 ? a : lerp(a, end, (i + 0.2) / n), pose: full });
        stops.push({ at: i === n - 1 ? end : lerp(a, end, (i + 0.8) / n), pose: { ...full, ry: full.ry + (pose.drift ?? 0.1) } });
      });
    };
    const fit = (share) => (vw * share) / 1.66; // the scale at which a screen fills this share of the window

    // Opening: a leaning wall of everything
    const foot = document.querySelector('.hero-foot');
    const left = Math.max(120, h - foot.offsetTop - foot.offsetHeight);
    play('home', [{
      x: tall ? vw * 0.04 : vw * 0.27,
      y: tall ? (left / 2 - h / 2) * unit - 0.2 : low ? -0.05 : 0.08,
      scale: tall ? Math.min(fit(0.5), (left * unit) / 2.55) : Math.min(fit(0.245), low ? 1.12 : 1.27),
      rx: -0.62,
      ry: -0.34,
      rz: 0.3,
      drift: 0.05,
      slots: {
        [S('roop')]: { x: -0.86, y: 0.98, z: 0 },
        [S('erp')]: { x: -0.86, y: -0.16, z: 0.22 },
        [S('karw')]: { x: 0.9, y: 1.34, z: 0.1 },
        [S('mark')]: { x: 0.9, y: 0.2, z: 0.3 },
        [S('kripon')]: { x: 0.9, y: -0.94, z: 0.04 },
        [P('roop')]: { x: -1.46, y: -1.16, z: 0.12 },
        [P('karw')]: { x: -1.04, y: -1.16, z: 0.12 },
        [P('mark')]: { x: -0.62, y: -1.16, z: 0.12 },
        [P('erp')]: { x: -0.2, y: -1.16, z: 0.12 },
      },
    }]);

    // Work: the project in front, its phone beside it, the next ones waiting behind
    projects.forEach((p, i) => {
      const scale = tall ? fit(0.86) : Math.min(fit(0.54), 2.85);
      const x = tall ? 0 : vw * 0.155;
      const slots = {};
      for (let k = 0; k <= QUEUE && i + k < count; k += 1) slots[i + k] = { x: 0.05 * k, y: 0.17 * k, z: -0.62 * k, dim: k ? 0.34 + 0.16 * k : 0 };
      // The phone stays inside the window
      const edge = ((vw / 2) * (tall ? 0.97 : 0.955) * (1 - 0.034 * scale) - x) / scale - 0.2;
      slots[i + count] = { x: Math.min(tall ? 0.66 : 0.78, edge), y: tall ? (h < 620 ? -0.3 : -0.42) : -0.3, z: 0.34, ry: -0.12 };
      play(p.id, [{ x, y: tall ? (h < 620 ? 1.06 : 0.95) : 0.02, scale, rx: 0.03, ry: -0.13, float: 0, drift: 0.2, slots }]);
    });

    const side = { x: tall ? 0 : vw * 0.225, y: tall ? 1.05 : 0, scale: tall ? Math.min(fit(0.74), 2.1) : Math.min(fit(0.41), 2.35) };
    play('about', [{ ...side, rx: -0.12, ry: -0.42, rz: 0.03, slots: { [S('kripon')]: { x: -0.06, y: 0.06, z: 0 }, [P('kripon')]: { x: 0.74, y: -0.3, z: 0.4 } } }]);

    // Each service next to the real site that proves it
    play('services', [
      { ...side, rx: -0.1, ry: -0.32, scale: side.scale * 0.86, slots: { [S('mark')]: { x: 0.2, y: 0.42, z: -0.35 }, [S('karw')]: { x: -0.14, y: -0.36, z: 0.3 } } },
      { ...side, rx: -0.1, ry: 0.3, slots: { [S('roop')]: { x: 0, y: 0.06, z: 0 }, [P('roop')]: { x: -0.66, y: -0.22, z: 0.42 } } },
      { ...side, rx: -0.1, ry: -0.32, slots: { [S('erp')]: { x: -0.06, y: 0.06, z: 0 }, [P('erp')]: { x: 0.66, y: -0.22, z: 0.42 } } },
    ]);

    // A sketch, the design, the build, then the finished site on every screen
    const one = { [S('mark')]: { x: 0, y: 0, z: 0 } };
    play('process', [
      { ...side, rx: -0.34, ry: -0.3, rz: 0.1, sketch: 1, slots: one },
      { ...side, rx: -0.12, ry: -0.36, slots: one },
      { ...side, rx: -0.12, ry: 0.22, slots: one },
      { ...side, rx: -0.1, ry: -0.3, slots: { [S('mark')]: { x: -0.06, y: 0.06, z: 0 }, [P('mark')]: { x: 0.74, y: -0.3, z: 0.4 } } },
    ]);

    // The next one is the visitor's
    play('contact', [{
      x: vw * (tall ? 0.17 : low ? 0.38 : 0.3),
      y: tall ? (232 - h / 2) * unit : low ? -1.15 : -1.22,
      scale: fit(tall ? 0.5 : low ? 0.17 : 0.285),
      rx: -0.14,
      ry: -0.34,
      rz: 0.03,
      drift: 0,
      slots: { [YOURS]: { x: 0, y: 0, z: 0 } },
    }]);
  };

  const pose = {};
  let from;
  let to;
  let mix = 0;
  const aim = (y) => {
    let i = stops.findIndex((s) => s.at > y);
    if (i < 0) i = stops.length;
    from = stops[Math.max(0, i - 1)].pose;
    to = stops[Math.min(stops.length - 1, i)].pose;
    const a = stops[Math.max(0, i - 1)].at;
    const b = stops[Math.min(stops.length - 1, i)].at;
    mix = a === b ? 0 : clamp((y - a) / Math.max(1, b - a), 0, 1);
    const t = smooth(mix);
    KEYS.forEach((k) => { pose[k] = lerp(from[k], to[k], t); });
  };

  // A place for an item that an arrangement leaves out. Phones slip behind their screen.
  // Screens arrive from below and leave upwards, the way the page scrolls.
  const none = { x: 0, y: 0, z: 0, ry: 0, scale: 1, dim: 0 };
  const placeIn = (slots, item, n, leaving) => {
    if (slots[n]) return slots[n];
    const partner = item.phone && slots[n - count];
    if (partner) return { x: partner.x, y: partner.y, z: partner.z - 0.08, scale: 0.9, dim: partner.dim };
    const other = (leaving ? from : to).slots[n] ?? none;
    // Just far enough to be out of sight, so one is arriving while the other leaves
    const away = leaving ? (size.vh / 2 - pose.y) / pose.scale + 0.85 : -(size.vh / 2 + pose.y) / pose.scale - 0.85;
    return { ...other, y: other.y + away, z: other.z + 0.3 };
  };

  // Grabbing, turning and choosing
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const grab = { on: false, x: 0, y: 0, far: 0, turn: 0, tilt: 0, speed: 0 };
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  let over = null;
  const touched = (e) => {
    if (e.target.closest?.('a, button, input, select, nav')) return null;
    point.set((e.clientX / size.w) * 2 - 1, 1 - (e.clientY / size.h) * 2);
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObjects(items.filter((i) => i.group.visible).map((i) => i.body), false)[0];
    return hit ? items.find((i) => i.body === hit.object) : null;
  };
  // Pressing a screen goes to its project, unless that project is already in front
  const leadsTo = (item) => {
    const b = item && item.project >= 0 && beat(projects[item.project].id);
    return b && (clock.y < b.in || clock.y > b.out) ? b : null;
  };
  const root = document.documentElement;
  const choose = (item) => {
    over = item;
    root.classList.toggle('can-press', Boolean(leadsTo(item)));
    root.classList.toggle('can-grab', Boolean(item) && !leadsTo(item));
  };
  const onDown = (e) => {
    const item = e.button ? null : touched(e);
    if (!item) return;
    Object.assign(grab, { on: true, x: e.clientX, y: e.clientY, far: 0, speed: 0, item });
  };
  const onMove = (e) => {
    if (grab.on) {
      const dx = e.clientX - grab.x;
      const dy = e.clientY - grab.y;
      grab.far += Math.abs(dx) + Math.abs(dy);
      if (grab.far > 8) root.classList.add('is-grabbing');
      grab.turn = clamp(grab.turn + dx * 0.006, -0.7, 0.7);
      grab.tilt = clamp(grab.tilt + dy * 0.004, -0.4, 0.4);
      grab.x = e.clientX;
      grab.y = e.clientY;
    }
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX / size.w - 0.5;
    mouse.ty = e.clientY / size.h - 0.5;
    if (!grab.on) choose(touched(e));
  };
  const onUp = (e) => {
    const target = grab.on && e.type === 'pointerup' && grab.far < 8 && leadsTo(grab.item);
    if (target) window.scrollTo({ top: target.a + 1, behavior: 'smooth' });
    grab.on = false;
    root.classList.remove('is-grabbing');
  };

  let settled = performance.now();
  let lastY = -1;
  let time = 0; // stands still until the pictures are in
  let started = false;
  const begin = () => { started = true; };
  reel.ready.then(begin);
  const late = setTimeout(begin, 2500);
  const wake = () => { settled = performance.now(); };
  let cheer = 0;
  live.cheer = () => { cheer = FULL; wake(); };

  // Lowers the detail when the device cannot keep up
  const pace = { sum: 0, count: 0 };
  const watchPace = (ms) => {
    if (ms > 200) return;
    pace.sum += ms;
    pace.count += 1;
    if (pace.count < 45) return;
    const mean = pace.sum / pace.count;
    pace.sum = 0;
    pace.count = 0;
    if (mean > 24 && quality > 0.5) {
      quality = Math.max(0.5, quality * 0.8);
      setSize(); // this clears the canvas, so it has to be drawn again
      renderer.render(scene, camera);
    }
  };

  const spot = new THREE.Vector3();
  let named = null;
  const draw = (now, ms) => {
    const dt = Math.min(0.05, ms / 1000);
    if (started) time += Math.min(0.2, ms / 1000);
    const { y } = clock;
    aim(y);
    let moving = grab.on || y !== lastY ? 1 : 0;
    if (y !== lastY && over) choose(null);
    lastY = y;
    mouse.x = damp(mouse.x, mouse.tx, 4, dt);
    mouse.y = damp(mouse.y, mouse.ty, 4, dt);
    if (!grab.on) {
      grab.turn = damp(grab.turn, 0, 3, dt);
      grab.tilt = damp(grab.tilt, 0, 3, dt);
    }
    cheer = damp(cheer, 0, 2.4, dt);
    moving = Math.max(moving, Math.abs(mouse.x - mouse.tx), Math.abs(mouse.y - mouse.ty), Math.abs(grab.turn), Math.abs(grab.tilt), cheer);

    rig.position.set(pose.x, pose.y, 0);
    rig.scale.setScalar(pose.scale);
    rig.rotation.set(pose.rx + mouse.y * 0.14 + grab.tilt, pose.ry + mouse.x * 0.2 + grab.turn - cheer, pose.rz);
    spot.copy(rig.position).project(camera);
    live.spot.x = (spot.x + 1) * 50;
    live.spot.y = (1 - spot.y) * 50;

    items.forEach((item, n) => {
      const a = from.slots[n];
      const b = to.slots[n];
      const partner = item.phone && (from.slots[n - count] || to.slots[n - count]);
      item.group.visible = Boolean(a || b) && !(partner && !a && !b);
      if (!item.group.visible) return;
      // One after the other, not all at once
      const order = (item.project < 0 ? 0 : item.project) * 0.05 + (item.phone ? 0.12 : 0);
      const t = smooth(clamp(mix * 1.32 - order, 0, 1));
      const p = placeIn(from.slots, item, n, false);
      const q = placeIn(to.slots, item, n, true);
      const rise = 1 - ramp(time, 0.1 + order * 2.4, 1.3 + order * 2.4);
      const wanted = over === item && pose.float > 0.5 && leadsTo(item) ? 0.2 : 0;
      if (Math.abs(item.lift - wanted) > 0.001) moving = 1;
      item.lift = damp(item.lift, wanted, 9, dt);
      const bob = pose.float * 0.022 * Math.sin(time * 0.9 + n * 1.7);
      item.group.position.set(
        lerp(p.x, q.x, t),
        lerp(p.y, q.y, t) - rise * ((size.vh * 1.1) / pose.scale),
        lerp(p.z, q.z, t) + item.lift + bob + Math.sin(t * Math.PI) * 0.25 * (a && b && p !== q ? 1 : 0) + rise * 0.6,
      );
      item.group.rotation.set(0, lerp(p.ry ?? 0, q.ry ?? 0, t), 0);
      item.group.scale.setScalar(lerp(p.scale ?? 1, q.scale ?? 1, t));
      const dim = lerp(p.dim ?? 0, q.dim ?? 0, t);
      item.looks.dim.value = dim;
      item.shadow.opacity = 0.34 * (1 - dim);
    });
    items[S('mark')].looks.wipe.value = 1 - pose.sketch;

    if (named !== live.name && to.slots[YOURS]) {
      named = live.name;
      reel.write(named);
      settled = now;
    }

    // Each project plays during its own hold. Mark Construction plays once more as "I build it".
    const near = clamp(projects.findIndex((p) => y < beat(p.id).out), 0, count - 1);
    if (y > 2) { reel.load(near); reel.load(near + 1); }
    const after = y > beat('about').in;
    projects.forEach((p, i) => {
      if (!items[i].group.visible) return;
      let at = after ? 0 : clamp((within(p.id) - 0.06) / 0.84, 0, 1);
      if (p.id === 'mark' && y > beat('process').in) at = clamp((within('process') * 4 - 2.1) / 0.8, 0, 1);
      if (reel.show(i, at)) settled = now;
      if (items[i + count].group.visible && reel.showPhone(i, after ? 0 : clamp((within(p.id) - 0.06) / 0.84, 0, 1))) settled = now;
    });

    // At rest on a project nothing moves, so nothing needs drawing
    if (pose.float > 0.001 || moving > 0.0004) settled = now;
    if (now - settled > 900) return;
    renderer.render(scene, camera);
    if (time > 3) watchPace(ms);
  };

  const resized = new ResizeObserver(() => { measure(); wake(); });
  measure();
  document.fonts.load('640 100px "Archivo Variable"').then(() => { named = null; });
  resized.observe(document.body);
  resized.observe(canvas);
  const listeners = [['pointermove', onMove], ['pointerdown', onDown], ['pointerup', onUp], ['pointercancel', onUp]];
  listeners.forEach(([type, run]) => window.addEventListener(type, run, { passive: true }));
  const leave = follow(draw);

  return () => {
    leave();
    clearTimeout(late);
    resized.disconnect();
    listeners.forEach(([type, run]) => window.removeEventListener(type, run));
    root.classList.remove('can-grab', 'can-press', 'is-grabbing');
    live.cheer = () => {};
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    sketch.dispose();
    reel.dispose();
    maker.dispose();
    studio.dispose();
    renderer.dispose();
  };
}
