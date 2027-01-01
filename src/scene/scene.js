import * as THREE from 'three';
import { buildDatabase, buildOrder, buildPage, buildPhone, buildServer, loadHardware, studioLight } from './models';
import { createReel } from './reel';
import { live } from './live';
import { beat, clock, follow, measureBeats, within } from './clock';

const { lerp, clamp, damp } = THREE.MathUtils;
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (v, from, to) => smooth(clamp((v - from) / (to - from), 0, 1));
const FULL = Math.PI * 2;

// Everything a section can ask of the object. f0, f1 and f2 slide out the page, the server and the database.
const BASE = { x: 0, y: 0, scale: 1, rx: 0.62, ry: 0, gap: 0.78, others: 1, screen: 0, made: 1, rate: 1, f0: 0, f1: 0, f2: 0 };
const KEYS = Object.keys(BASE);
// Where an order lands on the circuit board: the processor, then the memory
const CPU = { x: -0.52, y: 0.42, z: -0.06 };
const MEMORY = { x: 0.53, y: 0.36, z: 0 };

// One object for the whole page. Each section of the page sets a pose for it, and scrolling moves between poses.
export async function createScene(canvas, projects) {
  const hardware = await loadHardware();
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
  const page = buildPage(hardware, ...reel.textures);
  const server = buildServer(hardware);
  const database = buildDatabase(hardware);
  const phone = buildPhone(hardware, reel.phoneTexture);
  const layers = [page, server, database];
  const rig = new THREE.Group();
  rig.rotation.order = 'YXZ';
  layers.forEach((l) => rig.add(l.layer));
  scene.add(rig, phone.group);

  // Orders drop from the button to the processor, pass through the memory and are written to the disk
  const orders = Array.from({ length: 6 }, () => {
    const mesh = buildOrder();
    rig.add(mesh);
    return { mesh, start: -1, radius: 0, mine: false };
  });
  const glow = new THREE.PointLight('#FF5A36', 0, 1.3, 1.6);
  rig.add(glow);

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

    // Opening. On upright screens the object fills whatever room the words leave
    const unit = vh / h;
    const foot = document.querySelector('.hero-foot');
    const left = Math.max(120, h - foot.offsetTop - foot.offsetHeight);
    play('home', [{
      x: tall ? 0 : vw * 0.225,
      y: tall ? (left / 2 - h / 2) * unit + 0.1 : h < 560 ? 0.42 : 0.05,
      scale: tall ? Math.min(fit(0.7), (left * unit) / 3.3) : Math.min(fit(0.37), h < 560 ? 1 : 1.22),
      ry: -0.62,
      drift: 0.05,
    }]);

    // The three layers, each sliding forward when it is talked about
    const layer = { gap: 1.25, scale: tall ? Math.min(fit(0.6), 0.64) : Math.min(fit(0.32), 1.05), x: tall ? 0 : vw * 0.2 };
    const mid = tall ? 0.95 : 0;
    play('page', [{ ...layer, y: mid - 0.6 * layer.scale, rx: 0.72, ry: -0.45, f0: 1 }]);
    play('server', [{ ...layer, y: mid, rx: 0.5, ry: 0.3, f1: 1 }]);
    play('database', [{ ...layer, y: mid + 0.22 * layer.scale, rx: 0.66, ry: 0.66, f2: 1 }]);

    projects.forEach((p, i) => play(p.id, [{
      x: tall ? 0 : vw * 0.15,
      y: tall ? 1.02 : 0.16,
      scale: tall ? fit(0.9) : Math.min(fit(0.55), 1.55),
      rx: Math.PI / 2,
      ry: i * Math.PI - 0.08,
      others: 0,
      screen: 1,
      drift: 0.16,
    }]));

    // After the last flip the page faces the front again
    const spin = (projects.length - 1) * Math.PI + (projects.length % 2 ? 0 : Math.PI);
    const side = { x: tall ? 0 : vw * 0.22, y: tall ? 1.1 : 0, scale: tall ? fit(0.56) : Math.min(fit(0.38), 1.25) };
    play('about', [{ ...side, gap: 0.7, ry: spin - 0.6 }]);

    // A page alone, a page taking orders, then the parts a business runs on
    play('services', [
      { ...side, others: 0, rx: 0.8, ry: spin - 0.35 },
      { ...side, gap: 0.85, rx: 0.6, ry: spin + 0.3, rate: 3 },
      { ...side, gap: 1, rx: 0.56, ry: spin + 0.75, f1: 0.5, f2: 1, scale: side.scale * 0.88 },
    ]);

    // A blank page, the design, the parts behind it, then the finished thing at work
    play('process', [
      { ...side, others: 0, made: 0, rx: 0.86, ry: spin + 0.3 },
      { ...side, others: 0, rx: 0.8, ry: spin - 0.2 },
      { ...side, gap: 0.95, rx: 0.6, ry: spin - 0.65, scale: side.scale * 0.92 },
      { ...side, gap: 0.62, rx: 0.66, ry: spin + FULL - 0.5, rate: 3.2 },
    ]);

    // Ends in the free space beside the contact details
    const low = h < 560;
    play('contact', [{
      x: vw * (tall ? 0.2 : low ? 0.41 : 0.305),
      y: tall ? (220 - h / 2) * unit : -1.25,
      ry: spin + FULL - 0.32,
      rx: 0.86,
      gap: 0.46,
      scale: fit(tall ? 0.46 : low ? 0.13 : 0.29),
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
    const bodies = pose.others > 0.5 ? layers.map((l) => l.body) : [page.body];
    return ray.intersectObjects(bodies, false).length > 0;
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
    if (grab.on && e.type === 'pointerup' && grab.far < 8 && pose.others > 0.5) live.press();
    grab.on = false;
    root.classList.remove('is-grabbing');
  };

  let settled = performance.now();
  let lastY = -1;
  let time = 0;
  let next = 2.2;
  const wake = () => { settled = performance.now(); };

  const send = (mine) => {
    const order = orders.find((o) => o.start < 0);
    if (!order) return;
    Object.assign(order, { start: time, radius: database.free(), mine });
  };
  live.press = () => { send(true); next = time + 4; wake(); };
  live.cheer = () => { grab.turn -= FULL; for (let i = 0; i < 5; i += 1) setTimeout(() => send(false), i * 170); wake(); };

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
  let named = '';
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

    const showing = pose.screen > 0.98 && pose.others < 0.02;
    const float = 1 - pose.screen;
    rig.position.set(pose.x, pose.y + Math.sin(time * 0.9) * 0.03 * float, 0);
    rig.scale.setScalar(pose.scale);
    rig.rotation.set(pose.rx + mouse.y * 0.24 + grab.tilt, pose.ry + mouse.x * 0.34 + grab.turn, Math.sin(time * 0.6) * 0.02 * float);
    spot.copy(rig.position).project(camera);
    live.spot.x = (spot.x + 1) * 50;
    live.spot.y = (1 - spot.y) * 50;

    // Opening: the layers start as one block and the page builds itself
    const gap = lerp(0.46, pose.gap, ramp(time, 0, 1.5));
    page.layer.position.set(-0.25 * pose.f0, gap * pose.others, 0.55 * pose.f0);
    server.layer.position.set(-0.25 * pose.f1, 0, 0.7 * pose.f1);
    database.layer.position.set(-0.25 * pose.f2, -gap, 0.7 * pose.f2);
    const others = Math.max(0.0001, pose.others);
    [server.layer, database.layer].forEach((l) => { l.scale.setScalar(others); l.visible = pose.others > 0.01; });
    if (named !== live.name) {
      named = live.name;
      page.write(named);
    }
    // The website wipes in over the sketch
    page.show(ramp(time, 0.7, 2) * ramp(pose.made, 0.12, 0.88), clamp(pose.screen * 1.5 - 0.45, 0, 1));

    // Orders on their way
    const open = pose.others > 0.5 && gap > 0.54;
    if (open && time > next) { send(false); next = time + 2.8 / pose.rate; }
    let press = -1;
    let busy = 0;
    let wanted;
    let light = 0;
    orders.forEach((o) => {
      const t = o.start < 0 ? -1 : time - o.start;
      o.mesh.visible = t > 0.15 && open;
      if (t < 0) return;
      if (t < 0.7) press = t / 0.7;
      const fall = clamp((t - 0.15) / 0.55, 0, 1);
      const cross = ramp(t, 0.75, 1.25);
      const drop = clamp((t - 1.3) / 0.55, 0, 1);
      if (t > 0.7 && t < 1.35) busy = 1;
      if (t > 0.6) wanted = o.radius;
      const head = database.headAt(o.radius);
      const [a, b, c] = layers.map((l) => l.layer.position);
      if (t < 0.75) o.mesh.position.set(lerp(page.button.x + a.x, CPU.x + b.x, fall), lerp(a.y - 0.08, CPU.y, fall * fall), lerp(page.button.z + a.z, CPU.z + b.z, fall));
      else if (t < 1.3) o.mesh.position.set(lerp(CPU.x, MEMORY.x, cross) + b.x, lerp(CPU.y, MEMORY.y, cross) + Math.sin(cross * Math.PI) * 0.05, lerp(CPU.z, MEMORY.z, cross) + b.z);
      else o.mesh.position.set(lerp(MEMORY.x + b.x, head.x + c.x, drop), lerp(MEMORY.y - 0.5 * ramp(drop, 0, 0.3), c.y + 0.12, drop * drop), lerp(MEMORY.z + b.z, head.z + c.z, drop));
      const bright = Math.min(ramp(t, 0.15, 0.35), 1 - ramp(t, 1.9, 2.05));
      o.mesh.scale.setScalar(Math.max(0.0001, bright));
      if (bright >= light && open) {
        light = bright;
        glow.position.copy(o.mesh.position);
        glow.position.y += 0.1;
      }
      if (t > 1.86 && !o.saved) {
        o.saved = true;
        database.save(o.radius);
        if (o.mine) window.dispatchEvent(new Event('order-saved'));
      }
      if (t > 2.05) Object.assign(o, { start: -1, saved: false });
    });
    glow.intensity = light * 1.6;
    page.ring.visible = press >= 0 && open;
    if (page.ring.visible) {
      page.ring.scale.set(0.26 + press * 0.12, 0.1 + press * 0.12, 1);
      page.ring.material.opacity = 1 - press;
    }
    if (pose.others > 0.01) {
      server.lights.forEach((l, i) => { l.visible = Math.sin(time * (busy ? 26 : 5) + i * 2.1) > (busy ? -0.2 : 0.1); });
      database.run(time, dt, wanted);
    }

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
    page.screens.forEach((m, face) => {
      m.uniforms.reveal.value = clamp(pose.screen * 1.5 - 0.45, 0, 1);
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
    page.dispose();
    studio.dispose();
    renderer.dispose();
  };
}
