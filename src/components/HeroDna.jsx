import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { dnaReady, onReady } from '../lib/boot';
import { rem, runtime } from '../lib/registry';
import { pointer, trackPointer } from '../lib/pointer';

// The hero DNA. Desktop: the 3D helix of apricots and raisins, turning
// slowly around its axis; scrolling spins it faster and lifts it out of
// the hero quicker than the page (parallax). Elsewhere: the photo.
export default function HeroDna({ hero }) {
  const canvas = useRef(null);
  const photo = useRef(null);

  useEffect(() => {
    let alive = true;
    let dna = null;
    let visible = true;
    let io = null;
    let ro = null;
    let spin = 0.6;
    let boost = 0;
    let lift = 0;
    let top = 0; // the header's height: the hero runs under it
    const measure = () => (top = document.querySelector('.hd')?.offsetHeight || 0);
    measure();
    const motion = { intro: 0 };
    trackPointer();

    // the mouse in canvas px, with its speed per 60 Hz frame
    const mouse = { x: 0, y: 0, vx: 0, vy: 0, active: false };
    let lastX = null;
    let lastY = null;
    const follow = (rect, step) => {
      mouse.active = pointer.active;
      if (!pointer.active) {
        lastX = null;
        return mouse;
      }
      const vx = lastX == null ? 0 : (pointer.x - lastX) / step;
      const vy = lastY == null ? 0 : (pointer.y - lastY) / step;
      mouse.vx += (vx - mouse.vx) * 0.5;
      mouse.vy += (vy - mouse.vy) * 0.5;
      lastX = pointer.x;
      lastY = pointer.y;
      mouse.x = pointer.x - rect.left;
      mouse.y = pointer.y - rect.top;
      return mouse;
    };

    // where the helix lies, in design px (1rem = 10) from the hero's corner
    const frame = { cx: 0, cy: 0, ux: 0.404, uy: 0.915, len: 1, th: 1 };
    const tick = (_, dt) => {
      if (!dna || !visible) return;
      const v = runtime.lenis ? Math.abs(runtime.lenis.velocity || 0) : 0;
      boost += (Math.min(v, 60) - boost) * 0.06;
      const turnsPerMs = runtime.reduced ? 0 : 0.00009 + boost * 0.00004;
      spin += turnsPerMs * Math.min(dt, 50) * Math.PI * 2;
      const r = rem();
      const cv = canvas.current;
      const rect = cv.getBoundingClientRect();
      // the canvas spans the hero; the helix sits on its right
      frame.cx = rect.width - 32.5 * r;
      frame.cy = top + 43 * r - lift * 34 * r;
      frame.th = 54 * r;
      frame.len = 200 * r;
      dna.render({
        spin,
        frame,
        intro: motion.intro,
        pointer: runtime.reduced ? null : follow(rect, Math.min(dt, 50) / 16.667),
        dt,
      });
    };

    const st = { kill() {} };
    dnaReady().then((api) => {
      if (!alive || !api) return;
      const cv = canvas.current;
      dna = api.createDna(cv);
      hero.current.classList.add('is-3d');
      ro = new ResizeObserver(() => {
        measure();
        dna.resize();
      });
      ro.observe(cv);
      io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(cv);
      gsap.ticker.add(tick);
      // assemble once the curtain lifts
      onReady(() => {
        if (runtime.reduced) motion.intro = 1;
        else gsap.to(motion, { intro: 1, duration: 2.8, ease: 'power2.out', delay: 0.15 });
      });
      // parallax: the helix rises faster than the hero scrolls away
      const trig = gsap.to(
        {},
        {
          scrollTrigger: {
            trigger: hero.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => (lift = self.progress),
          },
        },
      );
      st.kill = () => trig.scrollTrigger?.kill();
    });

    // photo fallback drifts up the same way
    const photoTween = gsap.to(photo.current, {
      yPercent: -14,
      ease: 'none',
      scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true },
    });

    return () => {
      alive = false;
      st.kill();
      photoTween.scrollTrigger?.kill();
      photoTween.kill();
      io?.disconnect();
      ro?.disconnect();
      gsap.ticker.remove(tick);
      dna?.dispose();
      hero.current?.classList.remove('is-3d');
    };
  }, [hero]);

  return (
    <>
      <img className="hero__photo" ref={photo} src="/img/dna.webp" alt="" aria-hidden="true" />
      <canvas className="hero__dna" ref={canvas} aria-hidden="true" />
    </>
  );
}
