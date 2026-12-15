import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Globe, Newspaper, Package, Phone, ShieldCheck, Users } from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Logo from './Logo';

const NAV = [
  { label: 'Products', href: '#products', icon: Package },
  { label: 'Quality & Production', href: '#quality', icon: ShieldCheck },
  { label: 'About', href: '#about', icon: Users },
  { label: 'News', href: '#news', icon: Newspaper },
  { label: 'Contacts', href: '#contacts', icon: Phone },
];

// Sticky header: tucks away while scrolling down, comes back on the way up.
export default function Header() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        el.classList.toggle('is-scrolled', y > 8);
        el.classList.toggle('is-hidden', self.direction > 0 && y > 400 && !el.matches(':focus-within'));
      },
    });
    return () => st.kill();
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
