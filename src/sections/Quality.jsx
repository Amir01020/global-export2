import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { CHECKPOINTS } from '../data/content';

export default function Quality() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const q = gsap.utils.selector(root);
      // the photo drifts inside its frame
      gsap.fromTo(
        q('.qcard__bg'),
        { yPercent: -6, scale: 1.12 },
        { yPercent: 6, scale: 1.04, ease: 'none', scrollTrigger: { trigger: q('.qcard')[0], start: 'top bottom', end: 'bottom top', scrub: true } },
      );
      const tl = gsap.timeline({ scrollTrigger: { trigger: q('.qcard')[0], start: 'top 75%', once: true } });
      tl.fromTo(
        q('.qcard'),
        { clipPath: 'inset(8% 6% 8% 6% round 3.2rem)' },
        { clipPath: 'inset(0% 0% 0% 0% round 3.2rem)', duration: 1.2, ease: 'power3.out', clearProps: 'clipPath' },
      )
        .from(q('.qcard__quote > *'), { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.3)
        .from(q('.check'), { y: 80, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 0.45);
    },
    { scope: root },
  );

  return (
    <section className="quality" id="quality" ref={root} aria-labelledby="quality-title">
      <div className="wrap quality__in">
        <div className="quality__txt">
          <h2 className="h2 h2--lg" id="quality-title" data-split>
            Quality is built in
            <br />
            at every step
          </h2>
          <p data-reveal>Every batch follows the same controlled path, from intake at the gate to the sealed bag in the container. Three checkpoints decide whether it moves on.</p>
          <ul className="chips chips--beige" data-stagger>
            <li>ISO 22000</li>
            <li>HACCP</li>
            <li>In-house lab</li>
          </ul>
          <a className="link quality__link" href="#certificates" data-reveal>
            How we control quality <ArrowRight size={18} strokeWidth={2} />
          </a>
        </div>
        <figure className="qcard">
          <img className="qcard__bg" src="/img/photos/factory.webp" alt="Sorting line at the Tashkent plant" loading="lazy" />
          <blockquote className="qcard__quote">
            <p>“Every batch is checked by hand before it leaves the line.”</p>
            <cite>Quality control team · Tashkent</cite>
          </blockquote>
          <ul className="qcard__checks">
            {CHECKPOINTS.map((c) => (
              <li className="check" key={c.title}>
                <img src={`/img/photos/${c.img}.webp`} alt="" loading="lazy" />
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}
