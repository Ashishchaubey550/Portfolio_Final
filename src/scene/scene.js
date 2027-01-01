import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildDatabase, buildPage, buildServer, COLOURS } from './models';
import { createReel } from './reel';

const { lerp, clamp, damp } = THREE.MathUtils;
const smooth = (t) => t * t * (3 - 2 * t);
const KEYS = ['x', 'y', 'scale', 'rx', 'ry', 'gap', 'others', 'screen'];

// One object for the whole page. Each section of the page sets a pose for it, and scrolling moves between poses.
export function createScene(canvas, projects) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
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
  sunlight.shadow.mapSize.set(1536, 1536);
  sunlight.shadow.radius = 5;
  sunlight.shadow.bias = -0.0006;
  sunlight.shadow.normalBias = 0.02;
  Object.assign(sunlight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  scene.add(sunlight);

  const reel = createReel(projects);
  const page = buildPage(...reel.textures);
  const server = buildServer();
  const database = buildDatabase();
  const rig = new THREE.Group();
  rig.rotation.order = 'YXZ';
  rig.add(page.layer, server.layer, database.layer);
  // The order that drops from the button, through the server, into the database
  const order = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 20), new THREE.MeshStandardMaterial({ color: COLOURS.coral, roughness: 0.3 }));
  rig.add(order);
  scene.add(rig);

  let stops = [];
  let size = { w: 1, h: 1 };
  const pose = {};
  let segments = [];

  const measure = () => {
    size = { w: window.innerWidth, h: canvas.clientHeight };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, size.w < 700 ? 2 : 1.75));
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
    const vw = 2 * 10 * Math.tan(Math.PI / 12) * camera.aspect;
    const tall = camera.aspect < 0.95;
    const fit = (share) => (vw * share) / 3.2;
    const at = (el) => el.getBoundingClientRect().top + window.scrollY;
    const get = (id) => document.getElementById(id);
    const open = { gap: 0.62, others: 1, screen: 0 };
    const apart = { gap: 1.25, others: 1, screen: 0, scale: tall ? fit(0.62) : fit(0.32), x: tall ? 0 : vw * 0.2 };

    // On upright screens the object fills whatever room the opening words leave
    const unit = (2 * 10 * Math.tan(Math.PI / 12)) / size.h;
    const words = at(document.querySelector('.hero-foot')) + document.querySelector('.hero-foot').offsetHeight;
    const left = Math.max(120, size.h - words);

    stops = [
      { at: 0, pose: { x: tall ? 0 : vw * 0.215, y: tall ? (left / 2 - size.h / 2) * unit : 0.05, scale: tall ? Math.min(fit(0.7), (left * unit) / 2.3) : Math.min(fit(0.4), 1.25), rx: 0.62, ry: -0.62, ...open } },
      ...['page', 'server', 'database'].map((id, i) => ({
        at: at(get(id)),
        pose: { ...apart, y: (tall ? 0.95 : 0) + [-0.6, 0, 0.7][i] * apart.scale, rx: [0.72, 0.5, 0.62][i], ry: [-0.45, 0.3, 0.72][i] },
      })),
    ];
    segments = projects.map((p, i) => {
      const el = get(p.id);
      const start = at(el);
      const end = start + el.offsetHeight - size.h;
      const up = { x: tall ? 0 : vw * 0.17, y: tall ? 1.02 : 0.12, scale: tall ? fit(0.9) : Math.min(fit(0.57), 1.55), rx: Math.PI / 2, ry: i * Math.PI, gap: 0.62, others: 0, screen: 1 };
      // Leaves slightly turned, so the screen is never completely still
      stops.push({ at: start, pose: { ...up, ry: up.ry - 0.1 } }, { at: end, pose: { ...up, ry: up.ry + 0.1 } });
      return { start: start - size.h * 0.2, end };
    });
    const spin = (projects.length - 1) * Math.PI + (projects.length % 2 ? 0 : Math.PI);
    const about = get('about');
    const rest = { x: tall ? 0 : vw * 0.27, y: tall ? 1.35 : 0.1, scale: tall ? fit(0.42) : fit(0.26), rx: 0.62, ry: spin - 0.7, gap: 0.4, others: 1, screen: 0 };
    stops.push({ at: at(about), pose: rest }, { at: Math.max(at(about) + 1, at(about) + about.offsetHeight - size.h), pose: { ...rest, ry: spin + 0.5 } });
    // Ends in the free space beside the contact details
    const contact = get('contact');
    const low = size.h < 560;
    const end = { ...rest, x: vw * (tall ? 0.22 : low ? 0.41 : 0.33), y: tall ? (220 - size.h / 2) * unit : -1.35, ry: spin - 0.5, gap: 0.19, scale: fit(tall ? 0.4 : low ? 0.13 : 0.24) };
    stops.push({ at: tall ? at(contact) + contact.offsetHeight - size.h : at(contact), pose: end });
  };

  const target = {};
  const aim = (y) => {
    let i = stops.findIndex((s) => s.at > y);
    if (i < 0) i = stops.length;
    const a = stops[Math.max(0, i - 1)];
    const b = stops[Math.min(stops.length - 1, i)];
    const t = a === b ? 0 : smooth(clamp((y - a.at) / Math.max(1, b.at - a.at), 0, 1));
    KEYS.forEach((k) => { target[k] = lerp(a.pose[k], b.pose[k], t); });
  };

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    mouse.tx = e.clientX / window.innerWidth - 0.5;
    mouse.ty = e.clientY / window.innerHeight - 0.5;
  };

  let raf = 0;
  let last = performance.now();
  const born = last;
  let wasWork = false;
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = (now - born) / 1000;
    const y = window.scrollY;
    aim(y);
    let moving = 0;
    KEYS.forEach((k) => {
      pose[k] = pose[k] === undefined ? target[k] : damp(pose[k], target[k], 7, dt);
      moving = Math.max(moving, Math.abs(pose[k] - target[k]));
    });
    mouse.x = damp(mouse.x, mouse.tx, 4, dt);
    mouse.y = damp(mouse.y, mouse.ty, 4, dt);
    moving = Math.max(moving, Math.abs(mouse.x - mouse.tx), Math.abs(mouse.y - mouse.ty));

    const inWork = pose.others < 0.02;
    const float = 1 - pose.screen;
    rig.position.set(pose.x, pose.y + Math.sin(time * 0.9) * 0.05 * float, 0);
    rig.scale.setScalar(pose.scale);
    rig.rotation.set(pose.rx + mouse.y * 0.24, pose.ry + mouse.x * 0.34, Math.sin(time * 0.6) * 0.02 * float);

    // Opening: the layers start as one block and the page builds itself
    const grow = smooth(clamp(time / 1.5, 0, 1));
    const gap = lerp(0.17, pose.gap, grow);
    page.layer.position.y = gap * pose.others;
    database.layer.position.y = -gap;
    const others = Math.max(0.0001, pose.others);
    [server.layer, database.layer].forEach((l) => { l.scale.setScalar(others); l.visible = !inWork; });
    page.pieces.forEach((p, i) => {
      const t = smooth(clamp((time - 0.5 - i * 0.07) / 0.5, 0, 1));
      p.scale.setScalar(Math.max(0.0001, t));
    });
    page.parts.visible = pose.screen < 0.98;
    page.parts.scale.y = Math.max(0.0001, 1 - smooth(clamp(pose.screen * 1.6, 0, 1)));
    page.sun.position.y = page.sun.userData.y + Math.sin(time * 1.6) * 0.05;

    // The order's journey
    const trip = (time * 0.42) % 1;
    order.visible = pose.others > 0.5 && time > 2;
    const press = trip < 0.1 ? Math.sin((trip / 0.1) * Math.PI) : 0;
    page.button.position.y = page.button.userData.y - press * 0.06;
    const leg = trip < 0.5 ? clamp((trip - 0.08) / 0.34, 0, 1) : clamp((trip - 0.54) / 0.34, 0, 1);
    const fromY = trip < 0.5 ? gap - 0.1 : 0;
    order.position.set(trip < 0.5 ? -1.115 : lerp(-1.115, 0, leg), lerp(fromY, trip < 0.5 ? 0.1 : -gap + 0.4, leg * leg), trip < 0.5 ? 0.62 : lerp(0.62, 0, leg));
    order.scale.setScalar(Math.max(0.0001, Math.sin(clamp(leg, 0.02, 0.98) * Math.PI) ** 0.4));
    if (!inWork) {
      server.lights.forEach((l, i) => { l.scale.setScalar(0.65 + 0.6 * Math.max(0, Math.sin(time * 4 + i * 1.9))); });
      database.wave(time);
    }

    // Screens: the two projects nearest to the current turn
    const turn = pose.ry / Math.PI;
    const near = clamp(Math.round(turn), 0, projects.length - 1);
    if (segments.length && y > segments[0].start - size.h * 3) { reel.load(near); reel.load(near + 1); }
    [near - 1, near, near + 1].forEach((i) => {
      // Skip the neighbour that would share a face with a closer project
      if (!segments[i] || (i !== near && Math.sign(turn - near || 1) !== i - near)) return;
      reel.show(i, clamp((y - segments[i].start) / Math.max(1, segments[i].end - segments[i].start), 0, 1));
    });
    const facing = smooth(clamp(1.25 - Math.abs(turn - near) * 3.4, 0, 1));
    page.screens.forEach((m, face) => {
      m.uniforms.reveal.value = clamp(pose.screen * 1.5 - 0.45, 0, 1);
      m.uniforms.colour.value = face === near % 2 ? facing : 0;
    });

    // At rest on a project nothing moves, so nothing needs drawing
    if (inWork && wasWork && moving < 0.0004) {
      if (now - settled > 900) return;
    } else settled = now;
    wasWork = inWork;
    renderer.render(scene, camera);
  };
  let settled = last;

  const resized = new ResizeObserver(() => { measure(); settled = performance.now(); });
  measure();
  resized.observe(document.body);
  resized.observe(canvas);
  window.addEventListener('pointermove', onMove, { passive: true });
  const poke = () => { settled = performance.now(); };
  window.addEventListener('scroll', poke, { passive: true });
  raf = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(raf);
    resized.disconnect();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('scroll', poke);
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    reel.dispose();
    room.dispose();
    studio.dispose();
    renderer.dispose();
  };
}
