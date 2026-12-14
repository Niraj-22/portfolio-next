"use client";

import { useEffect, useRef } from "react";

// A particle sphere that "speaks": thousands of points on a sphere, displaced
// by 3D noise and a speech-like amplitude envelope, drawn with raw WebGL
// (a few KB instead of a 3D library). It follows the pointer, pulses on
// click, and stops rendering whenever it is offscreen.

const VERT = /* glsl */ `
attribute vec3 aPos;
attribute float aSeed;
uniform float uTime;
uniform float uAmp;
uniform float uPulse;
uniform float uScale;
uniform float uPR;
uniform vec2 uRot;
uniform vec2 uFit;
uniform vec2 uOffset;
varying float vMix;
varying float vAlpha;

vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

void main(){
  vec3 p=aPos;
  float shell=step(length(p),1.01);
  float n=snoise(p*1.4+vec3(0.0,uTime*0.22,uTime*0.08));
  float band=sin(p.y*10.0-uTime*3.2)*0.5+0.5;
  float disp=shell*(n*(0.10+uAmp*0.30)+band*uAmp*0.09+uPulse*0.28*snoise(p*3.0+uTime));
  p*=1.0+disp;

  float cy=cos(uRot.x),sy=sin(uRot.x);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
  float cx=cos(uRot.y),sx=sin(uRot.y);
  p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  p*=uScale;

  float z=3.4-p.z;
  vec2 proj=p.xy*1.8/z;
  gl_Position=vec4(proj*uFit+uOffset,0.0,1.0);

  vAlpha=smoothstep(5.2,2.3,z)*(0.35+0.65*aSeed)*mix(0.45,1.0,shell);
  vMix=clamp(0.45+disp*2.4+p.y*0.22,0.0,1.0);
  gl_PointSize=uPR*(1.3+max(disp,0.0)*7.0+aSeed*1.4)*(3.2/z);
}
`;

const FRAG = /* glsl */ `
precision mediump float;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
varying float vMix;
varying float vAlpha;
void main(){
  float d=length(gl_PointCoord-0.5);
  float a=smoothstep(0.5,0.05,d)*vAlpha;
  vec3 col=mix(uC1,uC2,smoothstep(0.15,0.65,vMix));
  col=mix(col,uC3,smoothstep(0.72,1.0,vMix));
  gl_FragColor=vec4(col*a,a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

function buildPoints(count: number) {
  const dust = Math.round(count * 0.12);
  const shell = count - dust;
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  let r = 7;
  const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < shell; i++) {
    const y = 1 - (i / (shell - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    pos.set([Math.cos(th) * rad, y, Math.sin(th) * rad], i * 3);
    seed[i] = rand();
  }
  for (let i = shell; i < count; i++) {
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const rad = Math.sqrt(1 - u * u);
    const d = 1.25 + rand() * 1.1;
    pos.set([Math.cos(th) * rad * d, u * d, Math.sin(th) * rad * d], i * 3);
    seed[i] = rand() * 0.6;
  }
  return { pos, seed };
}

export function VoiceOrb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let stop = () => {};
    let started = false;

    const init = () => {
      if (started) return;
      started = true;
      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });
      if (!gl) return;

      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      const small = matchMedia("(max-width: 820px)").matches;
      const count = small ? 7000 : 16000;
      const { pos, seed } = buildPoints(count);

      const bind = (data: Float32Array, name: string, size: number) => {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };
      bind(pos, "aPos", 3);
      bind(seed, "aSeed", 1);

      const u = (n: string) => gl.getUniformLocation(prog, n);
      const U = {
        time: u("uTime"),
        amp: u("uAmp"),
        pulse: u("uPulse"),
        scale: u("uScale"),
        pr: u("uPR"),
        rot: u("uRot"),
        fit: u("uFit"),
        offset: u("uOffset"),
      };
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);

      // Dark: glowing points added together. Light: deeper inks blended normally.
      const applyTheme = () => {
        const dark = document.documentElement.classList.contains("dark");
        if (dark) {
          gl.uniform3f(u("uC1"), 0.36, 0.38, 0.46);
          gl.uniform3f(u("uC2"), 0.56, 0.64, 1.0);
          gl.uniform3f(u("uC3"), 0.93, 0.94, 1.0);
          gl.blendFunc(gl.ONE, gl.ONE);
        } else {
          gl.uniform3f(u("uC1"), 0.55, 0.56, 0.62);
          gl.uniform3f(u("uC2"), 0.2, 0.32, 0.82);
          gl.uniform3f(u("uC3"), 0.07, 0.07, 0.09);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }
      };
      applyTheme();
      const themeObserver = new MutationObserver(() => {
        applyTheme();
        if (!running) draw(performance.now());
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      const pr = Math.min(window.devicePixelRatio || 1, 1.75);
      let wide = true;
      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        canvas.width = Math.max(1, Math.round(w * pr));
        canvas.height = Math.max(1, Math.round(h * pr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        const aspect = w / h;
        wide = w > 820;
        gl.uniform2f(U.fit, aspect >= 1 ? 1 / aspect : 1, aspect >= 1 ? 1 : aspect);
        gl.uniform1f(U.pr, pr);
      };
      resize();
      const ro = new ResizeObserver(() => {
        resize();
        if (!running) draw(performance.now());
      });
      ro.observe(canvas);

      // Pointer, click and scroll state; all smoothed inside the frame loop.
      let mx = 0;
      let my = 0;
      let energy = 0;
      let pulse = 0;
      let lastX = 0;
      let lastY = 0;
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        energy = Math.min(1, energy + Math.hypot(nx - lastX, ny - lastY) * 4);
        lastX = nx;
        lastY = ny;
        mx = nx;
        my = ny;
      };
      const onDown = (e: PointerEvent) => {
        if (e.target instanceof Element && e.target.closest("a,button")) return;
        pulse = 1;
      };
      addEventListener("pointermove", onMove, { passive: true });
      canvas.parentElement?.addEventListener("pointerdown", onDown, { passive: true });

      let yaw = 0;
      let rx = 0;
      let ry = 0;
      let amp = 0;
      const t0 = performance.now();
      let prev = t0;

      const draw = (now: number) => {
        const t = (now - t0) / 1000;
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;

        // Speech-like envelope: syllables inside words inside phrases.
        const syll = Math.max(0, Math.sin(t * 6.1)) * (0.55 + 0.45 * Math.sin(t * 1.9 + 1));
        const phrase = Math.sin(t * 0.5) > -0.35 ? 1 : 0.12;
        const target = Math.min(1, syll * phrase * 0.85 + energy * 0.6);
        amp += (target - amp) * Math.min(1, dt * 9);
        energy *= Math.pow(0.12, dt);
        pulse *= Math.pow(0.08, dt);

        yaw += dt * 0.14;
        rx += (mx * 0.9 - rx) * Math.min(1, dt * 3);
        ry += (my * 0.6 - ry) * Math.min(1, dt * 3);

        const s = Math.min(1, scrollY / Math.max(1, innerHeight));
        const scale = (wide ? 0.92 : 0.8) * (1 + s * 0.35);
        gl.uniform1f(U.time, t);
        gl.uniform1f(U.amp, amp);
        gl.uniform1f(U.pulse, pulse);
        gl.uniform1f(U.scale, scale);
        gl.uniform2f(U.rot, yaw + rx, ry);
        // Narrow screens: centre the sphere in the top quarter of the viewport.
        const narrowY = 1 - (2 * innerHeight * 0.24) / Math.max(1, canvas.clientHeight);
        gl.uniform2f(U.offset, wide ? 0.42 : 0, (wide ? 0 : narrowY) + s * 0.25);

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
      };

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let raf = 0;
      let running = false;
      const loop = (now: number) => {
        draw(now);
        raf = requestAnimationFrame(loop);
      };
      const play = () => {
        if (running || still) return;
        running = true;
        prev = performance.now();
        raf = requestAnimationFrame(loop);
      };
      const pause = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()));
      io.observe(canvas);
      draw(performance.now() + 1800);
      canvas.classList.add("ready");

      stop = () => {
        pause();
        io.disconnect();
        themeObserver.disconnect();
        ro.disconnect();
        removeEventListener("pointermove", onMove);
        canvas.parentElement?.removeEventListener("pointerdown", onDown);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };

    // Keep the main thread free until the page has painted and settled.
    const idle = () =>
      "requestIdleCallback" in window
        ? requestIdleCallback(init, { timeout: 1200 })
        : setTimeout(init, 300);
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });

    return () => {
      removeEventListener("load", idle);
      stop();
    };
  }, []);

  return <canvas
      ref={ref}
      aria-hidden="true"
      className="orb absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-[1600ms] ease-spring [&.ready]:opacity-100"
    />;
}
