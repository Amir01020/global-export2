import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { runtime } from './registry';

gsap.registerPlugin(ScrollTrigger);

// Anything with data-reveal fades up as it enters; children of a
// [data-stagger] parent come in one after another.
export default function useReveal() {
  useEffect(() => {
    if (runtime.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const els = gsap.utils.toArray('[data-reveal]');
    gsap.set(els, { autoAlpha: 0, y: 36 });
    const batch = ScrollTrigger.batch(els, {
      start: 'top 88%',
      once: true,
      onEnter: (list) =>
        gsap.to(list, {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.09,
          overwrite: true,
          clearProps: 'transform,visibility',
        }),
    });
    return () => batch.forEach((t) => t.kill());
  }, []);
}
