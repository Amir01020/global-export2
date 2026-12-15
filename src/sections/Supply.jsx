import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PRODUCTS } from '../data/content';
import { runtime } from '../lib/registry';

const pad = (n) => String(n).padStart(2, '0');

// "What we supply": a sideways track of product cards. Scroll it with a
// trackpad, drag it with the mouse or step through with the arrows.
export default function Supply() {
  const root = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    const el = track.current;
    let down = null;
    let tween = null;
    let samples = [];
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      tween?.kill();
      down = { x: e.clientX, left: el.scrollLeft, moved: false };
      samples = [{ x: e.clientX, t: performance.now() }];
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) > 4) {
        down.moved = true;
        el.classList.add('is-drag');
        el.setPointerCapture?.(e.pointerId);
      }
      if (!down.moved) return;
      el.scrollLeft = down.left - dx;
      samples.push({ x: e.clientX, t: performance.now() });
      if (samples.length > 5) samples.shift();
    };
    const onUp = () => {
      if (!down) return;
      const wasDrag = down.moved;
      down = null;
      el.classList.remove('is-drag');
      if (!wasDrag) return;
      // keep gliding with the release speed
      const a = samples[0];
      const b = samples[samples.length - 1];
      const v = b && a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; // px/ms
      tween = gsap.to(el, { scrollLeft: el.scrollLeft - v * 420, duration: 0.9, ease: 'power3.out' });
    };
    // a click at the end of a drag is not a click
    const onClick = (e) => {
      if (el.dataset.dragged === '1') {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const mark = () => (el.dataset.dragged = el.classList.contains('is-drag') ? '1' : '0');
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('pointerup', mark, true);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointerup', mark, true);
      el.removeEventListener('click', onClick, true);
      tween?.kill();
    };
  }, []);

  const go = (dir) => {
    const el = track.current;
    const card = el.querySelector('.prod');
    const step = card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || 0) : 400;
    gsap.to(el, { scrollLeft: el.scrollLeft + dir * step, duration: runtime.reduced ? 0 : 0.7, ease: 'power3.inOut' });
  };

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // y, not x: a sideways offset would move the track's snap points
      gsap.from('.prod', {
        y: 70,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: track.current, start: 'top 85%', once: true },
      });
    },
    { scope: root },
  );

  return (
    <section className="supply" id="products" ref={root} aria-labelledby="supply-title">
      <div className="wrap supply__head">
        <h2 className="h2" id="supply-title" data-split>
          What we supply
        </h2>
        <div className="supply__nav" data-reveal="right">
          <button type="button" className="round" aria-label="Previous products" onClick={() => go(-1)}>
            <ArrowLeft size={20} strokeWidth={2} />
          </button>
          <button type="button" className="round" aria-label="Next products" onClick={() => go(1)}>
            <ArrowRight size={20} strokeWidth={2} />
          </button>
        </div>
      </div>
      <ul className="supply__track" ref={track}>
        {PRODUCTS.map((p, i) => (
          <li className="prod" key={p.name}>
            <span className="prod__no">
              {pad(i + 1)} / {PRODUCTS.length}
            </span>
            <div className="prod__img">
              <img src={`/img/products/${p.img}.webp`} alt={p.name} loading={i < 4 ? 'eager' : 'lazy'} draggable="false" />
            </div>
            <h3 className="prod__name">{p.name}</h3>
            <p className="prod__text">{p.text}</p>
            <ul className="tags">
              {p.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <a className="prod__cta" href="#contacts">
              Request a Quote
              <ArrowUpRight size={20} strokeWidth={2} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
