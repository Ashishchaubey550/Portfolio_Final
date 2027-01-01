/* eslint-disable react/prop-types */
import { useEffect, useRef } from 'react';
import { calm } from '../hooks/media';

const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform vec2 m,s;uniform float t,k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
  vec2 d=(v-m)*vec2(1.6,1.);float pull=exp(-dot(d,d)*14.);
  vec2 o=s*pull*(.7+.6*n(v*9.+k));
  float edge=n(v*4.+k*.3)*.35+v.x*.65;
  float mixv=smoothstep(edge-.12,edge+.12,t*1.24-.12);
  float heat=mixv*(1.-mixv)*4.;
  o+=(vec2(n(v*6.+k),n(v*6.-k))-.5)*heat*.16;
  float c=length(s)*pull*.16+heat*.02;
  vec2 u=v-o;
  vec3 x=vec3(texture2D(a,u+vec2(c,0.)).r,texture2D(a,u).g,texture2D(a,u-vec2(c,0.)).b);
  vec3 y=vec3(texture2D(b,u+vec2(c,0.)).r,texture2D(b,u).g,texture2D(b,u-vec2(c,0.)).b);
  gl_FragColor=vec4(mix(x,y,mixv),1.);
}`;

// Screens that ripple under the cursor and melt into each other. Draws only while something is moving.
// The plain image underneath is what shows without WebGL or with reduced motion.
function LiquidScreens({ screens, active, title }) {
  const ref = useRef(null);
  const show = useRef(null);

  useEffect(() => {
    if (calm()) return undefined;
    const canvas = ref.current.querySelector('canvas');
    const gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return undefined;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(program, 'p'));
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const at = (name) => gl.getUniformLocation(program, name);
    const u = { m: at('m'), s: at('s'), t: at('t'), k: at('k') };
    gl.uniform1i(at('a'), 0);
    gl.uniform1i(at('b'), 1);

    const textures = [];
    let from = 0; let to = 0; let progress = 1; let raf = 0; let last = 0;
    const mouse = { x: 0.5, y: 0.5, sx: 0, sy: 0 };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      progress = Math.min(1, progress + dt / 1.1);
      mouse.sx *= 0.93; mouse.sy *= 0.93;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures[from]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, textures[to]);
      gl.uniform2f(u.m, mouse.x, mouse.y);
      gl.uniform2f(u.s, mouse.sx, mouse.sy);
      gl.uniform1f(u.t, progress);
      gl.uniform1f(u.k, (now / 1000) % 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const moving = progress < 1 || Math.abs(mouse.sx) + Math.abs(mouse.sy) > 0.0006;
      raf = moving ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf || !textures[from] || !textures[to]) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      wake();
    };
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const cap = (n) => Math.max(-0.16, Math.min(0.16, n));
      mouse.sx = cap(mouse.sx + (x - mouse.x) * 0.6);
      mouse.sy = cap(mouse.sy + (y - mouse.y) * 0.6);
      mouse.x = x; mouse.y = y;
      wake();
    };
    const enter = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width; mouse.y = (e.clientY - r.top) / r.height;
    };
    const lost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; canvas.style.opacity = 0; };

    // Textures load when the section gets close
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      screens.forEach((s, i) => {
        const img = new Image();
        img.onload = () => {
          const tex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          textures[i] = tex;
          if (i === to) { canvas.style.opacity = 1; wake(); }
        };
        img.src = s.image;
      });
    }, { rootMargin: '100%' });
    near.observe(canvas);
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerenter', enter);
    canvas.addEventListener('webglcontextlost', lost);
    show.current = (i) => {
      if (i === to) return;
      from = to; to = i; progress = 0;
      wake();
    };
    return () => {
      show.current = null;
      cancelAnimationFrame(raf);
      near.disconnect();
      sizes.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerenter', enter);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [screens]);

  useEffect(() => { show.current?.(active); }, [active]);

  return (
    <div className='liquid' ref={ref}>
      <img src={screens[active].image} alt={`${title}, ${screens[active].name.toLowerCase()} screen`} loading='lazy' width='1440' height='900' />
      <canvas aria-hidden='true' />
    </div>
  );
}

export default LiquidScreens;
