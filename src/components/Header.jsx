import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Globe, Newspaper, Package, Phone, ShieldCheck, Users } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Logo from './Logo';
import { onReady } from '../lib/boot';
import { runtime } from '../lib/registry';

const NAV = [
  { label: 'Products', href: '#products', icon: Package },
  { label: 'Quality & Production', href: '#quality', icon: ShieldCheck },
  { label: 'About', href: '#about', icon: Users },
  { label: 'News', href: '#news', icon: Newspaper },
  { label: 'Contacts', href: '#contacts', icon: Phone },
];

// Fixed header. See-through over the hero; once the hero has scrolled
// away it turns cream, tucks away while scrolling down and comes back on
// the way up.
export default function Header() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const hero = document.querySelector('.hero');
    let end = 0; // scroll position where the hero's bottom meets the header's
    const measure = () => {
      end = hero ? hero.offsetTop + hero.offsetHeight - el.offsetHeight : 8;
    };
    const apply = (y, dir) => {
      const past = y > end;
      el.classList.toggle('is-solid', past);
      el.classList.toggle('is-hidden', past && dir > 0 && y > end + 240 && !el.matches(':focus-within'));
    };
    measure();
    apply(window.scrollY, 0);
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onRefresh: (self) => {
        measure();
        apply(self.scroll(), 0);
      },
      onUpdate: (self) => apply(self.scroll(), self.direction),
    });

    // the header drops in with the hero once the preloader lifts
    const parts = el.querySelectorAll('.hd__in > *');
    const still = runtime.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still) gsap.set(parts, { autoAlpha: 0, y: -18 });
    const off = onReady(() => {
      if (!still) gsap.to(parts, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay: 0.15, clearProps: 'opacity,visibility,transform' });
    });
    return () => {
      st.kill();
      off?.();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
  }, [open]);

  return (
    <header className={`hd${open ? ' is-open' : ''}`} ref={ref}>
      <div className="wrap hd__in">
        <a className="hd__logo" href="#top" aria-label="Global Export — home">
          <Logo />
        </a>
        <nav className="hd__nav" aria-label="Main">
          {NAV.map(({ label, href, icon: Icon }) => (
            <a key={label} className="pill" href={href} onClick={() => setOpen(false)}>
              {label}
              <span className="pill__ic">
                <Icon size={16} strokeWidth={2} />
              </span>
            </a>
          ))}
        </nav>
        <button className="hd__lang" type="button" aria-label="Language: English">
          <Globe size={18} strokeWidth={1.8} />
          EN
          <ChevronDown size={14} strokeWidth={2.2} />
        </button>
        <a className="btn btn--green hd__cta" href="#contacts">
          Request a Quote <ArrowRight size={18} strokeWidth={2} />
        </a>
        <button className="hd__burger" type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <i />
          <i />
        </button>
      </div>
    </header>
  );
}
