import { Startup } from '../lib/startup';
import { useContext, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Rotate3d } from 'lucide-react';
import { PORTS } from '../data/content';

const CARD_MS = 4000; // the card changes on its own this often
const HOLD_MS = 9000; // a port the visitor picked stays this long

const coarse = () => window.matchMedia('(pointer: coarse)').matches;

// Warm up the globe during startup. Routes draw when it enters the screen;
// the port card cycles every 4 s and its route lights up. The globe can be
// dragged around; a port (its marker or its bar on the card) can be picked.
export default function Globe({ru, reduced}) {
  const startup = useContext(Startup);
  const box = useRef(null);
  const canvas = useRef(null);
  const tag = useRef(null);
  const api = useRef(null);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(0); // > 0 while a picked port stays
  const [inView, setInView] = useState(false);
  const [on, setOn] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [used, setUsed] = useState(false); // the hint goes once the globe was touched
  const [touch] = useState(coarse);

  const select = (i) => {
    setActive(i);
    setHold((h) => h + 1);
    api.current?.focus(i);
  };
  const selectRef = useRef(select);
  selectRef.current = select;

  useEffect(() => {
    let alive = true;
    let globe = null;
    let visible = false;
    let ro = null;
    let entered = false;
    const el = box.current;
    const cv = canvas.current;

    const tick = (_, dt) => {
      if (!globe || !visible) return;
      globe.render(dt, { still: reduced });
      const l = globe.label();
      const a = Math.max(0, Math.min(1, (l.facing - 0.12) / 0.2));
      tag.current.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`;
      tag.current.style.opacity = a.toFixed(3);
    };

    const start = () =>
      import('../lib/globe3d.js').then(({ createGlobe }) => {
        if (!alive) return;
        if (!cv.getContext('webgl2', { alpha: true, antialias: true })) {
          setFallback(true);
          return;
        }
        globe = createGlobe(cv, { ports: PORTS });
        globe.render(0, { still: true });
        api.current = globe;

        ro = new ResizeObserver(() => globe.resize());
        ro.observe(cv);
        gsap.ticker.add(tick);
        setOn(true);
        if (entered) globe.draw();
      }).catch(() => {
        if (alive) setFallback(true);
      }).finally(() => {
        if (alive) startup.report('globe');
      });

    start();
    const vis = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px 0px' });
    vis.observe(el);
    const enter = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        enter.disconnect();
        entered = true;
        globe?.draw();
      },
      { threshold: 0.45 },
    );
    enter.observe(el);

    // ---- drag to turn, click a marker to pick its port ----
    let down = null;
    const at = (e) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const onDown = (e) => {
      if (!globe || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const [x, y] = at(e);
      const hit = globe.pick(x, y);
      if (hit < 0 && !globe.over(x, y)) return;
      if (e.pointerType === 'mouse') e.preventDefault(); // no text selection
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false, hit, touch: e.pointerType !== 'mouse' };
      cv.setPointerCapture(e.pointerId);
      globe.grab();
      cv.style.cursor = 'grabbing';
      setUsed(true);
    };
    const onMove = (e) => {
      if (!globe) return;
      if (down) {
        if (e.pointerId !== down.id) return;
        const now = performance.now();
        const dx = e.clientX - down.lx;
        const dy = e.clientY - down.ly;
        down.lx = e.clientX;
        down.ly = e.clientY;
        if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) down.moved = true;
        // on touch the page keeps vertical swipes: only turn sideways
        if (down.moved) globe.drag(dx, down.touch ? 0 : dy, now - down.t);
        down.t = now;
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const [x, y] = at(e);
      const hit = globe.pick(x, y);
      globe.hover(hit);
      cv.style.cursor = hit >= 0 ? 'pointer' : globe.over(x, y) ? 'grab' : '';
    };
    const onUp = (e) => {
      if (!down || e.pointerId !== down.id) return;
      const { moved, hit } = down;
      down = null;
      globe.release();
      cv.style.cursor = hit >= 0 ? 'pointer' : 'grab';
      if (!moved && hit >= 0) selectRef.current(hit);
    };
    const onCancel = () => {
      if (!down) return;
      down = null;
      globe.release();
      cv.style.cursor = '';
    };
    const onLeave = () => {
      if (!down) globe?.hover(-1);
    };
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onCancel);
    cv.addEventListener('pointerleave', onLeave);

    return () => {
      alive = false;
      vis.disconnect();
      enter.disconnect();
      ro?.disconnect();
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointercancel', onCancel);
      cv.removeEventListener('pointerleave', onLeave);
      gsap.ticker.remove(tick);
      globe?.dispose();
      globe = null;
      api.current = null;
    };
  }, [reduced, startup]);

  useEffect(() => {
    api.current?.setActive(active);
  }, [active]);

  // the card changes on its own while the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || !inView || reduced) return undefined;
    const t = setTimeout(
      () => {
        setHold(0);
        setActive((a) => (a + 1) % PORTS.length);
      },
      hold ? HOLD_MS : CARD_MS,
    );
    return () => clearTimeout(t);
  }, [active, hold, inView, reduced, on]);

  const names = ['Роттердам', 'Рига', 'Мерсин', 'Джебель-Али', 'Нава-Шева', 'Шанхай'];
  return (
    <div className={'globe' + (fallback ? ' still' : '')} ref={box}>
      <canvas className="globe__cv" ref={canvas} aria-hidden="true" />
      <div className="globe__tag" ref={tag} aria-hidden="true">
        <span>{ru ? 'Ташкент' : 'Tashkent'}</span>
      </div>
      {!used && on && <p className="hint">
        <Rotate3d size={18} />
        {ru ? 'Поверните глобус' : touch ? 'Swipe to rotate' : 'Drag to rotate'}
      </p>}
      <div className="ports">
        {fallback ? PORTS.map(({ name }, i) => <span key={name}>{ru ? names[i] : name}</span>) : PORTS.map(({ name }, i) => (
          <button key={name} aria-pressed={i === active} onClick={() => select(i)}>{ru ? names[i] : name.replace('Port of ', '')}</button>
        ))}
      </div>
    </div>
  );
}
