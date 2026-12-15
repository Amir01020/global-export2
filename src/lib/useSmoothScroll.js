import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { runtime } from './registry';
import { isReady, onReady } from './boot';

gsap.registerPlugin(ScrollTrigger);

export default function useSmoothScroll() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    runtime.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !runtime.reduced,
      allowNestedScroll: true, // the product track scrolls sideways on its own
    });
    runtime.lenis = lenis;
    if (import.meta.env.DEV) window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    let offReady = () => {};
    if (!isReady()) {
      lenis.stop();
      offReady = onReady(() => lenis.start());
    }
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // anchor links go through Lenis, below the sticky header
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      e.preventDefault();
      if (id === '#top' || id === '#') {
        lenis.scrollTo(0, { duration: 1.6 });
        return;
      }
      const target = document.querySelector(id);
      if (!target) return;
      const header = document.querySelector('.hd');
      lenis.scrollTo(target, { offset: -(header ? header.offsetHeight : 0), duration: 1.4 });
    };
    document.addEventListener('click', onClick);

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

    return () => {
      offReady();
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
      runtime.lenis = null;
    };
  }, []);
}
