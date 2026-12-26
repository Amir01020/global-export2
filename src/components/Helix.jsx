import { bowlTransition } from '../lib/pour';
import { Startup } from '../lib/startup';
import { useContext, useEffect, useRef, useState } from 'react';

// Lightweight silhouettes for devices that cannot create a WebGL context.
const fruits = [
  ['#de742c', 'M-15-2Q-12-14-2-11Q14-13 15 0Q13 12 0 11Q-15 13-15-2', 'M-9 2Q-7-9 3-6T8 5'],
  ['#4f3343', 'M-12-6Q-5-13 7-9Q16-6 12 4Q8 13-6 9Q-16 7-12-6', 'M-8-3Q-3-6 8-4M-7 4Q3 0 7 3'],
  ['#dda438', 'M-9 3Q-12-7 0-6Q9-8 10-1Q12 5 4 6Q-5 8-9 3', 'M-7 1Q-4-3 6-2'],
  ['#bc8a4b', 'M-14 3Q-12-5-4-7L0-14L2-8Q15-5 14 3Q14 11 0 11Q-15 11-14 3', 'M-3-5Q-9 1-7 7M1-5Q6 0 5 7'],
];
function Fruit({ i, x }) {
  const [color, outline, grooves] = fruits[i % fruits.length];
  return <g transform={`translate(${x} 0) rotate(${i * 47})`}>
    <path d={outline} fill={color} />
    <path d={grooves} fill="none" stroke="#fff8cd" strokeWidth="2" opacity=".4" />
  </g>;
}

export default function Helix({ reduced, macro = false }) {
  const startup = useContext(Startup);
  const ref = useRef(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const section = canvas.parentElement.parentElement;
    const story = macro ? section : section.querySelector('#about');
    let pour, scene, frame, disposed = false, visible = false;
    let last = 0, elapsed = 0, x = 0, y = 0, tx = 0, ty = 0;
    const pointer = e => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    };
    const paint = now => {
      if (!scene || !visible) return;
      if (!reduced) frame = requestAnimationFrame(paint);
      if (now - last < 15 && !reduced) return;
      elapsed += Math.min(60, now - last) * 0.001;
      last = now;
      const state = pour?.sample();
      if (state?.flow >= 1) return;
      const rect = story.getBoundingClientRect();
      const progress = (innerHeight - rect.top) / (rect.height + innerHeight);
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      scene.draw(reduced ? 0 : elapsed, reduced ? 0.4 : progress, x, y, state || {flow:0, center:0, rimY:0, diameter:1});
    };
    const resize = new ResizeObserver(() => {
      scene?.resize();
      if (reduced) paint(0);
    });
    const monitor = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) paint(performance.now());
    });
    const load = async () => {
      const asset = macro ? 'macro' : 'dna';
      try {
        const { createHelix } = await import('../lib/helix');
        if (disposed) return;
        startup.report(asset, .14);
        scene = await createHelix(canvas, macro);
        if (disposed) {
          scene.dispose();
          return;
        }
        // Warm up textures and shaders on the actual canvas before revealing the page.
        scene.draw(0, .4, 0, 0, { flow: 0, center: 0, rimY: 0, diameter: 1 });
        if (!macro && !reduced) pour = bowlTransition(section,canvas);
        resize.observe(canvas);
        monitor.observe(canvas);
        if (!reduced) window.addEventListener('pointermove', pointer);
      } catch {
        if (!disposed) setFallback(true);
      } finally {
        if (!disposed) startup.report(asset);
      }
    };
    load();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      monitor.disconnect();
      resize.disconnect();
      window.removeEventListener('pointermove', pointer);
      pour?.dispose();
      scene?.dispose();
    };
  }, [reduced, macro, startup]);
  if (fallback) return (
    <div className="helix still" aria-hidden="true">
      {!macro && <svg viewBox="-160 -310 320 620" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 31 }, (_, i) => {
          const x = 112 * Math.sin(i * .34);
          return (
            <g key={i} transform={'translate(0 ' + (i * 22 - 330) + ')'}>
              <path d={'M' + x + ',0H' + -x} stroke="#95ab9d" strokeWidth="2" />
              <Fruit x={x} i={i} />
              <Fruit x={-x} i={i + 3} />
            </g>
          );
        })}
      </svg>}
    </div>
  );
  return <div className="helix" aria-hidden="true"><canvas ref={ref} /></div>;
}
