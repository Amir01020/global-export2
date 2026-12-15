// The hero DNA (three.js): a double helix of dried apricots and raisins,
// all instanced copies of one apricot scan in five tints, like the photo
// in the design. Loaded on demand by boot.js, so three stays out of the
// main bundle.
import {
  Box3,
  BufferAttribute,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  NeutralToneMapping,
  OrthographicCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// The scan's Y axis is the fruit's height; `face` turns it around that
// axis so its best side looks at the camera (+Z), `tint` multiplies the
// albedo. Returns the geometry with the normalisation baked in.
export async function loadModel(buffer, { face = 0, tint } = {}) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(buffer, '');
  const model = gltf.scene;
  if (tint) {
    model.traverse((o) => {
      if (o.isMesh) o.material.color.setRGB(...tint);
    });
  }
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  model.position.sub(box.getCenter(new Vector3()));
  const facing = new Group();
  facing.rotation.y = face;
  facing.add(model);
  const fruit = new Group(); // one unit = the fruit's height
  fruit.scale.setScalar(1 / size.y);
  fruit.add(facing);
  return bake(fruit);
}

function bake(root) {
  root.updateMatrixWorld(true);
  let mesh = null;
  root.traverse((o) => {
    if (!mesh && o.isMesh) mesh = o;
  });
  const geometry = mesh.geometry.clone();
  // quantized attributes (int16/int8) cannot hold transformed values
  for (const [name, attr] of Object.entries(geometry.attributes)) {
    const n = attr.itemSize;
    const out = new Float32Array(attr.count * n);
    for (let i = 0; i < attr.count; i++) {
      out[i * n] = attr.getX(i);
      if (n > 1) out[i * n + 1] = attr.getY(i);
      if (n > 2) out[i * n + 2] = attr.getZ(i);
      if (n > 3) out[i * n + 3] = attr.getW(i);
    }
    geometry.setAttribute(name, new BufferAttribute(out, n));
  }
  geometry.applyMatrix4(mesh.matrixWorld);
  geometry.computeBoundingSphere();
  return { geometry, material: mesh.material };
}

// ---------------------------------------------------------------------------

const PITCH = 1.18; // one full turn, in thicknesses (the photo's)
const RADIUS = 0.21; // strand centre line
const STRAND_STEP = 0.056;
const RUNG_STEP = 0.078;
const RUNG_SPAN = 0.15;
const K = (Math.PI * 2) / PITCH;
const LOCAL_Z = new Vector3(0, 0, 1);
const AXIS_X = new Vector3(1, 0, 0);

function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const STAGGER = 0.55;
const local = (p, d) => clamp01((p - d * STAGGER) / (1 - STAGGER));
const easeOut = (t) => 1 - (1 - t) ** 3;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Raisins: the apricot scan re-coloured. The albedo map's brightness is
// kept (its wrinkles and spots), the hue comes from `rgb`.
function raisin(base, rgb, { rough = 0.42, normal = 3.2, env = 1.7, glow = null, gain = 2.1 } = {}) {
  const m = base.clone();
  m.color = new Color(1, 1, 1);
  m.roughness = rough;
  if (m.normalScale) m.normalScale.set(normal, normal);
  m.envMapIntensity = env;
  if (glow) m.emissive = new Color(...glow); // fakes the light inside a golden raisin
  const uTint = { value: new Color(...rgb) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTint = uTint;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uTint;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        // squared: the wrinkles go deep, the ridges catch the light
        float k = clamp(lum * ${gain.toFixed(2)}, 0.0, 1.8);
        diffuseColor.rgb = uTint * max(pow(k, 2.6), 0.05);`,
      );
  };
  m.customProgramCacheKey = () => `raisin-${gain}`;
  return m;
}

// apricots keep the scan's own colours, a little glossier and more wrinkled
function glossy(base) {
  const m = base.clone();
  m.roughness = 0.42;
  if (m.normalScale) m.normalScale.set(2.6, 2.6);
  m.envMapIntensity = 1.5;
  return m;
}

// frame: where the helix lies in the canvas, in CSS px from its top left:
// centre (cx, cy), axis direction (ux, uy), length and thickness th.
// intro 0 → 1 assembles it, spin turns it around its axis, pointer (the
// mouse in canvas px with its speed per 60 Hz frame) pushes fruit aside.
export function createDna(canvas, apricot) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();

  // warm key from the front left, an orange back light that rims every
  // fruit (the glow behind the helix), a faint blue fill from the left
  const key = new DirectionalLight(0xffe6c8, 2.6);
  key.position.set(-1.3, 1.4, 2);
  const rim = new DirectionalLight(0xff9440, 3.2);
  rim.position.set(1.2, 0.6, -1.6);
  const fill = new DirectionalLight(0x7d8cff, 0.9);
  fill.position.set(-2, -0.4, 0.6);
  const sky = new HemisphereLight(0xffd2a8, 0x1a1030, 0.35);
  scene.add(key, rim, fill, sky);
  // the far side sinks into the dark plum behind the helix
  scene.fog = new Fog(0x2c1a35, 1, 2);

  const base = apricot.material;
  const kinds = {
    apricot: glossy(base),
    golden: raisin(base, [0.78, 0.44, 0.07], { rough: 0.3, env: 2.1, glow: [0.07, 0.025, 0], gain: 2 }),
    red: raisin(base, [0.55, 0.05, 0.08], { rough: 0.3, env: 2.1, glow: [0.025, 0, 0.003], gain: 2 }),
    brown: raisin(base, [0.46, 0.17, 0.05], { rough: 0.32, env: 2, gain: 2 }),
    dark: raisin(base, [0.1, 0.035, 0.06], { rough: 0.26, normal: 3.6, env: 2.6, gain: 2 }),
  };
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

  // ---- placements (helix units) ------------------------------------------
  const rnd = random(20261215);
  const fly = random(11);
  const m = new Matrix4();
  const q = new Quaternion();
  const jitter = new Quaternion();
  const ax = new Vector3();
  const s = new Vector3();
  const p = new Vector3();
  const lists = Object.fromEntries(Object.keys(kinds).map((k) => [k, []]));
  const sign = () => (fly() < 0.5 ? -1 : 1);
  const place = (kind, pos, face, long, size, { turn = 0, wobble = 0.25, stretch = [1, 1, 1], rung = false } = {}) => {
    ax.crossVectors(long, face).normalize();
    m.makeBasis(ax, long, face);
    q.setFromRotationMatrix(m);
    jitter.setFromAxisAngle(LOCAL_Z, turn + (rnd() - 0.5) * wobble);
    q.multiply(jitter);
    const k = size * (0.9 + rnd() * 0.2);
    s.set(k * stretch[0], k * stretch[1], k * stretch[2]);
    const out = new Vector3(0, pos.y, pos.z);
    if (out.lengthSq() < 1e-6) out.set(0, fly() - 0.5, fly() - 0.5);
    lists[kind].push({
      p: pos.clone(),
      q: q.clone(),
      s: s.clone(),
      rung,
      out: out.normalize(),
      reach: 0.6 + fly() * 1.1,
      from: new Vector3(fly() * 2 - 1, fly() * 2 - 1, 0.3 + fly() * 1.3),
      tumble: new Vector3(fly() - 0.5, fly() - 0.5, fly() - 0.5).normalize(),
      turns: (1.5 + fly() * 3) * sign(),
      d0: fly(),
      dp: new Vector3(),
      dv: new Vector3(),
    });
  };

  const half = 1.45; // long enough to run off the hero at both ends
  // Strands: big apricots braided with dark, red and golden raisins
  const STRAND = ['apricot', 'dark', 'red', 'apricot', 'golden', 'dark', 'brown', 'apricot', 'red', 'dark'];
  for (let strand = 0; strand < 2; strand++) {
    let i = strand * 3;
    for (let x = -half; x <= half; x += STRAND_STEP, i++) {
      const phi = K * x + strand * Math.PI;
      const c = Math.cos(phi);
      const sn = Math.sin(phi);
      p.set(x, RADIUS * c, RADIUS * sn);
      const out = new Vector3(0, c, sn);
      const tangent = new Vector3(1, -RADIUS * K * sn, RADIUS * K * c).normalize();
      out.addScaledVector(tangent, -out.dot(tangent)).normalize();
      const kind = STRAND[i % STRAND.length];
      const big = kind === 'apricot';
      if (big) {
        // seen at an angle a dried apricot looks plump; face-on it reads as a ring
        const side = new Vector3().crossVectors(tangent, out);
        const a = (i % 2 ? -1 : 1) * 0.95;
        out.multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
      }
      place(kind, p, out, tangent, big ? 0.18 : 0.15, {
        turn: (i % 2 ? -1 : 1) * 0.35,
        wobble: 0.5,
        stretch: big ? [0.9, 1.15, 1] : [0.78, 1.25, 0.95],
      });
    }
  }
  // Rungs: chains of small raisins laid end to end through the axis
  const RUNG = ['golden', 'golden', 'red', 'golden', 'brown', 'golden', 'red', 'golden'];
  let j = 0;
  for (let x = -half + RUNG_STEP / 2; x <= half; x += RUNG_STEP, j++) {
    const phi = K * x;
    const d = new Vector3(0, Math.cos(phi), Math.sin(phi));
    const e = new Vector3(0, -Math.sin(phi), Math.cos(phi));
    for (let b = 0; b < 5; b++) {
      const t = -RUNG_SPAN + ((b + 0.5) * 2 * RUNG_SPAN) / 5;
      p.set(x, 0, 0).addScaledVector(d, t);
      const kind = RUNG[(j * 3 + b * 5) % RUNG.length];
      p.x += (rnd() - 0.5) * 0.012;
      // the skin faces `face`: alternate it so a rung never shows only cut sides
      const face = (b + j) % 2 ? e.clone().negate() : e;
      place(kind, p, face, d, 0.074, { wobble: 0.9, stretch: [0.74, 1.3, 0.92], rung: true });
    }
  }

  const groups = Object.entries(lists).map(([kind, list]) => {
    const mesh = new InstancedMesh(apricot.geometry, kinds[kind], list.length);
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return { mesh, list };
  });

  // ---- size: world units are CSS pixels, origin at the canvas centre ----
  let W = 0;
  let H = 0;
  let camTh = 0;
  let clock = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camTh = 0;
  };
  resize();

  const C = new Vector3();
  const U = new Vector3();
  const V = new Vector3();
  const qRoot = new Quaternion();
  const qSpin = new Quaternion();
  const qB = new Quaternion();
  const qT = new Quaternion();
  const basis = new Matrix4();
  const home = new Vector3();
  const away = new Vector3();
  const off = new Vector3();
  const quat = new Quaternion();
  const scl = new Vector3();
  const mtx = new Matrix4();

  return {
    resize,
    render({ spin = 0, frame, intro = 1, pointer = null, dt = 16.7 }) {
      if (!W) resize();
      if (!W) return;
      const step = Math.min(dt, 50) / 16.667;
      clock += (step * 16.667) / 1000;
      const th = frame.th;
      C.set(frame.cx - W / 2, H / 2 - frame.cy, 0);
      U.set(frame.ux, -frame.uy, 0).normalize();
      V.set(-U.y, U.x, 0);
      basis.makeBasis(U, V, LOCAL_Z);
      qRoot.setFromRotationMatrix(basis);
      qSpin.setFromAxisAngle(AXIS_X, spin);
      qB.copy(qRoot).multiply(qSpin);

      if (Math.abs(th - camTh) > 0.5) {
        camTh = th;
        const z = th * 4;
        camera.position.set(0, 0, z);
        camera.near = th * 0.5;
        camera.far = th * 8;
        camera.updateProjectionMatrix();
        scene.fog.near = z - th * 0.12;
        scene.fog.far = z + th * 0.8;
      }

      const halfW = W / 2 + th * 0.25;
      const halfH = H / 2 + th * 0.25;
      const pIn = clamp01(intro);
      const hover = Boolean(pointer && pointer.active);
      const px = hover ? pointer.x - W / 2 : 0;
      const py = hover ? H / 2 - pointer.y : 0;
      const pvx = hover ? Math.max(-80, Math.min(80, pointer.vx || 0)) : 0;
      const pvy = hover ? -Math.max(-80, Math.min(80, pointer.vy || 0)) : 0;
      const reach = th * 0.42;
      const reach2 = reach * reach;
      const push = th * 0.22;
      const lift = th * 0.16;
      const keep = Math.pow(0.8, step);

      for (const { mesh, list } of groups) {
        let n = 0;
        for (const it of list) {
          home.copy(it.p).applyQuaternion(qB).multiplyScalar(th).add(C);
          const along = (it.p.x + half) / (2 * half); // 0 at the top end
          // on load: fly in, the top end first
          const fIn = pIn >= 1 ? 0 : 1 - easeOut(local(pIn, clamp01(0.7 * along + 0.22 * it.d0 + (it.rung ? 0.08 : 0))));
          const vis = 1 - smooth(0.55, 1, fIn);
          if (vis < 0.002) continue;

          quat.copy(qB).multiply(it.q);
          let depth = 0;
          away.copy(it.out).applyQuaternion(qB);
          home.addScaledVector(away, th * 0.01 * Math.sin(clock * 1.6 - it.p.x * 5)); // breathing
          if (fIn > 0) {
            off.copy(away).multiplyScalar(it.reach * 1.3).add(it.from).multiplyScalar(th * fIn);
            home.add(off);
            depth += off.z;
            quat.multiply(qT.setFromAxisAngle(it.tumble, it.turns * fIn));
          }

          // the cursor pushes fruit aside, a spring brings them back
          let tx = 0;
          let ty = 0;
          let tz = 0;
          if (hover) {
            const dx = home.x - px;
            const dy = home.y - py;
            const d2 = dx * dx + dy * dy;
            if (d2 < reach2) {
              const d = Math.sqrt(d2) || 1;
              const f = (1 - d / reach) ** 2;
              tx = (dx / d) * f * push;
              ty = (dy / d) * f * push;
              tz = f * lift;
              it.dv.x += pvx * f * 0.22 * step;
              it.dv.y += pvy * f * 0.22 * step;
            }
          }
          const { dp, dv } = it;
          if (tx || ty || tz || dp.x || dp.y || dp.z || dv.x || dv.y || dv.z) {
            dv.x = (dv.x + (tx - dp.x) * 0.1 * step) * keep;
            dv.y = (dv.y + (ty - dp.y) * 0.1 * step) * keep;
            dv.z = (dv.z + (tz - dp.z) * 0.1 * step) * keep;
            dp.addScaledVector(dv, step);
            const still = Math.abs(dp.x) + Math.abs(dp.y) + Math.abs(dp.z) + Math.abs(dv.x) + Math.abs(dv.y) + Math.abs(dv.z);
            if (!tx && !ty && !tz && still < 0.02) {
              dp.set(0, 0, 0);
              dv.set(0, 0, 0);
            }
            home.add(dp);
            depth += dp.z;
            const wob = dp.length() / th;
            if (wob > 0.002) quat.multiply(qT.setFromAxisAngle(it.tumble, wob * 3));
          }

          if (Math.abs(home.x) > halfW || Math.abs(home.y) > halfH) continue;
          const k = th * vis * (1 + Math.max(-0.5, Math.min(1.2, depth / th)) * 0.3);
          scl.copy(it.s).multiplyScalar(k);
          mtx.compose(home, quat, scl);
          mesh.setMatrixAt(n++, mtx);
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
      }
      renderer.render(scene, camera);
    },
    dispose() {
      Object.values(kinds).forEach((mt) => mt.dispose());
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
