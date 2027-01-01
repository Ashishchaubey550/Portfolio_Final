import * as THREE from 'three';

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

function rounded(w, h, r) {
  const edge = new THREE.Shape();
  edge.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  edge.absarc(r - w / 2, h / 2 - r, r, Math.PI / 2, Math.PI);
  edge.absarc(r - w / 2, r - h / 2, r, Math.PI, Math.PI * 1.5);
  edge.absarc(w / 2 - r, r - h / 2, r, Math.PI * 1.5, Math.PI * 2);
  return edge;
}

// What a device shows. "over" is a second picture that wipes away from left to right (the sketch).
// "dim" fades a device into the plum when it waits in the queue.
function display(texture, w, h, radius) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.ShaderMaterial({
      uniforms: {
        map: { value: texture },
        over: { value: null },
        wipe: { value: 1 },
        dim: { value: 0 },
        size: { value: new THREE.Vector3(w, h, radius) },
        deep: { value: new THREE.Color().setStyle('#3B1030', THREE.LinearSRGBColorSpace) },
      },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D map,over;uniform vec3 size,deep;uniform float wipe,dim;
void main(){
  vec2 q=abs(v-.5)*size.xy-size.xy*.5+size.z;
  float edge=length(max(q,0.))-size.z;
  if(edge>0.)discard;
  vec3 c=v.x<wipe?texture2D(map,v).rgb:texture2D(over,v).rgb;
  gl_FragColor=vec4(mix(c,deep,dim),1.);
}`,
    }),
  );
}

// One soft shadow, stretched under every device. It falls on whatever is behind.
function shadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.shadowColor = 'rgba(43,10,35,1)';
  ctx.shadowBlur = 52;
  ctx.shadowOffsetX = 400;
  ctx.fillRect(56 - 400, 56, 144, 144);
  return new THREE.CanvasTexture(canvas);
}

// A slim device with rounded corners: metal edge, thin black border, picture, glass. Its picture is "w" by "h".
export function createMaker() {
  const metal = new THREE.MeshStandardMaterial({ color: '#CFC9CC', metalness: 1, roughness: 0.3 });
  const border = new THREE.MeshStandardMaterial({ color: '#0C070B', roughness: 0.3 });
  const reflection = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 0.08, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
  const shadow = shadowTexture();

  const make = (texture, w, h, { radius, bezel, depth }) => {
    const group = new THREE.Group();
    const bevel = depth * 0.34;
    const [ow, oh, or] = [w + bezel * 2, h + bezel * 2, radius + bezel];
    const rim = bevel * 1.1;
    const body = new THREE.Mesh(
      new THREE.ExtrudeGeometry(rounded(ow, oh, or), { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 }),
      metal,
    );
    body.position.z = -depth + bevel;
    const black = new THREE.Mesh(new THREE.ShapeGeometry(rounded(ow - rim * 0.2, oh - rim * 0.2, or), 12), border);
    black.position.z = 0.0015;
    const picture = display(texture, w, h, radius);
    picture.position.z = 0.003;
    const glass = new THREE.Mesh(new THREE.ShapeGeometry(rounded(ow - rim * 0.2, oh - rim * 0.2, or), 12), reflection);
    glass.position.z = 0.0045;
    // The shadow picture has a border of 56 in 256, so it is made larger than the device by that much
    const under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false }));
    under.scale.set((ow * 256) / 144 * 0.94, (oh * 256) / 144 * 0.94, 1);
    under.position.set(0.03, -0.09, -depth - 0.07);
    under.renderOrder = -1;
    group.add(under, body, black, picture, glass);
    return { group, body: picture, looks: picture.material.uniforms, shadow: under.material };
  };
  return {
    screen: (texture) => make(texture, 1.6, 1, { radius: 0.035, bezel: 0.023, depth: 0.045 }),
    phone: (texture) => make(texture, 0.34, 0.736, { radius: 0.045, bezel: 0.014, depth: 0.045 }),
    dispose: () => shadow.dispose(),
  };
}
