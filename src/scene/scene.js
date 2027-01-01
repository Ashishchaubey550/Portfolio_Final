import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildDatabase, buildPage, buildPhone, buildServer, COLOURS, H } from './models';
import { createReel } from './reel';
import { live } from './live';

const { lerp, clamp, damp } = THREE.MathUtils;
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (v, from, to) => smooth(clamp((v - from) / (to - from), 0, 1));
const FULL = Math.PI * 2;

// Everything a section can ask of the object. f0, f1 and f2 slide out the page, the server and the database.
const BASE = { x: 0, y: 0, scale: 1, rx: 0.62, ry: 0, gap: 0.62, others: 1, screen: 0, made: 1, f0: 0, f1: 0, f2: 0 };
const KEYS = Object.keys(BASE);
const BUTTON = { x: -1.115, z: 0.62 };

// One object for the whole page. Each section of the page sets a pose for it, and scrolling moves between poses.
export function createScene(canvas, projects) {
  const small = window.innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.z = 10;
  const studio = new THREE.PMREMGenerator(renderer);
  const room = studio.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.62;
  const sunlight = new THREE.DirectionalLight('#ffffff', 2.1);
  sunlight.position.set(-3.5, 7, 5);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sunlight.shadow.radius = 5;
  sunlight.shadow.bias = -0.0006;
  sunlight.shadow.normalBias = 0.02;
  Object.assign(sunlight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  scene.add(sunlight);

  const reel = createReel(projects, small);
  const page = buildPage(...reel.textures);
  const server = buildServer();
  const database = buildDatabase();
  const phone = buildPhone(reel.phoneTexture);
  const layers = [page, server, database];
  const rig = new THREE.Group();
  rig.rotation.order = 'YXZ';
  layers.forEach((l) => rig.add(l.layer));
  scene.add(rig, phone.group);

  // Orders drop from the button, through the server, into a free place in the database
  const ball = new THREE.SphereGeometry(0.1, 32, 20);
  const coral = new THREE.MeshStandardMaterial({ color: COLOURS.coral, roughness: 0.3 });
  const orders = Array.from({ length: 7 }, () => {
    const mesh = new THREE.Mesh(ball, coral);
    mesh.visible = false;
    rig.add(mesh);
    return { mesh, start: -1, peg: 0, mine: false };
  });

  let stops = [];
  let segments = [];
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
    const at = (el) => el.getBoundingClientRect().top + window.scrollY;
    const get = (id) => document.getElementById(id);
    const stop = (y, pose) => stops.push({ at: y, pose: { ...BASE, ...pose } });
    stops = [];

    // Opening. On upright screens the object fills whatever room the words leave
    const unit = vh / h;
    const foot = document.querySelector('.hero-foot');
    const left = Math.max(120, h - at(foot) - foot.offsetHeight);
    stop(0, {
      x: tall ? 0 : vw * 0.215,
      y: tall ? (left / 2 - h / 2) * unit : 0.05,
      scale: tall ? Math.min(fit(0.7), (left * unit) / 2.3) : Math.min(fit(0.4), 1.25),
      ry: -0.62,
    });

    // The three layers, each sliding forward when it is talked about
    ['page', 'server', 'database'].forEach((id, i) => {
      const el = get(id);
      const scale = tall ? fit(0.6) : Math.min(fit(0.32), 1.05);
      const pose = { gap: 1.25, scale, x: tall ? 0 : vw * 0.2, y: (tall ? 0.95 : 0) + [-0.6, 0, 0.22][i] * scale, rx: [0.72, 0.5, 0.66][i], ry: [-0.45, 0.3, 0.66][i], [`f${i}`]: 1 };
      stop(at(el), pose);
      stop(at(el) + el.offsetHeight - h, { ...pose, ry: pose.ry + 0.16 });
    });

    segments = projects.map((p, i) => {
      const el = get(p.id);
      const start = at(el);
      const end = start + el.offsetHeight - h;
      const up = { x: tall ? 0 : vw * 0.15, y: tall ? 1.02 : 0.16, scale: tall ? fit(0.9) : Math.min(fit(0.55), 1.55), rx: Math.PI / 2, ry: i * Math.PI, others: 0, screen: 1 };
      // Slightly turned on the way in and out, so the screen is never completely still
      stop(start, { ...up, ry: up.ry - 0.1 });
      stop(end, { ...up, ry: up.ry + 0.1 });
      return { start, end };
    });

    const spin = (projects.length - 1) * Math.PI + (projects.length % 2 ? 0 : Math.PI);
    const about = get('about');
    const rest = { x: tall ? 0 : vw * 0.25, y: tall ? 1.35 : 0.1, scale: tall ? fit(0.42) : fit(0.3), gap: 0.4, ry: spin - 0.7 };
    stop(at(about), rest);
    stop(Math.max(at(about) + 1, at(about) + about.offsetHeight - h), { ...rest, ry: spin + 0.5 });

    // How a project goes: a blank page, the design, the parts behind it, then the finished thing
    const steps = get('process');
    const length = steps.offsetHeight - h;
    const build = { x: tall ? 0 : vw * 0.22, y: tall ? 1.15 : 0, scale: tall ? fit(0.56) : fit(0.4), rx: 0.72 };
    [
      { ry: spin + 0.55, others: 0, made: 0 },
      { ry: spin + 0.2, others: 0, made: 1 },
      { ry: spin - 0.55, gap: 0.8 },
      { ry: spin + FULL - 0.6, gap: 0.19 },
    ].forEach((pose, i) => {
      stop(at(steps) + length * ((i + 0.15) / 4), { ...build, ...pose });
      stop(at(steps) + length * ((i + 0.8) / 4), { ...build, ...pose, ry: pose.ry + 0.12 });
    });

    // Ends in the free space beside the contact details
    const contact = get('contact');
    const low = h < 560;
    stop(tall ? at(contact) + contact.offsetHeight - h : at(contact), {
      x: vw * (tall ? 0.2 : low ? 0.41 : 0.315),
      y: tall ? (220 - h / 2) * unit : -1.25,
      ry: spin + FULL - 0.32,
      rx: 0.86,
      gap: 0.19,
      scale: fit(tall ? 0.46 : low ? 0.13 : 0.29),
    });
  };

  const target = {};
  const pose = {};
  const aim = (y) => {
    let i = stops.findIndex((s) => s.at > y);
    if (i < 0) i = stops.length;
    const a = stops[Math.max(0, i - 1)];
    const b = stops[Math.min(stops.length - 1, i)];
    const t = a === b ? 0 : smooth(clamp((y - a.at) / Math.max(1, b.at - a.at), 0, 1));
    KEYS.forEach((k) => { target[k] = lerp(a.pose[k], b.pose[k], t); });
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

  let raf = 0;
  let last = performance.now();
  let settled = last;
  let time = 0;
  let next = 2.2;
  const wake = () => { settled = performance.now(); };

  const send = (mine) => {
    const order = orders.find((o) => o.start < 0);
    if (!order) return;
    Object.assign(order, { start: time, peg: database.free(), mine });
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
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const ms = now - last;
    last = now;
    const dt = Math.min(0.05, ms / 1000);
    time += Math.min(0.25, ms / 1000);
    const y = window.scrollY;
    aim(y);
    let moving = grab.on ? 1 : 0;
    KEYS.forEach((k) => {
      pose[k] = pose[k] === undefined ? target[k] : damp(pose[k], target[k], 7, dt);
      moving = Math.max(moving, Math.abs(pose[k] - target[k]));
    });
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
    rig.position.set(pose.x, pose.y + Math.sin(time * 0.9) * 0.05 * float, 0);
    rig.scale.setScalar(pose.scale);
    rig.rotation.set(pose.rx + mouse.y * 0.24 + grab.tilt, pose.ry + mouse.x * 0.34 + grab.turn, Math.sin(time * 0.6) * 0.02 * float);
    spot.copy(rig.position).project(camera);
    live.spot.x = (spot.x + 1) * 50;
    live.spot.y = (1 - spot.y) * 50;

    // Opening: the layers start as one block and the page builds itself
    const gap = lerp(0.17, pose.gap, ramp(time, 0, 1.5));
    page.layer.position.set(-0.25 * pose.f0, gap * pose.others, 0.55 * pose.f0);
    server.layer.position.set(-0.25 * pose.f1, 0, 0.7 * pose.f1);
    database.layer.position.set(-0.25 * pose.f2, -gap, 0.7 * pose.f2);
    const others = Math.max(0.0001, pose.others);
    [server.layer, database.layer].forEach((l) => { l.scale.setScalar(others); l.visible = pose.others > 0.01; });
    if (named !== live.name) {
      named = live.name;
      page.write(named);
    }
    page.pieces.forEach((p, i) => {
      const t = ramp(time, 0.5 + i * 0.07, 1 + i * 0.07) * ramp(pose.made, i * 0.055, i * 0.055 + 0.35);
      p.scale.setScalar(Math.max(0.0001, p.userData.heading && named ? 0 : t));
    });
    page.parts.visible = pose.screen < 0.98;
    page.parts.scale.y = Math.max(0.0001, 1 - ramp(pose.screen, 0, 0.62));
    page.sun.position.y = page.sun.userData.y + Math.sin(time * 1.6) * 0.05;

    // Orders on their way
    const open = pose.others > 0.5;
    if (open && time > next) { send(false); next = time + 2.6; }
    let press = 0;
    let busy = 0;
    orders.forEach((o) => {
      const t = o.start < 0 ? -1 : time - o.start;
      o.mesh.visible = t > 0.12 && open;
      if (t < 0) return;
      if (t < 0.26) press = Math.max(press, Math.sin((t / 0.26) * Math.PI));
      const home = database.place(o.peg);
      const fall = clamp((t - 0.12) / 0.6, 0, 1);
      const cross = ramp(t, 0.72, 1.15);
      const drop = clamp((t - 1.15) / 0.55, 0, 1);
      const shelf = H / 2 + 0.24;
      if (t > 0.7 && t < 1.2) busy = 1;
      o.mesh.position.set(
        lerp(BUTTON.x + page.layer.position.x, home.x + server.layer.position.x, cross) + (database.layer.position.x - server.layer.position.x) * drop,
        t < 1.15 ? lerp(gap - 0.1, shelf, fall * fall) : lerp(shelf, -gap + 0.3, drop * drop),
        lerp(BUTTON.z + page.layer.position.z, home.z + server.layer.position.z, cross) + (database.layer.position.z - server.layer.position.z) * drop,
      );
      o.mesh.scale.setScalar(Math.min(ramp(t, 0.12, 0.3), 1 - ramp(t, 1.62, 1.72)) || 0.0001);
      if (t > 1.68) {
        o.start = -1;
        database.save(o.peg, time);
        if (o.mine) window.dispatchEvent(new Event('order-saved'));
      }
    });
    page.button.position.y = page.button.userData.y - press * 0.1;
    if (open) {
      server.lights.forEach((l, i) => { l.scale.setScalar(0.65 + 0.6 * Math.max(0, Math.sin(time * (busy ? 22 : 4) + i * 1.9)) + busy * 0.5); });
      database.wave(time, pose.f2);
    }

    // Screens: the two projects nearest to the current turn
    const turn = pose.ry / Math.PI;
    const near = clamp(Math.round(turn), 0, projects.length - 1);
    const progress = (i) => clamp((y - segments[i].start + size.h * 0.2) / Math.max(1, segments[i].end - segments[i].start + size.h * 0.2), 0, 1);
    if (y > segments[0].start - size.h * 4) { reel.load(near); reel.load(near + 1); }
    if (pose.screen > 0.01) {
      [near - 1, near, near + 1].forEach((i) => {
        // Skip the neighbour that would share a face with a closer project
        if (!segments[i] || (i !== near && Math.sign(turn - near || 1) !== i - near)) return;
        if (reel.show(i, progress(i))) settled = now;
      });
    }
    const facing = ramp(1.25 - Math.abs(turn - near) * 3.4, 0, 1);
    page.screens.forEach((m, face) => {
      m.uniforms.reveal.value = clamp(pose.screen * 1.5 - 0.45, 0, 1);
      m.uniforms.colour.value = face === near % 2 ? facing : 0;
    });

    // The phone swings in beside the big screen once each project has settled
    const out = pose.screen > 0.9 && reel.showPhone(near, progress(near)) ? ramp(progress(near), 0.14, 0.34) * facing : 0;
    if (phone.group.visible !== out > 0.002) settled = now;
    phone.group.visible = out > 0.002;
    if (phone.group.visible) {
      const { tall, vw } = size;
      // Beside the screen, but never past the edge of the window
      const edge = (vw / 2) * (1 - 0.055 * pose.scale) * (tall ? 0.97 : 0.95) - pose.scale * 0.37;
      phone.group.position.set(Math.min(edge, pose.x + pose.scale * (tall ? 1.12 : 1.4)), pose.y - pose.scale * (tall ? 0.72 : 0.42) - (1 - out) * 0.9, 0.55 * pose.scale);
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
  const listeners = [['pointermove', onMove], ['pointerdown', onDown], ['pointerup', onUp], ['pointercancel', onUp], ['scroll', wake]];
  listeners.forEach(([type, run]) => window.addEventListener(type, run, { passive: true }));
  raf = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(raf);
    resized.disconnect();
    listeners.forEach(([type, run]) => window.removeEventListener(type, run));
    root.classList.remove('can-grab', 'is-grabbing');
    live.press = () => {};
    live.cheer = () => {};
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    reel.dispose();
    page.dispose();
    room.dispose();
    studio.dispose();
    renderer.dispose();
  };
}
