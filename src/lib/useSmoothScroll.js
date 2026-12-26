import { useEffect } from 'react';
import Lenis from 'lenis';

export default function useSmoothScroll(reduced, ready) {
  useEffect(() => {
    if (!ready) return;
    const lenis = reduced ? null : new Lenis({
      autoRaf: true, allowNestedScroll: true,
      prevent: node => node.tagName === 'DIALOG' || !!document.querySelector('dialog[open]'),
    });
    const navigate = event => {
      if (!lenis || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { duration: 1.1, onComplete: () => {
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      } });
    };
    document.addEventListener('click', navigate);
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('visible');
        reveal.unobserve(target);
      }
    }, { rootMargin: '0px 0px -4%' });
    document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));
    return () => {
      document.removeEventListener('click', navigate);
      lenis?.destroy();
      reveal.disconnect();
    };
  }, [reduced, ready]);
}
