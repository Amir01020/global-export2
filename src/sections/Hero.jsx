import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import HeroDna from '../components/HeroDna';
import Dust from '../components/Dust';
import { STATS } from '../data/content';
import { onReady } from '../lib/boot';
import { runtime } from '../lib/registry';

const fmt = (n) => Math.round(n).toLocaleString('en-US');

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const nums = q('.stat__num b');
      if (runtime.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.set(q('.hero__line > span'), { yPercent: 110 });
      gsap.set(q('.hero__lead, .hero__btns'), { autoAlpha: 0, y: 24 });
      gsap.set(q('.hero__stats'), { autoAlpha: 0, y: 40 });
      nums.forEach((b) => (b.textContent = '0'));
      const off = onReady(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.to(q('.hero__line > span'), { yPercent: 0, duration: 1.1, stagger: 0.12 })
          .to(q('.hero__lead'), { autoAlpha: 1, y: 0, duration: 0.8 }, 0.45)
          .to(q('.hero__btns'), { autoAlpha: 1, y: 0, duration: 0.8 }, 0.6)
          .to(q('.hero__stats'), { autoAlpha: 1, y: 0, duration: 1 }, 0.8);
        nums.forEach((b, i) => {
          const o = { v: 0 };
          tl.to(o, { v: STATS[i].value, duration: 1.6, ease: 'power2.out', onUpdate: () => (b.textContent = fmt(o.v)) }, 0.95 + i * 0.08);
        });
      });
      return off;
    },
    { scope: root },
  );

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title">
      <Dust />
      <div className="hero__glow" aria-hidden="true" />
      <HeroDna hero={root} />
      <div className="wrap hero__in">
        <h1 className="hero__title" id="hero-title">
          <span className="hero__line">
            <span>Rooted in Uzbekistan.</span>
          </span>
          <span className="hero__line hero__line--soft">
            <span>Trusted worldwide.</span>
          </span>
        </h1>
        <p className="hero__lead">Dried fruits, legumes and nuts — sourced, processed, lab-tested and shipped by one team.</p>
        <div className="hero__btns">
          <a className="btn btn--white" href="#contacts">
            Request a Quote <ArrowRight size={18} strokeWidth={2} />
          </a>
          <a className="btn btn--line" href="#products">
            View products
          </a>
        </div>
      </div>
      <div className="wrap hero__bar">
        <ul className="hero__stats">
          {STATS.map(({ icon: Icon, value, suffix, label }) => (
            <li className="stat" key={label}>
              <span className="ic-tile ic-tile--sm">
                <Icon size={20} strokeWidth={2} />
              </span>
              <span className="stat__txt">
                <span className="stat__num">
                  <b>{fmt(value)}</b>
                  {suffix}
                </span>
                <span className="stat__label">{label}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
