import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { REASONS } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

const pad = (n) => String(n).padStart(2, '0');
const HEAD = '60%'; // where on screen the line's tip runs

// "Why partners find us easy to work with": the centre line draws itself
// with the scroll; when its tip reaches a node, the node lights up and the
// item slides in from its own side (x ±40 → 0, 0.6 s).
export default function Why() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const items = q('.tl__item');
      if (still) {
        items.forEach((it) => it.classList.add('is-on'));
        gsap.set(q('.tl__fill'), { scaleY: 1 });
        return;
      }
      gsap.fromTo(
        q('.tl__fill'),
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: q('.tl__line')[0], start: `top ${HEAD}`, end: `bottom ${HEAD}`, scrub: 0.4 },
        },
      );
      items.forEach((it) => {
        ScrollTrigger.create({
          trigger: it.querySelector('.tl__node'),
          start: `center ${HEAD}`,
          onEnter: () => it.classList.add('is-on'),
          onLeaveBack: () => it.classList.remove('is-on'),
        });
      });
      ScrollTrigger.create({
        trigger: q('.tl__end')[0],
        start: `center ${HEAD}`,
        onEnter: () => root.current.classList.add('is-done'),
        onLeaveBack: () => root.current.classList.remove('is-done'),
      });
    },
    { scope: root },
  );

  return (
    <section className="why" ref={root} aria-labelledby="why-title">
      <div className="wrap">
        <h2 className="h2 why__title" id="why-title" data-split>
          Why partners find
          <br />
          us easy to work with
        </h2>
        <ol className="tl">
          <span className="tl__line" aria-hidden="true">
            <i className="tl__fill" />
          </span>
          {REASONS.map(({ icon: Icon, title, text }, i) => (
            <li className={`tl__item ${i % 2 ? 'tl__item--r' : 'tl__item--l'}`} key={title}>
              <span className="tl__node" aria-hidden="true">
                <i />
              </span>
              <span className="tl__no" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <div className="tl__body">
                <span className="tl__arm" aria-hidden="true" />
                <span className="ic-tile">
                  <Icon size={22} strokeWidth={2} />
                </span>
                <h3 className="tl__title">{title}</h3>
                <p className="tl__text">{text}</p>
              </div>
            </li>
          ))}
          <span className="tl__end" aria-hidden="true" />
        </ol>
        <div className="why__cta" data-reveal>
          <a className="btn btn--green" href="#contacts">
            Request a Quote <ArrowRight size={18} strokeWidth={2} />
          </a>
        </div>
      </div>
    </section>
  );
}
