import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Rotate3d } from 'lucide-react';
import { PORTS } from '../data/content';
import { hasWebGL } from '../lib/boot';
import { runtime } from '../lib/registry';

const CARD_MS = 4000; // the card changes on its own this often
const HOLD_MS = 9000; // a port the visitor picked stays this long

const coarse = () => window.matchMedia('(pointer: coarse)').matches;

// The globe of the "Global reach" section: three.js is loaded once the
// section comes near. Routes draw themselves when it enters the screen;
// the port card cycles every 4 s and its route lights up. The globe can be
// dragged around; a port (its marker or its bar on the card) can be picked.
export default function Globe() {
  const box = useRef(null);
  const canvas = useRef(null);
  const tag = useRef(null);
  const api = useRef(null);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(0); // > 0 while a picked port stays
  const [inView, setInView] = useState(false);
  const [on, setOn] = useState(false);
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
    if (!hasWebGL()) return undefined;
    let alive = true;
    let globe = null;
    let visible = false;
    let ro = null;
    let entered = false;
    const el = box.current;
    const cv = canvas.current;

    const tick = (_, dt) => {
      if (!globe || !visible) return;
      globe.render(dt, { still: runtime.reduced });
      const l = globe.label();
      const a = Math.max(0, Math.min(1, (l.facing - 0.12) / 0.2));
      tag.current.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`;
      tag.current.style.opacity = a.toFixed(3);
    };

    const start = () =>
      import('../lib/globe3d.js').then(({ createGlobe }) => {
        if (!alive) return;
        globe = createGlobe(cv, { ports: PORTS });
        api.current = globe;
        if (import.meta.env.DEV) window.__globe = globe; // for poking at it from the console
        ro = new ResizeObserver(() => globe.resize());
        ro.observe(cv);
        gsap.ticker.add(tick);
        setOn(true);
        if (entered) globe.draw();
      });

    // load early, draw the routes once the globe is well in view
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: '900px 0px' },
    );
    near.observe(el);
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
      near.disconnect();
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
  }, []);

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
    if (!inView) return undefined;
    const t = setTimeout(
      () => {
        setHold(0);
        setActive((a) => (a + 1) % PORTS.length);
      },
      hold ? HOLD_MS : CARD_MS,
    );
    return () => clearTimeout(t);
  }, [active, hold, inView]);

  const port = PORTS[active];
  return (
    <div className={`globe${on ? ' is-on' : ''}${used ? ' is-used' : ''}`} ref={box}>
      <div className="globe__glow" aria-hidden="true" />
      <canvas className="globe__cv" ref={canvas} aria-hidden="true" />
      <div className="globe__tag" ref={tag} aria-hidden="true">
        <span>
          <i /> Tashkent · HQ
        </span>
      </div>
      <p className="globe__hint" aria-hidden="true">
        <Rotate3d size={16} strokeWidth={2} />
        {touch ? 'Swipe to turn · tap a port' : 'Drag to turn · click a port'}
      </p>
      <div className="port" data-reveal="scale">
        <div className="port__in" key={port.name} aria-live="polite">
          <p className="port__name">{port.name}</p>
          <p className="port__country">{port.country}</p>
          <dl className="port__rows">
            <div>
              <dt>Transit time</dt>
              <dd>{port.transit}</dd>
            </div>
            <div>
              <dt>Route</dt>
              <dd>{port.route}</dd>
            </div>
            <div>
              <dt>Shipments</dt>
              <dd>{port.shipments}</dd>
            </div>
          </dl>
        </div>
        <ol className="port__dots">
          {PORTS.map((p, i) => (
            <li key={p.name}>
              <button type="button" aria-label={`Show the route to ${p.name}`} aria-pressed={i === active} onClick={() => select(i)}>
                {i === active && (
                  <i
                    key={`${active}-${hold}-${inView}`}
                    style={{ animationDuration: `${hold ? HOLD_MS : CARD_MS}ms`, animationPlayState: inView ? 'running' : 'paused' }}
                  />
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
