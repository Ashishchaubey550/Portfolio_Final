import * as THREE from 'three';

// One ribbon that takes a different shape in every section.
// A shape is stored as how much the ribbon bends and twists from one point to the next. Moving between two shapes
// blends those bends, so the ribbon really rolls and unrolls instead of melting from one form into the other.
const N = 320;
const THICK = 0.055;
const TAU = Math.PI * 2;
const { sin, cos } = Math;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const lerp = THREE.MathUtils.lerp;

// at: the middle of the ribbon, for t from 0 to 1. side: which way its width points. twist: turned round its own length.
const SHAPES = {
  // The opening: a loose figure of eight
  eight: { width: 1.3, closed: true, at: (t, p) => { const a = t * TAU; p.set(1.85 * sin(a), 0.74 * cos(a), -sin(2 * a)); }, side: () => Y, twist: (t) => 0.75 * sin(t * TAU + 0.6) },
  // A page with one edge curling over
  page: { width: 2, heading: (t) => 0.38 * cos(t * TAU * 0.9) + 4.6 * Math.max(0, (t - 0.68) / 0.32) ** 2, length: 4.1, side: () => Y },
  // A spring, always working
  spring: { width: 0.74, at: (t, p) => { const a = (t - 0.5) * TAU * 2.75; p.set(3.1 * (t - 0.5), 0.82 * cos(a), 0.82 * sin(a)); }, side: () => X },
  // Everything rolled up and kept
  roll: { width: 1.15, at: (t, p) => { const a = -t * TAU * 3.3 - 0.9; const r = 0.3 + 1.05 * t; p.set(r * cos(a), 0, r * sin(a)); }, side: () => Y },
  // The screen the projects play on
  flat: { width: 2.02, at: (t, p) => p.set(3.14 * (t - 0.5), 0, 0), side: () => Y },
  // One person, one line, no beginning and no end
  ring: { width: 0.85, closed: true, at: (t, p) => { const a = -t * TAU + 2; p.set(1.35 * cos(a), 1.35 * sin(a), 0); }, side: () => Z, twist: (t) => t * TAU },
  // Parts that hold each other together
  knot: { width: 0.62, closed: true, at: (t, p) => { const a = t * TAU; p.set(0.52 * (sin(a) + 2 * sin(2 * a)), 0.52 * (cos(a) - 2 * cos(2 * a)), -0.62 * sin(3 * a)); }, side: () => Z },
  // A conversation
  wave: { width: 0.95, heading: (t) => 1.25 * sin(t * TAU * 1.75), length: 5, side: () => Y },
  // Up and away
  rise: { width: 0.62, at: (t, p) => { const a = t * TAU * 2.1 - 0.6; const r = 1.25 - 0.75 * t; p.set(r * cos(a), 2.5 * (t - 0.5), -r * sin(a)); }, side: () => Y },
  // A label with the visitor's name on it
  tape: { width: 1.05, heading: (t) => 0.5 * sin(t * TAU), length: 3.9, side: () => Y },
};

const smoothTangent = (from, to, out) => out.subVectors(to, from).normalize();

// Turns a shape into even steps of position and frame, then into bends
function measure({ width, closed = false, at, heading, length, side, twist }) {
  const fine = 4000;
  const raw = [];
  if (heading) {
    const p = new THREE.Vector3();
    for (let i = 0; i <= fine; i += 1) {
      raw.push(p.clone());
      const h = heading(i / fine);
      p.x += (length / fine) * cos(h);
      p.z += (length / fine) * sin(h);
    }
  } else for (let i = 0; i <= fine; i += 1) { const p = new THREE.Vector3(); at(i / fine, p); raw.push(p); }
  const along = [0];
  for (let i = 1; i <= fine; i += 1) along.push(along[i - 1] + raw[i].distanceTo(raw[i - 1]));
  const total = along[fine];
  const points = [];
  const times = [];
  let k = 0;
  for (let i = 0; i <= N; i += 1) {
    const want = (total * i) / N;
    while (k < fine - 1 && along[k + 1] < want) k += 1;
    const f = (want - along[k]) / Math.max(1e-9, along[k + 1] - along[k]);
    points.push(raw[k].clone().lerp(raw[k + 1], f));
    times.push((k + f) / fine);
  }
  // Everything turns round its own middle
  const middle = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
  points.forEach((p) => p.sub(middle));

  const frames = points.map((p, i) => {
    const before = i > 0 ? points[i - 1] : closed ? points[N - 1] : p;
    const after = i < N ? points[i + 1] : closed ? points[1] : p;
    const tangent = smoothTangent(before, after, new THREE.Vector3());
    const across = side(times[i]).clone();
    across.addScaledVector(tangent, -across.dot(tangent)).normalize();
    if (twist) across.applyAxisAngle(tangent, twist(times[i]));
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent, across, tangent.clone().cross(across)));
  });
  const bends = new Float32Array(N * 3);
  for (let i = 0; i < N; i += 1) {
    const q = frames[i].clone().invert().multiply(frames[i + 1]);
    if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    const s = Math.hypot(q.x, q.y, q.z);
    const angle = s < 1e-9 ? 0 : (2 * Math.atan2(s, q.w)) / s;
    bends.set([q.x * angle, q.y * angle, q.z * angle], i * 3);
  }
  const middleOfPoints = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(N + 1);
  return { width, closed: closed ? 1 : 0, length: total, centre: frames[N / 2], bends, middle: middleOfPoints };
}

// Across the ribbon: five points on the front, five on the back. [side, thickness, how far the normal leans out]
const RING = [[-1, 0.3, -0.8], [-1, 1, -0.12, 0.016], [0, 1, 0], [1, 1, 0.12, 0.016], [1, 0.3, 0.8]];
const R = RING.length * 2;

export function buildRibbon() {
  const shapes = Object.fromEntries(Object.entries(SHAPES).map(([name, s]) => [name, measure(s)]));
  const count = (N + 1) * R;
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const front = [];
  const back = [];
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < R; j += 1) {
      const a = i * R + j;
      const b = i * R + ((j + 1) % R);
      (j < RING.length ? front : back).push(a, a + R, b, b, a + R, b + R);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage));
  geometry.setIndex([...front, ...back]);
  geometry.addGroup(0, front.length, 0);
  geometry.addGroup(front.length, back.length, 1);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

  const satin = { roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.28 };
  const face = new THREE.MeshPhysicalMaterial(satin);
  const lining = new THREE.MeshPhysicalMaterial({ ...satin, color: '#FF4A22' });
  const mesh = new THREE.Mesh(geometry, [face, lining]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  // Words printed along the front
  const canvas = document.createElement('canvas');
  const print = new THREE.CanvasTexture(canvas);
  print.wrapS = THREE.RepeatWrapping;
  print.anisotropy = 8;
  const words = { print: { value: print }, amount: { value: 0 }, period: { value: 8 }, flow: { value: 0 }, ink: { value: new THREE.Color('#1313B0') } };
  face.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { print: words.print, amount: words.amount, period: words.period, flow: words.flow, ink: words.ink });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTape;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTape = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vTape;uniform sampler2D print;uniform float amount,period,flow;uniform vec3 ink;')
      .replace('#include <map_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, ink, amount * texture2D(print, vec2((vTape.x - flow) / period, vTape.y)).r);');
  };
  const write = (text) => {
    const ctx = canvas.getContext('2d');
    const font = (px) => { ctx.font = `650 ${px}px "Archivo Variable", Arial, sans-serif`; ctx.letterSpacing = `${-0.04 * px}px`; };
    // Short names are printed big, long ones small enough to read in one look
    font(300);
    const wide = ctx.measureText(text).width;
    const px = Math.max(150, Math.min(300, (300 * 1560) / wide));
    const gap = 200;
    canvas.width = Math.min(4096, Math.ceil((wide * px) / 300 + gap));
    canvas.height = 512;
    font(px);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, gap / 2, 256 + px * 0.35, canvas.width - gap);
    words.period.value = canvas.width / 512;
    print.dispose(); // the picture may have a new size
    print.needsUpdate = true;
  };

  const q = new THREE.Quaternion();
  const step = new THREE.Quaternion();
  const frames = new Float32Array((N + 1) * 4);
  const points = new Float32Array((N + 1) * 3);
  const bend = (a, b, mix, i, part, out) => {
    const x = lerp(a.bends[i * 3], b.bends[i * 3], mix) * part;
    const y = lerp(a.bends[i * 3 + 1], b.bends[i * 3 + 1], mix) * part;
    const z = lerp(a.bends[i * 3 + 2], b.bends[i * 3 + 2], mix) * part;
    const angle = Math.hypot(x, y, z);
    const s = angle < 1e-9 ? 0.5 : sin(angle / 2) / angle;
    return out.set(x * s, y * s, z * s, cos(angle / 2));
  };

  // Shapes the ribbon: "mix" of the way from one shape to another. grow draws it from nothing. calm stills the ripple.
  const pose = (from, to, mix, { time, grow, calm, pulses }) => {
    const a = shapes[from];
    const b = shapes[to];
    const width = lerp(a.width, b.width, mix);
    const length = Math.exp(lerp(Math.log(a.length), Math.log(b.length), mix)) * (1 - 0.18 * (from === to ? 0 : sin(mix * Math.PI))); // kept a little short on the way, so it never sprawls
    const open = Math.max(1 - lerp(a.closed, b.closed, mix), grow < 1 ? 1 : 0);
    const ds = length / N;

    // Walk out from the middle in both directions
    for (let way = -1; way <= 1; way += 2) {
      q.slerpQuaternions(a.centre, b.centre, mix);
      let px = 0;
      let py = 0;
      let pz = 0;
      let i = N / 2;
      q.toArray(frames, i * 4);
      points.fill(0, i * 3, i * 3 + 3);
      const last = way > 0 ? N : 0;
      while (i !== last) {
        const n = way > 0 ? i : i - 1;
        bend(a, b, mix, n, 0.5 * way, step);
        q.multiply(step);
        px += way * ds * (1 - 2 * (q.y * q.y + q.z * q.z));
        py += way * ds * 2 * (q.x * q.y + q.w * q.z);
        pz += way * ds * 2 * (q.x * q.z - q.w * q.y);
        q.multiply(step).normalize();
        i += way;
        q.toArray(frames, i * 4);
        points[i * 3] = px;
        points[i * 3 + 1] = py;
        points[i * 3 + 2] = pz;
      }
    }
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let i = 0; i <= N; i += 1) { cx += points[i * 3]; cy += points[i * 3 + 1]; cz += points[i * 3 + 2]; }
    cx = cx / (N + 1) - lerp(a.middle.x, b.middle.x, mix);
    cy = cy / (N + 1) - lerp(a.middle.y, b.middle.y, mix);
    cz = cz / (N + 1) - lerp(a.middle.z, b.middle.z, mix);

    const corner = 0.1;
    for (let i = 0; i <= N; i += 1) {
      // While it grows, the whole ribbon is squeezed into the part drawn so far
      const at = i * grow;
      const i0 = Math.min(N - 1, Math.floor(at));
      const f = at - i0;
      const m = i0 * 3;
      const k = (f < 0.5 ? i0 : i0 + 1) * 4;
      const x = frames[k];
      const y = frames[k + 1];
      const z = frames[k + 2];
      const w = frames[k + 3];
      const ax = 2 * (x * y - w * z);
      const ay = 1 - 2 * (x * x + z * z);
      const az = 2 * (y * z + w * x);
      const nx = 2 * (x * z + w * y);
      const ny = 2 * (y * z - w * x);
      const nz = 1 - 2 * (x * x + y * y);
      const s = at / N;
      let lift = calm * 0.03 * sin(s * TAU * 3 - time * 1.3);
      for (let n = 0; n < pulses.length; n += 1) lift += calm * 0.2 * Math.exp(-(((s - pulses[n]) / 0.035) ** 2));
      const ox = lerp(points[m], points[m + 3], f) - cx + nx * lift;
      const oy = lerp(points[m + 1], points[m + 4], f) - cy + ny * lift;
      const oz = lerp(points[m + 2], points[m + 5], f) - cz + nz * lift;
      // Rounded corners at the ends
      const end = Math.min(i, N - i) * ds * grow;
      const cut = end < corner ? corner - Math.sqrt(corner * corner - (corner - end) ** 2) : 0;
      const half = width / 2 - cut * open;
      const thick = (THICK / 2) * (i === 0 || i === N ? 1 - open : 1);
      for (let j = 0; j < R; j += 1) {
        const up = j < RING.length;
        const [sideways, depth, lean, inset = 0] = RING[up ? j : R - 1 - j];
        const c = sideways * (half - inset);
        const d = (up ? 1 : -1) * depth * thick;
        const v = (i * R + j) * 3;
        position[v] = ox + ax * c + nx * d;
        position[v + 1] = oy + ay * c + ny * d;
        position[v + 2] = oz + az * c + nz * d;
        const flat = (up ? 1 : -1) * Math.sqrt(1 - lean * lean);
        normal[v] = nx * flat + ax * lean;
        normal[v + 1] = ny * flat + ay * lean;
        normal[v + 2] = nz * flat + az * lean;
        uv[(i * R + j) * 2] = (s * length) / width;
        uv[(i * R + j) * 2 + 1] = 0.5 + c / width;
      }
    }
    ['position', 'normal', 'uv'].forEach((name) => { geometry.attributes[name].needsUpdate = true; });
  };

  const BLUE = new THREE.Color('#1313B0');
  const SILVER = new THREE.Color('#E8EAEF');
  return {
    mesh,
    write,
    words,
    pose,
    // The front is blue on silver and silver on blue
    tint: (dark) => face.color.lerpColors(BLUE, SILVER, dark),
    dispose: () => { geometry.dispose(); face.dispose(); lining.dispose(); print.dispose(); },
  };
}

export const SCREEN = { width: 2.98, height: 1.8625, depth: THICK / 2 };
