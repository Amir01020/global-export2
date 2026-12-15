import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { PORTS } from '../data/content';
import { hasWebGL } from '../lib/boot';
import { runtime } from '../lib/registry';

const CARD_MS = 4000;

// The globe of the "Global reach" section: three.js is loaded once the
// section comes near. Routes draw themselves when it enters the screen;
// the port card cycles every 4 s and its route lights up.
export default function Globe() {
  const box = useRef(null);
  const canvas = useRef(null);
  const tag = useRef(null);
  const [active, setActive] = useState(0);
  const [on, setOn] = useState(false);
  const api = useRef(null);

  useEffect(() => {
    if (!hasWebGL()) return undefined;
    let alive = true;
    let globe = null;
    let visible = false;
    let ro = null;
    let entered = false;
    const el = box.current;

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
        globe = createGlobe(canvas.current, { ports: PORTS });
        api.current = globe;
        ro = new ResizeObserver(() => globe.resize());
        ro.observe(canvas.current);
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

    return () => {
      alive = false;
      near.disconnect();
      vis.disconnect();
      enter.disconnect();
      ro?.disconnect();
      gsap.ticker.remove(tick);
      globe?.dispose();
      globe = null;
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.setActive(active);
  }, [active]);

  // the card changes every 4 s while the section is on screen
  useEffect(() => {
    const el = box.current;
    let timer = null;
    let i = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (!e.isIntersecting) return;
      timer = setInterval(() => {
        i = (i + 1) % PORTS.length;
        setActive(i);
      }, CARD_MS);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  const port = PORTS[active];
  return (
    <div className={`globe${on ? ' is-on' : ''}`} ref={box}>
      <div className="globe__glow" aria-hidden="true" />
      <canvas className="globe__cv" ref={canvas} aria-hidden="true" />
      <div className="globe__tag" ref={tag} aria-hidden="true">
        <span>
          <i /> Tashkent · HQ
        </span>
      </div>
      <div className="port" aria-live="polite">
        <div className="port__in" key={port.name}>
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
        <ol className="port__dots" aria-hidden="true">
          {PORTS.map((p, i) => (
            <li key={p.name} className={i === active ? 'is-on' : ''} />
          ))}
        </ol>
      </div>
    </div>
  );
}
