import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DESKTOP, runtime } from './registry';

gsap.registerPlugin(ScrollTrigger, SplitText);

// How a [data-reveal] block waits before it comes in; the value of the
// attribute picks one ("" is the default rise).
const FROM = {
  '': { y: 44 },
  scale: { y: 60, scale: 0.94 },
  left: { x: -70 },
  right: { x: 70 },
  fade: {},
};
const CLEAR = 'opacity,visibility,transform';

// Scroll-in animations for the whole page:
//  [data-split]   a heading: its lines rise out of a mask, one after another
//  [data-reveal]  a block: fades in from below (or as FROM says)
//  [data-stagger] a group: its children come in one by one
export default function useReveal() {
  useEffect(() => {
    if (runtime.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const splits = [];
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-split]').forEach((el) => {
        splits.push(
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true, // re-split when fonts load or the width changes
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 112,
                duration: 1.15,
                ease: 'power4.out',
                stagger: 0.11,
                scrollTrigger: { trigger: el, start: 'top 87%', once: true },
              }),
          }),
        );
      });

      // phones: no sideways entrances, they would widen the page
      const wide = window.matchMedia(DESKTOP).matches;
      const from = (v) => (!wide && (v === 'left' || v === 'right') ? FROM[''] : FROM[v] || FROM['']);
      const blocks = gsap.utils.toArray('[data-reveal]');
      blocks.forEach((el) => gsap.set(el, { autoAlpha: 0, ...from(el.dataset.reveal) }));
      ScrollTrigger.batch(blocks, {
        start: 'top 88%',
        once: true,
        onEnter: (list) =>
          gsap.to(list, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            stagger: 0.1,
            overwrite: true,
            clearProps: CLEAR,
          }),
      });

      gsap.utils.toArray('[data-stagger]').forEach((box) => {
        gsap.from(box.children, {
          autoAlpha: 0,
          y: 34,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.07,
          clearProps: CLEAR,
          scrollTrigger: { trigger: box, start: 'top 90%', once: true },
        });
      });
    });
    return () => {
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);
}
