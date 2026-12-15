// Boot sequence. The preloader (markup in index.html, so it shows before
// any JS) stays up until the 3D DNA, the fonts and the first-screen image
// are in. Then it lifts and the hero intro starts (see onReady).
import { DESKTOP } from './registry';

const MODEL = { url: '/models/apricot-lod.glb', bytes: 70164, face: -Math.PI / 2, tint: [1, 0.68, 0.42] };
const MIN_MS = 800; // no flash on a warm cache
const MAX_MS = 20000; // never trap the visitor behind a slow download

let ready = false;
const waiting = [];

export function onReady(cb) {
  if (ready) {
    cb();
    return () => {};
  }
  waiting.push(cb);
  return () => {
    const i = waiting.indexOf(cb);
    if (i >= 0) waiting.splice(i, 1);
  };
}
export const isReady = () => ready;

// dnaReady() resolves with { createDna(canvas) } or null (small screens,
// no WebGL, load error): then the photo of the DNA stays.
let resolveDna;
const dnaPromise = new Promise((r) => (resolveDna = r));
export const dnaReady = () => dnaPromise;

function release() {
  if (ready) return;
  ready = true;
  document.documentElement.classList.remove('is-loading');
  waiting.splice(0).forEach((cb) => cb());
}

async function fetchWithProgress(url, fallbackTotal, onProgress) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url}: HTTP ${res.status}`);
  const total = Number(res.headers.get('content-length')) || fallbackTotal;
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress(Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out.buffer;
}

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img.decode ? img.decode() : new Promise((res, rej) => ((img.onload = res), (img.onerror = rej)));
}

export function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

export function boot() {
  const el = document.getElementById('preloader');
  const num = document.getElementById('pl-num');
  const bar = document.getElementById('pl-bar');
  const want3d = window.matchMedia(DESKTOP).matches && hasWebGL();

  const part = { model: want3d ? 0 : 1, rest: 0 };
  const progress = () => part.model * 0.75 + part.rest * 0.25;

  const restTasks = [document.fonts ? document.fonts.ready : Promise.resolve()];
  if (!want3d) restTasks.push(loadImage('/img/dna.webp'));
  let restDone = 0;
  const rest = restTasks.map((p) =>
    Promise.resolve(p)
      .catch(() => {})
      .then(() => (part.rest = ++restDone / restTasks.length)),
  );

  let model = Promise.resolve();
  if (want3d) {
    const lib = import('./model3d.js');
    model = Promise.all([lib, fetchWithProgress(MODEL.url, MODEL.bytes, (p) => (part.model = p))])
      .then(async ([m, buffer]) => {
        const apricot = await m.loadModel(buffer, MODEL);
        resolveDna({ createDna: (canvas) => m.createDna(canvas, apricot) });
      })
      .catch((err) => {
        console.warn('3D DNA unavailable, keeping the photo.', err);
        resolveDna(null);
      })
      .finally(() => (part.model = 1));
  } else {
    resolveDna(null);
  }

  let finished = false;
  Promise.race([
    Promise.all([model, ...rest, new Promise((r) => setTimeout(r, MIN_MS))]),
    new Promise((r) => setTimeout(r, MAX_MS)),
  ]).then(() => {
    part.model = part.rest = 1;
    finished = true;
  });

  if (!el) {
    const wait = () => (finished ? release() : requestAnimationFrame(wait));
    wait();
    return;
  }

  let shown = 0;
  const frame = () => {
    const target = progress();
    shown += (target - shown) * 0.14;
    if (target - shown < 0.003) shown = target;
    const pct = Math.round(shown * 100);
    if (num.textContent !== String(pct)) num.textContent = pct;
    bar.style.transform = `scaleX(${shown.toFixed(4)})`;
    el.setAttribute('aria-valuenow', pct);
    if (finished && shown >= 1) {
      setTimeout(lift, 160);
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  function lift() {
    el.classList.add('is-out');
    setTimeout(release, 220);
    setTimeout(() => el.remove(), 1500);
  }
}
