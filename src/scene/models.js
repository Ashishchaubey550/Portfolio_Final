import * as THREE from 'three';
import { SCREEN } from './ribbon';

const BLUE = '#1313B0';

// A photo studio for the metal to reflect: soft boxes against a grey room
export function studioLight(renderer) {
  const room = new THREE.Scene();
  const wall = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: new THREE.Color(0.5, 0.52, 0.58) }));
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
  box(0, -12, 0, 24, 24, 0.3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.015);
  pmrem.dispose();
  room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return target;
}

// A lit display with rounded corners. "ink" shows it in blue and white until it faces the visitor.
function display(texture, w, h, radius) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.ShaderMaterial({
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

function rounded(w, h, r) {
  const edge = new THREE.Shape();
  edge.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  edge.absarc(r - w / 2, h / 2 - r, r, Math.PI / 2, Math.PI);
  edge.absarc(r - w / 2, r - h / 2, r, Math.PI, Math.PI * 1.5);
  edge.absarc(w / 2 - r, r - h / 2, r, Math.PI * 1.5, Math.PI * 2);
  return edge;
}

// Glass over a display: adds the studio's reflections and nothing else
const shine = (w, h, r) => new THREE.Mesh(
  new THREE.ShapeGeometry(rounded(w, h, r), 16),
  new THREE.MeshStandardMaterial({ color: '#000000', roughness: 0.07, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }),
);

// The projects' screens, one on each side of the ribbon when it lies flat
export function buildScreens(front, back) {
  const group = new THREE.Group();
  const materials = [front, back].map((texture, i) => {
    const side = new THREE.Group();
    side.rotation.y = i * Math.PI;
    const screen = display(texture, SCREEN.width, SCREEN.height, 0.06);
    screen.position.z = SCREEN.depth + 0.004;
    const glass = shine(SCREEN.width, SCREEN.height, 0.06);
    glass.position.z = SCREEN.depth + 0.008;
    side.add(screen, glass);
    group.add(side);
    return screen.material;
  });
  return { group, materials };
}

// The same site on a phone: a thin slab cut from the same material as the ribbon
export function buildPhone(texture) {
  const group = new THREE.Group();
  const [w, h, r, bevel] = [0.668, 1.381, 0.11, 0.018];
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r - bevel), { depth: 0.03, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 }),
    new THREE.MeshPhysicalMaterial({ color: '#E8EAEF', roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.28 }),
  );
  body.position.z = -0.015;
  const screen = display(texture, 0.612, 1.325, 0.082);
  screen.position.z = 0.0375;
  const glass = shine(0.612, 1.325, 0.082);
  glass.position.z = 0.041;
  group.add(body, screen, glass);
  return { group };
}
