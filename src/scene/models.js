import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const COLOURS = { silver: '#E8EAEF', blue: '#1313B0', coral: '#FF5A36', white: '#FFFFFF' };
export const W = 3.2;
export const D = 2;
export const H = 0.16;

// Blue picks up a lot of white from the lights, so it starts darker to match the words on the page
const paint = (colour, roughness = 0.38) => new THREE.MeshStandardMaterial(colour === COLOURS.blue
  ? { color: '#0505A4', roughness: 0.5, metalness: 0, envMapIntensity: 0.45 }
  : { color: colour, roughness, metalness: 0 });

function block(w, h, d, material, x, y, z, radius = 0.03) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, h / 2.01, w / 2.01, d / 2.01)), material);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// A screen that is duotone until it faces the visitor, with rounded corners
function screen(texture) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.06, D - 0.06),
    new THREE.ShaderMaterial({
      uniforms: { map: { value: texture }, colour: { value: 0 }, reveal: { value: 0 }, ink: { value: new THREE.Color().setStyle(COLOURS.blue, THREE.LinearSRGBColorSpace) } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D map;uniform float colour,reveal;uniform vec3 ink;
void main(){
  vec2 size=vec2(${(W - 0.06).toFixed(3)},${(D - 0.06).toFixed(3)});
  vec2 q=abs(v-.5)*size-size*.5+.06;
  if(length(max(q,0.))>.06||v.x>reveal)discard;
  vec3 c=texture2D(map,v).rgb;
  float l=dot(c,vec3(.299,.587,.114));
  gl_FragColor=vec4(mix(mix(ink,vec3(1.),l),c,colour),1.);
}`,
    }),
  );
  return mesh;
}

export function buildPage(front, back) {
  const white = paint(COLOURS.white);
  const blue = paint(COLOURS.blue);
  const coral = paint(COLOURS.coral);
  const layer = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.075), white);
  body.castShadow = true;
  body.receiveShadow = true;
  layer.add(body);

  // The little website standing on top: menu, heading, text, button, picture
  const parts = new THREE.Group();
  parts.position.y = H / 2;
  const pieces = [
    block(0.3, 0.07, 0.1, blue, -1.28, 0, -0.8),
    block(0.2, 0.04, 0.06, blue, 0.72, 0, -0.8), block(0.2, 0.04, 0.06, blue, 1.02, 0, -0.8), block(0.2, 0.04, 0.06, blue, 1.32, 0, -0.8),
    block(1.25, 0.15, 0.19, blue, -0.8, 0, -0.33, 0.04), block(0.92, 0.15, 0.19, blue, -0.965, 0, -0.07, 0.04),
    block(1.1, 0.035, 0.05, blue, -0.875, 0, 0.18), block(0.85, 0.035, 0.05, blue, -1, 0, 0.3),
    block(0.62, 0.17, 0.24, coral, -1.115, 0, 0.62, 0.085),
    block(1.3, 0.1, 1.3, blue, 0.78, 0, 0.1, 0.05),
  ];
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.3, 48, 32), coral);
  sun.position.set(0.95, 0.38, -0.12);
  sun.castShadow = true;
  pieces.push(sun, block(0.42, 0.3, 0.42, white, 0.5, 0.1, 0.38, 0.06));
  pieces.forEach((p) => { p.userData.y = p.position.y; parts.add(p); });
  layer.add(parts);

  const top = screen(front);
  top.rotation.x = -Math.PI / 2;
  top.position.y = H / 2 + 0.004;
  const bottom = screen(back);
  bottom.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)));
  bottom.position.y = -H / 2 - 0.004;
  layer.add(top, bottom);
  return { layer, parts, pieces, button: pieces[8], sun, screens: [top.material, bottom.material] };
}

export function buildServer() {
  const blue = paint(COLOURS.blue);
  const layer = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.075), blue);
  body.castShadow = true;
  body.receiveShadow = true;
  layer.add(body);
  const lights = [];
  for (let row = 0; row < 4; row += 1) {
    layer.add(block(2.72, 0.16, 0.34, blue, 0, H / 2, -0.66 + row * 0.44, 0.05));
    for (let i = 0; i < 3; i += 1) {
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 14), new THREE.MeshBasicMaterial({ color: i ? COLOURS.white : COLOURS.coral }));
      light.position.set(1.02 + i * 0.13, H / 2 + 0.16, -0.66 + row * 0.44);
      lights.push(light);
      layer.add(light);
    }
    layer.add(block(1.5, 0.012, 0.03, paint(COLOURS.white), -0.42, H / 2 + 0.16, -0.66 + row * 0.44, 0.005));
  }
  return { layer, lights };
}

export function buildDatabase() {
  const coral = paint(COLOURS.coral);
  const layer = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.075), coral);
  body.castShadow = true;
  body.receiveShadow = true;
  layer.add(body);
  const cols = 15;
  const rows = 9;
  const pegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.066, 0.066, 1, 24), paint(COLOURS.white), cols * rows);
  pegs.castShadow = true;
  pegs.receiveShadow = true;
  layer.add(pegs);
  const matrix = new THREE.Matrix4();
  // Each peg is one saved record; a wave runs through them
  const wave = (time) => {
    for (let i = 0; i < cols * rows; i += 1) {
      const x = ((i % cols) / (cols - 1) - 0.5) * 2.75;
      const z = (Math.floor(i / cols) / (rows - 1) - 0.5) * 1.6;
      const h = 0.11 + 0.1 * (1 + Math.sin(x * 2.1 + z * 1.6 - time * 1.7));
      matrix.makeScale(1, h, 1).setPosition(x, H / 2 + h / 2, z);
      pegs.setMatrixAt(i, matrix);
    }
    pegs.instanceMatrix.needsUpdate = true;
  };
  wave(0);
  return { layer, wave };
}
