import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// The hardware was modelled in Blender (tools/hardware) and named by material, so the finishes are set here.
const CORAL = '#FF5A36';
const BLUE = '#1313B0';
const metal = (color, roughness, metalness = 1) => ({ color, roughness, metalness });
const FINISH = {
  alu: metal('#C9CBD2', 0.34),
  steel: metal('#D2D4DA', 0.2),
  cast: metal('#7E8189', 0.5),
  coral: metal('#FF4A22', 0.36, 0.55),
  gold: metal('#E0A84A', 0.28),
  copper: metal('#D08250', 0.32),
  platter: metal('#E6E8EE', 0.09),
  platter2: metal('#AEB1BA', 0.2),
  black: metal('#0E0E12', 0.48, 0),
  choke: metal('#2A2C33', 0.5, 0.3),
  white: metal('#E4E6EC', 0.45, 0),
  tan: metal('#A98558', 0.5, 0),
  pcb: metal('#FFFFFF', 0.36, 0),
  pcbdark: metal('#0A0A3C', 0.35, 0),
  glass: metal('#04040A', 0.06, 0),
  lens: metal('#1A1A3A', 0.05, 0.4),
};
const SCREEN_W = 2.98;
const SCREEN_H = SCREEN_W * 0.625;
const GLASS = 0.0476;

// A photo studio for the metal to reflect: soft boxes against a grey room
export function studioLight(renderer) {
  const room = new THREE.Scene();
  const wall = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: new THREE.Color(0.34, 0.36, 0.42) }));
  room.add(wall);
  const box = (x, y, z, w, h, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: new THREE.Color(power, power, power * 1.02) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  box(-5, 12, 3, 9, 7, 5.5);
  box(9, 7, -6, 3, 12, 4);
  box(-13, 3, 2, 3, 11, 3.2);
  box(4, 6, 13, 12, 1.6, 2.6);
  box(0, 9, -12, 16, 2.5, 3);
  box(0, -12, 0, 24, 24, 0.12);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.015);
  pmrem.dispose();
  room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return target;
}

export async function loadHardware() {
  const models = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const pictures = new THREE.TextureLoader();
  const model = (name) => models.loadAsync(`/hardware/${name}.glb`).then((g) => g.scene);
  const picture = (name, colour) => pictures.loadAsync(`/hardware/${name}.webp`).then((t) => {
    t.flipY = false;
    t.anisotropy = 8;
    if (colour) t.colorSpace = THREE.SRGBColorSpace;
    else t.channel = 1;
    return t;
  });
  const image = async (name) => {
    const img = new Image();
    img.src = `/hardware/${name}.webp`;
    await img.decode();
    return img;
  };
  const [board, drive, devices, pcb, aoBoard, aoDrive, aoPlatter, aoArm, site, sketch] = await Promise.all([
    model('board'), model('drive'), model('devices'), picture('pcb', true),
    picture('ao-board'), picture('ao-drive'), picture('ao-platter'), picture('ao-arm'),
    image('site'), image('sketch'), document.fonts.load('650 100px "Archivo Variable"'),
  ]);
  return { board, drive, devices, pcb, ao: { board: aoBoard, drive: aoDrive, platter: aoPlatter, arm: aoArm }, site, sketch };
}

// Gives a modelled part its finishes and its baked shadows
function finish(part, { ao, pcb, aoPower = 1 }) {
  const made = {};
  part.traverse((o) => {
    if (!o.isMesh) return;
    const { name } = o.material;
    if (!made[name]) {
      const m = name === 'glass'
        ? new THREE.MeshPhysicalMaterial({ ...FINISH.glass, specularIntensity: 0.25 })
        : new THREE.MeshStandardMaterial(FINISH[name] ?? FINISH.black);
      if (name === 'pcb') m.map = pcb;
      if (ao) { m.aoMap = ao; m.aoMapIntensity = aoPower; }
      made[name] = m;
    }
    o.material = made[name];
    o.castShadow = name !== 'glass';
    o.receiveShadow = true;
  });
  return part;
}

// What the pointer can take hold of: simpler than the part itself, and never drawn
function handle(h) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 2.04));
  box.visible = false;
  return box;
}

// Turns a part about a point of its own
function pivot(part, x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const inner = new THREE.Group();
  inner.position.set(-x, 0, -z);
  inner.add(part);
  group.add(inner);
  return group;
}

// Parts seen edge-on just behind a screen can leak through as hairlines, so screens sit slightly forward in depth
const FRONT = { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -30000 };

// A lit display with rounded corners. "ink" shows it in blue and white until it faces the visitor.
function display(texture, w, h, radius) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.ShaderMaterial({
      ...FRONT,
      uniforms: {
        map: { value: texture },
        size: { value: new THREE.Vector3(w, h, radius) },
        colour: { value: 1 },
        reveal: { value: 1 },
        ink: { value: new THREE.Color().setStyle(BLUE, THREE.LinearSRGBColorSpace) },
      },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec3 size;uniform float colour,reveal;uniform vec3 ink;
void main(){
  vec2 q=abs(v-.5)*size.xy-size.xy*.5+size.z;
  if(length(max(q,0.))>size.z||v.x>reveal)discard;
  vec3 c=texture2D(map,v).rgb;
  float l=dot(c,vec3(.299,.587,.114));
  gl_FragColor=vec4(mix(mix(ink,vec3(1.),l),c,colour),1.);
}`,
    }),
  );
}

// Glass over a display: adds the studio's reflections and nothing else
function shine(w, h, r) {
  const edge = new THREE.Shape();
  edge.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  edge.absarc(r - w / 2, h / 2 - r, r, Math.PI / 2, Math.PI);
  edge.absarc(r - w / 2, r - h / 2, r, Math.PI, Math.PI * 1.5);
  edge.absarc(w / 2 - r, r - h / 2, r, Math.PI * 1.5, Math.PI * 2);
  return new THREE.Mesh(new THREE.ShapeGeometry(edge, 16), new THREE.MeshStandardMaterial({ ...FRONT, color: '#000000', roughness: 0.07, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
}

export function buildPhone(hardware, texture) {
  const group = new THREE.Group();
  const part = finish(hardware.devices.getObjectByName('phone'), {});
  // Modelled lying down; stands up here
  const upright = new THREE.Group();
  upright.rotation.x = Math.PI / 2;
  upright.add(part);
  const face = display(texture, 0.612, 1.325, 0.09);
  face.position.z = 0.0424;
  const glass = shine(0.65, 1.37, 0.107);
  glass.position.z = 0.0436;
  group.add(upright, face, glass);
  return { group };
}

export function buildPage(hardware, front, back) {
  const layer = new THREE.Group();
  layer.add(finish(hardware.devices.getObjectByName('devices'), {}));
  const body = handle(0.09);
  layer.add(body);

  // The sample website, with the visitor's own name once they have typed it
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  const site = new THREE.CanvasTexture(canvas);
  site.colorSpace = THREE.NoColorSpace;
  site.anisotropy = 8;
  const write = (name) => {
    ctx.drawImage(hardware.site, 0, 0);
    ctx.fillStyle = BLUE;
    ctx.textBaseline = 'alphabetic';
    const font = (px) => { ctx.font = `640 ${px}px "Archivo Variable", Arial, sans-serif`; ctx.letterSpacing = `${-0.045 * px}px`; };
    const words = (name || 'Made by hand, sent to your door').split(/\s+/);
    // One, two or three lines: whichever lets the words be biggest
    const options = [];
    const split = (rest, lines) => {
      options.push([...lines, rest.join(' ')]);
      if (lines.length < 2) for (let i = 1; i < rest.length; i += 1) split(rest.slice(i), [...lines, rest.slice(0, i).join(' ')]);
    };
    split(words, []);
    font(100);
    const best = options.map((lines) => {
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 1);
      return { lines, px: Math.min(132, (690 / widest) * 100, 275 / lines.length / 0.98) };
    }).sort((a, b) => b.px - a.px)[0];
    font(best.px);
    const top = 396 - (best.lines.length - 1) * best.px * 0.98;
    best.lines.forEach((l, i) => ctx.fillText(l, 66, top + i * best.px * 0.98));
    font(30);
    ctx.letterSpacing = '-0.6px';
    ctx.fillText('Your shop', 70, 79, 250);
    ctx.font = '500 28px "Archivo Variable", Arial, sans-serif';
    ctx.letterSpacing = '0px';
    ctx.fillStyle = '#3D3D63';
    const about = name ? ['Your own website, open day and night', 'for your customers.'] : ['Small-batch pottery, thrown, glazed', 'and fired in our own studio.'];
    about.forEach((l, i) => ctx.fillText(l, 72, 460 + i * 40));
    site.needsUpdate = true;
  };
  write('');

  const paper = new THREE.Texture(hardware.sketch);
  paper.colorSpace = THREE.NoColorSpace;
  paper.anisotropy = 8;
  paper.needsUpdate = true;

  const lay = (mesh, height) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = height;
    layer.add(mesh);
    return mesh;
  };
  // From the glass up: the sketch, the website that wipes over it, then the real projects
  const sketch = lay(display(paper, SCREEN_W, SCREEN_H, 0.07), GLASS + 0.001);
  const design = lay(display(site, SCREEN_W, SCREEN_H, 0.07), GLASS + 0.004);
  const top = lay(display(front, SCREEN_W, SCREEN_H, 0.07), GLASS + 0.007);
  lay(shine(3.14, 1.98, 0.125), GLASS + 0.011);

  const under = new THREE.Group();
  under.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)));
  const bottom = display(back, SCREEN_W, SCREEN_H, 0.07);
  bottom.position.z = GLASS + 0.003;
  const glass = shine(3.14, 1.98, 0.125);
  glass.position.z = GLASS + 0.005;
  under.add(bottom, glass);
  layer.add(under);

  // A ripple where the button is pressed
  const ring = lay(new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ ...FRONT, color: CORAL, transparent: true, toneMapped: false })), GLASS + 0.009);
  ring.position.x = (200 / 1600 - 0.5) * SCREEN_W;
  ring.position.z = (588 / 1000 - 0.5) * SCREEN_H;
  ring.visible = false;
  return {
    layer,
    body,
    write,
    // The website, drawn over the sketch as far as "amount". Hidden screens are not drawn at all.
    show: (amount, projects) => {
      design.material.uniforms.reveal.value = amount;
      design.visible = amount > 0 && projects < 1;
      sketch.visible = amount < 1 && projects < 1;
      top.visible = projects > 0;
      bottom.visible = projects > 0;
    },
    ring,
    button: ring.position,
    screens: [top.material, bottom.material],
    dispose: () => { site.dispose(); paper.dispose(); },
  };
}

export function buildServer(hardware) {
  const layer = new THREE.Group();
  layer.add(finish(hardware.board, { ao: hardware.ao.board, pcb: hardware.pcb, aoPower: 0.9 }));
  const body = handle(0.3);
  body.position.y = 0.12;
  layer.add(body);
  const lights = [0, 1, 2, 3].map((i) => {
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? '#FFFFFF' : CORAL, toneMapped: false }));
    light.position.set(1.5, 0.035, -0.5 + i * 0.07);
    layer.add(light);
    return light;
  });
  return { layer, body, lights };
}

const HUB = { x: -0.5, z: 0 };
const PIVOT = { x: 0.93, z: 0.52 };
const ARM = 1.33;
const REACH = Math.hypot(PIVOT.x - HUB.x, PIVOT.z - HUB.z);
const REST = Math.atan2(PIVOT.z - HUB.z, PIVOT.x - HUB.x);

export function buildDatabase(hardware) {
  const layer = new THREE.Group();
  const shared = { pcb: hardware.pcb };
  const disk = hardware.drive.getObjectByName('platter');
  const reader = hardware.drive.getObjectByName('arm');
  const spin = pivot(finish(disk, { ...shared, ao: hardware.ao.platter, aoPower: 0.7 }), HUB.x, HUB.z);
  const arm = pivot(finish(reader, { ...shared, ao: hardware.ao.arm }), PIVOT.x, PIVOT.z);
  layer.add(finish(hardware.drive, { ...shared, ao: hardware.ao.drive }), spin, arm);
  const body = handle(0.28);
  body.position.y = 0.04;
  layer.add(body);

  // Every saved order leaves a mark on the disk
  const most = 90;
  const marks = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.014), new THREE.MeshBasicMaterial({ color: CORAL, toneMapped: false }), most);
  marks.count = 0;
  marks.frustumCulled = false;
  marks.position.y = 0.0872;
  spin.add(marks);
  const flat = new THREE.Object3D();
  flat.rotation.order = 'YXZ';

  // The angle that puts the head over a radius of the disk
  const angleFor = (r) => -REST + Math.acos((REACH ** 2 + ARM ** 2 - r ** 2) / (2 * REACH * ARM));
  const headAt = (r) => {
    const a = angleFor(r);
    return { x: PIVOT.x - ARM * Math.cos(a), z: PIVOT.z + ARM * Math.sin(a) };
  };
  let radius = 0.8;
  let total = 0;
  arm.rotation.y = angleFor(radius);

  return {
    layer,
    body,
    headAt,
    free: () => 0.34 + Math.random() * 0.44,
    save: (r) => {
      const { x, z } = headAt(r);
      const a = Math.atan2(-(z - HUB.z), x - HUB.x) - spin.rotation.y;
      flat.position.set(Math.cos(a) * r, 0, -Math.sin(a) * r);
      flat.rotation.set(-Math.PI / 2, a + Math.PI / 2, 0);
      flat.updateMatrix();
      marks.setMatrixAt(total % most, flat.matrix);
      total += 1;
      marks.count = Math.min(total, most);
      marks.instanceMatrix.needsUpdate = true;
    },
    // The disk turns; the arm swings to where the next order will be written
    run: (time, dt, wanted) => {
      spin.rotation.y = (spin.rotation.y + dt * 1.5) % (Math.PI * 2);
      const idle = 0.58 + 0.2 * Math.sin(time * 0.9) * Math.sin(time * 0.37);
      radius = THREE.MathUtils.damp(radius, wanted ?? idle, wanted ? 9 : 2.5, dt);
      arm.rotation.y = angleFor(radius);
    },
  };
}

// An order on its way: a bead of light that lights the metal round it
export function buildOrder() {
  const mesh = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.042, 24, 16), new THREE.MeshBasicMaterial({ color: '#FF7A58', toneMapped: false }));
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  glow.addColorStop(0, 'rgba(255,90,54,.75)');
  glow.addColorStop(0.35, 'rgba(255,90,54,.28)');
  glow.addColorStop(1, 'rgba(255,90,54,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false, toneMapped: false }));
  halo.scale.setScalar(0.42);
  mesh.add(core, halo);
  mesh.visible = false;
  return mesh;
}
