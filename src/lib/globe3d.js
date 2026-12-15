// The "Global reach" globe (three.js): land as rows of dots, a faint
// graticule, a green rim light, and dotted routes from Tashkent that draw
// themselves one after another. Turns once a minute.
import {
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import landDots from '../data/land-dots.json';

const DEG = Math.PI / 180;
export const TASHKENT = { lat: 41.3, lon: 69.24 };

function toXYZ(lat, lon, r = 1, out = new Vector3()) {
  const la = lat * DEG;
  const lo = lon * DEG;
  return out.set(Math.cos(la) * Math.sin(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.cos(lo) * r);
}

const FACING = /* glsl */ `
  float facing(vec3 p) {
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 n = normalize(normalMatrix * normalize(p));
    return dot(n, normalize(-mv.xyz));
  }
`;

// sphere body: deep navy, lit from the upper right, green rim on that side
const bodyMaterial = () =>
  new ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 L = normalize(vec3(0.7, 0.55, 0.35));
        float side = clamp(dot(vN, L) * 0.5 + 0.5, 0.0, 1.0);
        float f = 1.0 - max(dot(vN, vV), 0.0);
        vec3 base = mix(vec3(0.045, 0.05, 0.16), vec3(0.08, 0.11, 0.27), side);
        vec3 rim = mix(vec3(0.16, 0.18, 0.5), vec3(0.36, 0.9, 0.58), smoothstep(0.45, 0.9, side));
        float edge = pow(f, 7.0) * 1.3 + pow(f, 2.2) * 0.22;
        vec3 c = base + rim * edge * (0.25 + 1.2 * side);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

const dotsMaterial = (dpr) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSize: { value: 3.2 * dpr } },
    vertexShader: /* glsl */ `
      uniform float uSize; varying float vF;
      ${FACING}
      void main() {
        vF = facing(position);
        gl_PointSize = uSize * (0.45 + 0.55 * max(vF, 0.0));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float vF;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d);
        if (r > 0.5) discard;
        float a = smoothstep(0.5, 0.32, r) * smoothstep(0.0, 0.45, vF);
        gl_FragColor = vec4(0.79, 0.81, 0.96, a * 0.92);
      }`,
  });

// a dotted arc, revealed up to uProg; the head glows
const routeMaterial = (dpr) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uProg: { value: 0 }, uSize: { value: 3.3 * dpr }, uHi: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aT; uniform float uSize; uniform float uProg; uniform float uHi;
      varying float vA; varying float vF;
      ${FACING}
      void main() {
        vF = facing(position);
        float head = smoothstep(0.08, 0.0, abs(uProg - aT)) * step(uProg, 0.999);
        vA = step(aT, uProg) * (0.75 + 0.25 * uHi) + head * 0.5;
        gl_PointSize = uSize * (1.0 + head * 1.2 + uHi * 0.35);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vF;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d);
        if (r > 0.5 || vA < 0.01) discard;
        float a = smoothstep(0.5, 0.25, r) * vA * smoothstep(-0.05, 0.25, vF);
        gl_FragColor = vec4(0.24, 0.86, 0.52, a);
      }`,
  });

// port markers: a dot and a ring that expands when it flashes
const markerMaterial = (dpr) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSize: { value: 34 * dpr } },
    vertexShader: /* glsl */ `
      attribute float aOn; attribute float aRing; attribute float aKind;
      uniform float uSize; varying float vOn; varying float vRing; varying float vKind; varying float vF;
      ${FACING}
      void main() {
        vF = facing(position);
        vOn = aOn; vRing = aRing; vKind = aKind;
        gl_PointSize = uSize * (1.0 + aKind * 0.4);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float vOn; varying float vRing; varying float vKind; varying float vF;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d) * 2.0; // 0 centre, 1 edge
        float core = vKind > 0.5 ? 0.24 : 0.2;
        float dotA = smoothstep(core + 0.05, core, r);
        float ringR = core + 0.1 + vRing * 0.7;
        float ringA = smoothstep(0.07, 0.0, abs(r - ringR)) * (1.0 - vRing) * step(0.001, vRing);
        float glow = smoothstep(0.75, 0.0, r) * 0.25 * vOn;
        vec3 green = vec3(0.24, 0.86, 0.52);
        vec3 col = vKind > 0.5 ? mix(green, vec3(1.0), smoothstep(core * 0.75, 0.0, r)) : green;
        if (vKind > 0.5) dotA = max(dotA, smoothstep(core + 0.17, core + 0.12, r) * 0.9);
        float a = (dotA + ringA + glow) * vOn * smoothstep(0.0, 0.3, vF);
        if (a < 0.01) discard;
        gl_FragColor = vec4(col, min(a, 1.0));
      }`,
  });

function graticule() {
  const pts = [];
  const r = 1.0015;
  const a = new Vector3();
  const b = new Vector3();
  for (let lat = -60; lat <= 80; lat += 20) {
    for (let lon = -180; lon < 180; lon += 4) {
      pts.push(...toXYZ(lat, lon, r, a).toArray(), ...toXYZ(lat, lon + 4, r, b).toArray());
    }
  }
  for (let lon = -180; lon < 180; lon += 20) {
    for (let lat = -80; lat < 80; lat += 4) {
      pts.push(...toXYZ(lat, lon, r, a).toArray(), ...toXYZ(lat + 4, lon, r, b).toArray());
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pts, 3));
  return new LineSegments(g, new LineBasicMaterial({ color: 0x4a52a8, transparent: true, opacity: 0.32, depthWrite: false }));
}

function arc(from, to) {
  const a = toXYZ(from.lat, from.lon);
  const b = toXYZ(to.lat, to.lon);
  const ang = a.angleTo(b);
  const lift = 0.04 + ang * 0.16;
  const n = Math.max(24, Math.round(ang / 0.011));
  const pos = [];
  const ts = [];
  const p = new Vector3();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // slerp a → b, raised in the middle
    const s = Math.sin(ang);
    p.copy(a)
      .multiplyScalar(Math.sin((1 - t) * ang) / s)
      .addScaledVector(b, Math.sin(t * ang) / s)
      .normalize()
      .multiplyScalar(1.004 + lift * Math.sin(Math.PI * t));
    pos.push(p.x, p.y, p.z);
    ts.push(t);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new Float32BufferAttribute(ts, 1));
  return g;
}

// ports: [{ lat, lon }]; view: { lat, lon } the point facing the viewer at start
export function createGlobe(canvas, { ports, view = { lat: 30, lon: 62 }, period = 60 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  const tilt = new Group();
  const spin = new Group();
  tilt.add(spin);
  scene.add(tilt);
  tilt.rotation.x = view.lat * DEG;
  tilt.rotation.z = -0.12; // the axis leans a little, like the design
  const startY = -view.lon * DEG;
  spin.rotation.y = startY;

  const body = new Mesh(new SphereGeometry(1, 96, 64), bodyMaterial());
  spin.add(body, graticule());

  const dots = new BufferGeometry();
  const dp = new Float32Array((landDots.length / 2) * 3);
  const v = new Vector3();
  for (let i = 0; i < landDots.length; i += 2) {
    toXYZ(landDots[i] / 10, landDots[i + 1] / 10, 1.003, v).toArray(dp, (i / 2) * 3);
  }
  dots.setAttribute('position', new Float32BufferAttribute(dp, 3));
  spin.add(new Points(dots, dotsMaterial(dpr)));

  const routes = ports.map((port) => {
    const mat = routeMaterial(dpr);
    const pts = new Points(arc(TASHKENT, port), mat);
    spin.add(pts);
    return mat;
  });

  // markers: Tashkent first, then the ports
  const all = [TASHKENT, ...ports];
  const mg = new BufferGeometry();
  const mp = [];
  all.forEach((c) => mp.push(...toXYZ(c.lat, c.lon, 1.006).toArray()));
  mg.setAttribute('position', new Float32BufferAttribute(mp, 3));
  const on = new Float32Array(all.length);
  const ring = new Float32Array(all.length);
  const kind = new Float32Array(all.length);
  kind[0] = 1;
  on[0] = 1;
  // BufferAttribute keeps these arrays (Float32BufferAttribute would copy)
  mg.setAttribute('aOn', new BufferAttribute(on, 1));
  mg.setAttribute('aRing', new BufferAttribute(ring, 1));
  mg.setAttribute('aKind', new BufferAttribute(kind, 1));
  spin.add(new Points(mg, markerMaterial(dpr)));

  let W = 0;
  let H = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // the sphere's radius takes `fill` of the canvas half height
    const fill = 0.8;
    const half = (camera.fov * DEG) / 2;
    camera.position.set(0, 0, 1 / Math.sin(Math.atan(Math.tan(half) * fill)));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  resize();

  // ---- animation state --------------------------------------------------
  let time = 0;
  let drawStart = -1; // when the routes started drawing
  let active = 0;
  const flash = all.map(() => -10); // time of each marker's flash
  const DUR = 0.8;
  const GAP = 0.15;
  const tmp = new Vector3();
  const label = { x: 0, y: 0, facing: 0 };
  const still0 = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let wasFront = true;

  return {
    resize,
    draw() {
      if (drawStart >= 0) return;
      drawStart = time;
      // turn back so Tashkent is in front while the routes draw
      if (!still0) spin.rotation.y = startY - ((Math.PI * 2) / period) * 3;
    },
    setActive(i) {
      active = i;
      flash[i + 1] = time;
    },
    // where Tashkent is on the canvas (px) and how much it faces us
    label: () => label,
    render(dt, { still = false } = {}) {
      if (!W) resize();
      if (!W) return;
      const s = Math.min(dt, 50) / 1000;
      time += s;
      if (!still) spin.rotation.y += ((Math.PI * 2) / period) * s;

      // Tashkent came round to the front again: draw the routes anew
      const front = label.facing > 0.15;
      if (drawStart >= 0 && front && !wasFront && time - drawStart > 8) {
        drawStart = time;
        for (let i = 1; i < all.length; i++) on[i] = 0;
      }
      wasFront = front;

      routes.forEach((mat, i) => {
        let prog = 0;
        if (drawStart >= 0) prog = still ? 1 : Math.min(1, Math.max(0, (time - drawStart - i * GAP) / DUR));
        // ease out
        mat.uniforms.uProg.value = 1 - (1 - prog) ** 2;
        const hi = i === active ? 1 : 0;
        mat.uniforms.uHi.value += (hi - mat.uniforms.uHi.value) * Math.min(1, s * 6);
        // the port flashes when its route arrives
        if (prog >= 1 && on[i + 1] === 0) {
          on[i + 1] = 1;
          flash[i + 1] = time;
        }
      });
      for (let i = 0; i < all.length; i++) {
        const age = time - flash[i];
        // Tashkent and the active port keep pulsing
        const pulse = i === 0 || i === active + 1 ? ((time * 0.6 + i * 0.3) % 1) : 0;
        ring[i] = age < 1.2 ? age / 1.2 : pulse;
        if (drawStart < 0 && i > 0) on[i] = 0;
      }
      mg.attributes.aOn.needsUpdate = true;
      mg.attributes.aRing.needsUpdate = true;

      // Tashkent on screen, for the HTML label
      toXYZ(TASHKENT.lat, TASHKENT.lon, 1.006, tmp);
      spin.updateMatrixWorld();
      tmp.applyMatrix4(spin.matrixWorld);
      const n = tmp.clone().normalize();
      const toCam = camera.position.clone().sub(tmp).normalize();
      label.facing = n.dot(toCam);
      tmp.project(camera);
      label.x = (tmp.x * 0.5 + 0.5) * W;
      label.y = (-tmp.y * 0.5 + 0.5) * H;

      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
