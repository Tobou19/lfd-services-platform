'use client';
import { useEffect, useRef } from 'react';

const N = 16, SEG = 12; // feuilles, segments par feuille
const VERT = `attribute vec2 p;uniform float t,r;uniform vec4 s;uniform vec3 c;varying vec3 vC;varying float vA;
void main(){float w=s.w,y=p.y*2.-1.,h=pow(sin(3.14159*p.y),.75)*.42*p.x;
vec3 v=vec3(h,y,.35*h*h*2.+.22*y*y);vec3 n=normalize(vec3(-.9*p.x,-.44*y,1.));
float a=t*(.25+.2*fract(w*7.))+w*40.,b=t*(.18+.15*fract(w*13.))+w*17.;
mat3 X=mat3(1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)),Z=mat3(cos(b),sin(b),0,-sin(b),cos(b),0,0,0,1);
v=X*Z*v*s.z;n=X*Z*n;float f=fract(w+t*.018*(1.+fract(w*5.)));
vec3 o=vec3(s.x+.12*sin(t*.4+w*30.),1.5-3.*f,s.y);v+=o;float d=3.2-v.z;
gl_Position=vec4(v.x*3.2/r,v.y*3.2,v.z*.1,d);
float l=abs(dot(n,normalize(vec3(.4,.7,.6))));vC=c*(.35+.75*l)+pow(l,14.)*.25-.05;vA=smoothstep(0.,.12,f)*smoothstep(1.,.88,f);}`;
const FRAG = `precision mediump float;varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC*vA,vA);}`;

/** Feuilles en 3D (WebGL natif, sans bibliothèque), derrière le texte et à droite. Réservé aux grands écrans, après le chargement. */
export function Leaves3D() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, net = (navigator as { connection?: { saveData?: boolean } }).connection;
    if (!matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)').matches || net?.saveData || (navigator.hardwareConcurrency ?? 4) < 4) return;
    let raf = 0, seen = false, clock = 0, last = 0, stop = () => {};
    const start = () => {
      const gl = cv.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
      if (!gl) return;
      const pg = gl.createProgram()!;
      for (const [k, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(k)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pg, s); }
      gl.linkProgram(pg);
      if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return;
      gl.useProgram(pg);
      const pts: number[] = [];
      for (let i = 0; i <= SEG; i++) pts.push(-1, i / SEG, 1, i / SEG);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      const u = Object.fromEntries(['t', 'r', 's', 'c'].map((n) => [n, gl.getUniformLocation(pg, n)]));
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const leaves = Array.from({ length: N }, (_, i) => ({ w: (i * 0.618) % 1, z: ((i * 0.37) % 1) * 1.4 - 0.9, x: (i * 0.7549) % 1, s: 0.09 + ((i * 0.47) % 1) * 0.1, c: i % 5 === 0 ? [0.83, 0.68, 0.22] : i % 7 === 0 ? [0.42, 0.24, 0.62] : [0.2, 0.52 + ((i * 0.3) % 1) * 0.16, 0.3] })).sort((a, b) => a.z - b.z);
      const size = () => { const d = Math.min(devicePixelRatio, 1.5); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); };
      const ro = new ResizeObserver(size); ro.observe(cv); size();
      const frame = (now: number) => {
        raf = 0; if (!seen || document.hidden) { last = 0; return; }
        clock += last ? Math.min(now - last, 50) / 1000 : 0; last = now;
        const r = cv.width / cv.height;
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(u.t, clock); gl.uniform1f(u.r, r);
        for (const l of leaves) { gl.uniform4f(u.s, (l.x * 1.7 - 0.85) * r, l.z, l.s, l.w); gl.uniform3f(u.c, l.c[0], l.c[1], l.c[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); }
        raf = requestAnimationFrame(frame);
      };
      const wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); };
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); io.observe(cv);
      document.addEventListener('visibilitychange', wake); cv.dataset.on = '1';
      stop = () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', wake); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
    };
    const wait = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1500));
    let id = 0; const go = () => { id = wait(start) as number; };
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    return () => { removeEventListener('load', go); (window.cancelIdleCallback ?? clearTimeout)(id); stop(); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[42%] opacity-0 transition-opacity duration-1000 data-on:opacity-90 lg:block" />;
}
