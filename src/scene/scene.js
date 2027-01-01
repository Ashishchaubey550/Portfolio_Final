import * as THREE from 'three';
import { buildPhone, buildScreens, studioLight } from './models';
import { buildRibbon } from './ribbon';
import { createReel } from './reel';
import { live } from './live';
import { beat, clock, follow, measureBeats, within } from './clock';

const { lerp, clamp, damp } = THREE.MathUtils;
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (v, from, to) => smooth(clamp((v - from) / (to - from), 0, 1));
const FULL = Math.PI * 2;

// Everything a section can ask of the ribbon. "dark" is for sections on blue, "words" prints the visitor's name on it.
const BASE = { x: 0, y: 0, scale: 1, rx: 0.5, ry: 0, screen: 0, dark: 0, words: 0 };
const KEYS = Object.keys(BASE);

// One object for the whole page. Each section of the page sets a pose for it, and scrolling moves between poses.
export function createScene(canvas, projects) {
  const small = window.innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 2, 40);
  camera.position.z = 10;
  const studio = studioLight(renderer);
  scene.environment = studio.texture;
  scene.environmentIntensity = 1.05;
  const sunlight = new THREE.DirectionalLight('#fff6ee', 1.9);
  sunlight.position.set(-3.5, 7, 5);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sunlight.shadow.radius = 5;
  sunlight.shadow.bias = -0.0004;
  sunlight.shadow.normalBias = 0.012;
  Object.assign(sunlight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  scene.add(sunlight);

  const reel = createReel(projects, small);
  const ribbon = buildRibbon();
  const screens = buildScreens(...reel.textures);
  const phone = buildPhone(reel.phoneTexture);
  const rig = new THREE.Group();
  rig.rotation.order = 'YXZ';
  rig.add(ribbon.mesh, screens.group);
  scene.add(rig, phone.group);
  const pulses = []; // presses, travelling from one end to the other

  let stops = [];
  let size = { w: 1, h: 1, vw: 1, vh: 1, tall: false };
  let quality = 1;

  const setSize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75) * quality);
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
    const fit = (share) => (vw * share) / 3.2;
    measureBeats();
    stops = [];
    // Poses for one beat, spread over its hold. Between two beats the object is on the move.
    const play = (id, poses) => {
      const { a, b } = beat(id);
      const end = b === Infinity ? a : b;
      poses.forEach((pose, i) => {
        const n = poses.length;
        const full = { ...BASE, ...pose };
        stops.push({ at: i === 0 ? a : lerp(a, end, (i + 0.2) / n), pose: full });
        stops.push({ at: i === n - 1 ? end : lerp(a, end, (i + 0.8) / n), pose: { ...full, ry: full.ry + (pose.drift ?? 0.14) } });
      });
    };

    // Opening. On upright screens the ribbon fills whatever room the words leave
    const unit = vh / h;
    const foot = document.querySelector('.hero-foot');
    const left = Math.max(120, h - foot.offsetTop - foot.offsetHeight);
    play('home', [{
      shape: 'eight',
      x: tall ? 0 : vw * 0.23,
      y: tall ? (left / 2 - h / 2) * unit + 0.16 : h < 560 ? 0.42 : 0.1,
      scale: tall ? Math.min(fit(0.66), (left * unit) / 3.2) : Math.min(fit(0.335), h < 560 ? 0.95 : 1.12),
      rx: 0.58,
      ry: -0.2,
      drift: 0.05,
    }]);

    // What a website is made of: a page, something that works, something that keeps
    const part = { scale: tall ? Math.min(fit(0.68), 0.9) : Math.min(fit(0.36), 1.2), x: tall ? 0 : vw * 0.21, y: tall ? 0.95 : 0 };
    play('page', [{ ...part, shape: 'page', rx: 0.24, ry: -0.5 }]);
    play('server', [{ ...part, shape: 'spring', rx: 0.3, ry: -0.5 }]);
    play('database', [{ ...part, shape: 'roll', rx: 0.72, ry: 0.1 }]);

    projects.forEach((p, i) => play(p.id, [{
      shape: 'flat',
      x: tall ? 0 : vw * 0.15,
      y: tall ? 1.02 : 0.16,
      scale: tall ? fit(0.9) : Math.min(fit(0.55), 1.55),
      rx: 0,
      ry: i * Math.PI - 0.08,
      screen: 1,
      dark: 1,
      drift: 0.16,
    }]));

    // After the last flip the front faces the visitor again
    const spin = (projects.length - 1) * Math.PI + (projects.length % 2 ? 0 : Math.PI);
    const side = { x: tall ? 0 : vw * 0.22, y: tall ? 1.1 : 0, scale: tall ? Math.min(fit(0.66), 0.9) : Math.min(fit(0.37), 1.2) };
    play('about', [{ ...side, shape: 'ring', rx: 0.1, ry: spin - 0.35, scale: tall ? Math.min(side.scale, 0.76) : side.scale * 1.05 }]);

    play('services', [
      { ...side, shape: 'page', rx: 0.24, ry: spin - 0.45 },
      { ...side, shape: 'eight', rx: 0.62, ry: spin + 0.25, scale: side.scale * 0.95 },
      { ...side, shape: 'knot', rx: 0.1, ry: spin + 0.25, scale: side.scale * 0.95 },
    ]);

    // A conversation, a page, the work, then off it goes
    play('process', [
      { ...side, shape: 'wave', rx: 0.5, ry: spin - 0.25, scale: side.scale * 0.95 },
      { ...side, shape: 'page', rx: 0.24, ry: spin - 0.5 },
      { ...side, shape: 'spring', rx: 0.3, ry: spin - 0.5 },
      { ...side, shape: 'rise', rx: 0.3, ry: spin + 0.3 },
    ]);

    // Ends beside the contact details, carrying the visitor's name
    const low = h < 560;
    play('contact', [{
      shape: 'tape',
      x: vw * (tall ? 0.1 : low ? 0.33 : 0.27),
      y: tall ? (225 - h / 2) * unit : low ? -1.0 : -1.3,
      ry: spin - 0.22,
      rx: 0.2,
      scale: fit(tall ? 0.56 : low ? 0.2 : 0.33),
      dark: 1,
      words: 1,
      drift: 0,
    }]);
  };

  const pose = {};
  const aim = (y) => {
    let i = stops.findIndex((s) => s.at > y);
    if (i < 0) i = stops.length;
    const a = stops[Math.max(0, i - 1)];
    const b = stops[Math.min(stops.length - 1, i)];
    const t = a === b ? 0 : smooth(clamp((y - a.at) / Math.max(1, b.at - a.at), 0, 1));
    KEYS.forEach((k) => { pose[k] = lerp(a.pose[k], b.pose[k], t); });
    pose.from = a.pose.shape;
    pose.to = b.pose.shape;
    // The screens only light up once the ribbon lies flat, and go dark before it lifts
    const leaving = pose.from === 'flat' && pose.to !== 'flat';
    const landing = pose.to === 'flat' && pose.from !== 'flat';
    pose.mix = leaving ? ramp(t, 0.22, 1) : landing ? ramp(t, 0, 0.78) : t;
  };

  // Grabbing, turning and pressing
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const grab = { on: false, x: 0, y: 0, far: 0, turn: 0, tilt: 0, speed: 0 };
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  const touches = (e) => {
    if (e.target.closest?.('a, button, input, select, nav')) return false;
    point.set((e.clientX / size.w) * 2 - 1, 1 - (e.clientY / size.h) * 2);
    ray.setFromCamera(point, camera);
    return ray.intersectObject(ribbon.mesh, false).length > 0;
  };
  const root = document.documentElement;
  const onDown = (e) => {
    if (e.button || !touches(e)) return;
    Object.assign(grab, { on: true, x: e.clientX, y: e.clientY, far: 0, speed: 0 });
    root.classList.add('is-grabbing');
  };
  const onMove = (e) => {
    if (grab.on) {
      const dx = e.clientX - grab.x;
      const dy = e.clientY - grab.y;
      grab.far += Math.abs(dx) + Math.abs(dy);
      const reach = pose.screen > 0.5 ? 0.55 : Infinity;
      grab.turn = clamp(grab.turn + dx * 0.009, -reach, reach);
      grab.tilt = clamp(grab.tilt + dy * 0.005, -0.5, 0.6);
      grab.speed = dx * 0.35;
      grab.x = e.clientX;
      grab.y = e.clientY;
    }
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX / size.w - 0.5;
    mouse.ty = e.clientY / size.h - 0.5;
    if (!grab.on) root.classList.toggle('can-grab', touches(e));
  };
  const onUp = (e) => {
    if (grab.on && e.type === 'pointerup' && grab.far < 8 && pose.screen < 0.5) live.press();
    grab.on = false;
    root.classList.remove('is-grabbing');
  };

  let settled = performance.now();
  let lastY = -1;
  let time = 0;
  const wake = () => { settled = performance.now(); };

  live.press = () => { if (pulses.length < 6) pulses.push(-0.1); wake(); };
  live.cheer = () => { grab.turn -= FULL; for (let i = 0; i < 4; i += 1) setTimeout(live.press, i * 170); wake(); };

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
    time += Math.min(0.25, ms / 1000);
    const { y } = clock;
    aim(y);
    let moving = grab.on || y !== lastY ? 1 : 0;
    lastY = y;
    mouse.x = damp(mouse.x, mouse.tx, 4, dt);
    mouse.y = damp(mouse.y, mouse.ty, 4, dt);
    if (!grab.on) {
      // Keeps spinning for a moment, then settles the short way round
      grab.turn += grab.speed * dt * 1.6;
      grab.speed = damp(grab.speed, 0, 2.2, dt);
      const home = Math.abs(grab.turn) > FULL - 0.01 ? grab.turn : Math.round(grab.turn / FULL) * FULL;
      if (home === grab.turn) grab.turn = damp(grab.turn, 0, 2.6, dt);
      else if (Math.abs(grab.speed) < 0.6) grab.turn = damp(grab.turn, home, 1.8, dt);
      if (Math.abs(grab.turn - Math.round(grab.turn / FULL) * FULL) < 0.002) grab.turn = 0;
      grab.tilt = damp(grab.tilt, 0, 2, dt);
    }
    moving = Math.max(moving, Math.abs(mouse.x - mouse.tx), Math.abs(mouse.y - mouse.ty), Math.abs(grab.turn), Math.abs(grab.tilt));

    const showing = pose.screen > 0.98;
    const float = 1 - pose.screen;
    rig.position.set(pose.x, pose.y + Math.sin(time * 0.9) * 0.03 * float, 0);
    rig.scale.setScalar(pose.scale);
    rig.rotation.set(pose.rx + mouse.y * 0.24 + grab.tilt, pose.ry + mouse.x * 0.34 + grab.turn, Math.sin(time * 0.6) * 0.02 * float);
    spot.copy(rig.position).project(camera);
    live.spot.x = (spot.x + 1) * 50;
    live.spot.y = (1 - spot.y) * 50;

    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      pulses[i] += dt * 0.85;
      if (pulses[i] > 1.1) pulses.splice(i, 1);
    }
    // The opening draws the ribbon from one end to the other
    ribbon.pose(pose.from, pose.to, pose.mix, { time, grow: 0.02 + 0.98 * ramp(time, 0.1, 1.9), calm: 1 - ramp(pose.screen, 0, 0.6), pulses });
    ribbon.tint(ramp(pose.dark, 0.35, 0.75));
    if (named !== live.name && pose.words > 0) {
      named = live.name;
      ribbon.write(named || 'Your business');
    }
    ribbon.words.amount.value = ramp(pose.words, 0.6, 1);
    ribbon.words.flow.value = time * 0.22;

    // Screens: the two projects nearest to the current turn
    const turn = pose.ry / Math.PI;
    const near = clamp(Math.round(turn), 0, projects.length - 1);
    // The screens play inside the hold: they start once the project has arrived and finish before it leaves
    const progress = (i) => clamp((within(projects[i].id) - 0.06) / 0.84, 0, 1);
    if (y > beat(projects[0].id).in - size.h * 4) { reel.load(near); reel.load(near + 1); }
    if (pose.screen > 0.01) {
      [near - 1, near, near + 1].forEach((i) => {
        // Skip the neighbour that would share a face with a closer project
        if (!projects[i] || (i !== near && Math.sign(turn - near || 1) !== i - near)) return;
        if (reel.show(i, progress(i))) settled = now;
      });
    }
    const facing = ramp(1.25 - Math.abs(turn - near) * 3.4, 0, 1);
    const lit = ramp(pose.screen, 0.82, 1);
    screens.group.visible = lit > 0.001;
    screens.materials.forEach((m, face) => {
      m.uniforms.reveal.value = lit;
      m.uniforms.colour.value = face === near % 2 ? facing : 0;
    });

    // The phone swings in beside the big screen once each project has settled
    const out = pose.screen > 0.9 && reel.showPhone(near, progress(near)) ? ramp(within(projects[near].id), 0.02, 0.2) * facing : 0;
    if (phone.group.visible !== out > 0.002) settled = now;
    phone.group.visible = out > 0.002;
    if (phone.group.visible) {
      const { tall, vw } = size;
      // Beside the screen, but never past the edge of the window
      const edge = (vw / 2) * (1 - 0.055 * pose.scale) * (tall ? 0.97 : 0.95) - pose.scale * 0.37;
      phone.group.position.set(Math.min(edge, pose.x + pose.scale * (tall ? 1.12 : 1.4)), pose.y - pose.scale * (tall ? 0.72 : 0.54) - (1 - out) * 0.9, 0.55 * pose.scale);
      phone.group.rotation.set((1 - out) * 0.5 + mouse.y * 0.3 + grab.tilt, -0.24 - (1 - out) * 2.2 + mouse.x * 0.5 + grab.turn, 0);
      phone.group.scale.setScalar(pose.scale * (tall ? 1.05 : 1.12) * Math.max(0.0001, out));
    }

    // At rest on a project nothing moves, so nothing needs drawing
    if (!showing || moving > 0.0004) settled = now;
    if (now - settled > 900) return;
    renderer.render(scene, camera);
    if (time > 3) watchPace(ms);
  };

  const resized = new ResizeObserver(() => { measure(); wake(); });
  measure();
  resized.observe(document.body);
  resized.observe(canvas);
  const listeners = [['pointermove', onMove], ['pointerdown', onDown], ['pointerup', onUp], ['pointercancel', onUp]];
  listeners.forEach(([type, run]) => window.addEventListener(type, run, { passive: true }));
  const leave = follow(draw);

  return () => {
    leave();
    resized.disconnect();
    listeners.forEach(([type, run]) => window.removeEventListener(type, run));
    root.classList.remove('can-grab', 'is-grabbing');
    live.press = () => {};
    live.cheer = () => {};
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    reel.dispose();
    ribbon.dispose();
    studio.dispose();
    renderer.dispose();
  };
}
