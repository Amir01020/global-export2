import { gsap } from 'gsap';
import { runtime } from './registry';
import { pointer, trackPointer } from './pointer';

// Drifting dust and pollen over the section backgrounds: a 2D canvas per
// section, drawn only while it is on screen. Motes rise slowly in warm
// air, twinkle, lag behind the scroll by their depth and step aside from
// the cursor.

const fields = new Set();
let started = false;
let sprites = null;

function sprite(rgb, soft) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (soft) {
    // bokeh: a soft disc
    r.addColorStop(0, `rgba(${rgb},0.9)`);
    r.addColorStop(0.55, `rgba(${rgb},0.55)`);
    r.addColorStop(0.8, `rgba(${rgb},0.18)`);
    r.addColorStop(1, `rgba(${rgb},0)`);
  } else {
    // a bright point with a glow
    r.addColorStop(0, `rgba(${rgb},1)`);
    r.addColorStop(0.12, `rgba(${rgb},0.9)`);
    r.addColorStop(0.3, `rgba(${rgb},0.25)`);
    r.addColorStop(1, `rgba(${rgb},0)`);
  }
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return c;
}

function makeSprites() {
  const warm = '255,214,150';
  const cool = '196,218,255';
  return { warm: sprite(warm, false), cool: sprite(cool, false), warmSoft: sprite(warm, true), coolSoft: sprite(cool, true) };
}

function seed(f) {
  const { w, h } = f;
  const small = w < 821;
  const area = w * h;
  const motes = Math.round(area / (small ? 26000 : 15000));
  const bokeh = Math.round(area / (small ? 320000 : 170000));
  f.parts = [];
  for (let i = 0; i < motes + bokeh; i++) {
    const soft = i >= motes;
    const z = soft ? 0.7 + Math.random() * 0.3 : Math.random() ** 1.6; // most motes far away
    const warm = Math.random() < 0.62;
    f.parts.push({
      x: Math.random() * w,
      y: Math.random() * h,
      z,
      size: soft ? 30 + Math.random() * 64 : 6 + z * 16,
      alpha: soft ? 0.07 + Math.random() * 0.09 : 0.3 + z * 0.55,
      img: soft ? (warm ? 'warmSoft' : 'coolSoft') : warm ? 'warm' : 'cool',
      rise: (soft ? 3 : 4) + z * 14, // px/s
      sway: 5 + z * 12,
      ph: Math.random() * Math.PI * 2,
      tw: 0.6 + Math.random() * 1.6,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
    });
  }
}

function resize(f) {
  const w = f.canvas.clientWidth;
  const h = f.canvas.clientHeight;
  if (!w || !h) return;
  const tall = h > window.innerHeight * 1.6;
  const dpr = Math.min(window.devicePixelRatio || 1, tall ? 1 : 2);
  const scaleX = f.w ? w / f.w : 1;
  const scaleY = f.h ? h / f.h : 1;
  f.w = w;
  f.h = h;
  f.dpr = dpr;
  f.canvas.width = Math.round(w * dpr);
  f.canvas.height = Math.round(h * dpr);
  if (!f.parts) seed(f);
  else
    f.parts.forEach((p) => {
      p.x *= scaleX;
      p.y *= scaleY;
    });
  f.dirty = true;
}

function draw(f, t, dt, scrollV) {
  const { ctx, w, h, dpr } = f;
  const still = runtime.reduced;
  const s = Math.min(dt, 50) / 1000;
  let mx = -1e5;
  let my = -1e5;
  if (pointer.active && !still) {
    const r = f.canvas.getBoundingClientRect();
    mx = pointer.x - r.left;
    my = pointer.y - r.top;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  const pad = 60;
  for (const p of f.parts) {
    if (!still) {
      p.y -= p.rise * s;
      p.x += Math.sin(t * 0.25 + p.ph) * p.sway * s;
      // near motes slip against the scroll, far ones barely: depth
      p.y -= scrollV * (p.z - 0.35) * 0.35;
      if (p.y < -pad) p.y += h + pad * 2;
      else if (p.y > h + pad) p.y -= h + pad * 2;
      if (p.x < -pad) p.x += w + pad * 2;
      else if (p.x > w + pad) p.x -= w + pad * 2;

      // step aside from the cursor, drift back
      const ex = p.x + p.dx - mx;
      const ey = p.y + p.dy - my;
      const d2 = ex * ex + ey * ey;
      const R = 150;
      if (d2 < R * R) {
        const d = Math.sqrt(d2) || 1;
        const k = (1 - d / R) ** 2 * (0.4 + p.z) * 2.2;
        p.vx += (ex / d) * k;
        p.vy += (ey / d) * k;
      }
      p.vx = (p.vx - p.dx * 0.02) * 0.9;
      p.vy = (p.vy - p.dy * 0.02) * 0.9;
      p.dx += p.vx;
      p.dy += p.vy;
    }
    const a = p.alpha * (0.6 + 0.4 * Math.sin(t * p.tw + p.ph));
    if (a <= 0.003) continue;
    ctx.globalAlpha = a;
    const size = p.size;
    ctx.drawImage(sprites[p.img], p.x + p.dx - size / 2, p.y + p.dy - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}

function tick(time, dt) {
  const v = runtime.lenis ? runtime.lenis.velocity || 0 : 0;
  const scrollV = Math.max(-60, Math.min(60, v));
  for (const f of fields) {
    if (!f.visible || !f.w) continue;
    if (runtime.reduced && !f.dirty) continue;
    f.dirty = false;
    draw(f, time, dt, scrollV);
  }
}

export function addDust(canvas) {
  if (!canvas || typeof window === 'undefined') return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  sprites ??= makeSprites();
  trackPointer();
  const f = { canvas, ctx, w: 0, h: 0, dpr: 1, parts: null, visible: false, dirty: true };
  fields.add(f);
  const ro = new ResizeObserver(() => resize(f));
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    f.visible = e.isIntersecting;
    f.dirty = true;
  }, { rootMargin: '100px' });
  io.observe(canvas);
  if (!started) {
    started = true;
    gsap.ticker.add(tick);
  }
  return () => {
    ro.disconnect();
    io.disconnect();
    fields.delete(f);
  };
}
