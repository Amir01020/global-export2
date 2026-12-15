import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowUp } from 'lucide-react';
import Logo from '../components/Logo';
import EmailForm from '../components/EmailForm';
import Dust from '../components/Dust';
import { Facebook, Instagram, LinkedIn, Telegram, WhatsApp } from '../components/Icons';
import { FOOTER } from '../data/content';
import { runtime } from '../lib/registry';

const SOCIAL = [
  { name: 'Telegram', Icon: Telegram, cls: 'tg' },
  { name: 'WhatsApp', Icon: WhatsApp, cls: 'wa' },
  { name: 'Instagram', Icon: Instagram, cls: 'ig' },
  { name: 'LinkedIn', Icon: LinkedIn, cls: 'li' },
  { name: 'Facebook', Icon: Facebook, cls: 'fb' },
];

const mailto = (s) => (s.includes('@') ? `mailto:${s}` : null);

// the wave on top of the footer rolls slowly while it is on screen
function useWave(path) {
  useEffect(() => {
    const el = path.current;
    let t = 0;
    let on = false;
    const shape = (k) => {
      const a = Math.sin(k) * 7;
      const b = Math.cos(k * 0.8) * 6;
      return `M0 ${35 + b} C 240 ${8 + a}, 520 ${-2 - a}, 760 ${30 + b} S 1200 ${46 - a}, 1440 ${3 + a} V 60 H 0 Z`;
    };
    el.setAttribute('d', shape(0));
    const tick = (_, dt) => {
      if (!on || runtime.reduced) return;
      t += Math.min(dt, 50) / 1000;
      el.setAttribute('d', shape(t * 0.7));
    };
    const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
    io.observe(el.closest('svg'));
    gsap.ticker.add(tick);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [path]);
}

export default function Footer() {
  const wave = useRef(null);
  useWave(wave);
  return (
    <footer className="ft">
      <svg className="ft__wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path ref={wave} />
      </svg>
      <Dust />
      <div className="wrap">
        <div className="ft__top">
          <p className="ft__claim" data-split>
            Reliable quality.
            <br />
            Long-term partnership.
          </p>
          <div className="ft__card" data-reveal="right">
            <h2>Planning a shipment?</h2>
            <p>Send us the product, volume and destination — we'll come back with options.</p>
            <EmailForm className="mailf--ft" placeholder="Email address" button="Send" done="Thanks! We'll be in touch shortly." />
          </div>
        </div>
        <div className="ft__mid" data-stagger>
          <div className="ft__brand">
            <Logo className="ft__logo" />
            <p>Global Export Company LLC grows, processes and exports agricultural products from Uzbekistan to more than 55 countries.</p>
            <p className="ft__follow">Follow us</p>
            <ul className="social" data-stagger>
              {SOCIAL.map(({ name, Icon, cls }) => (
                <li key={name}>
                  <a className={`social__${cls}`} href="#top" aria-label={name}>
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {Object.entries(FOOTER).map(([head, links]) => (
            <div className="ft__col" key={head}>
              <h3>{head}</h3>
              <ul>
                {links.map((l) => {
                  const href = head === 'Contact' ? mailto(l) : '#top';
                  return <li key={l}>{href ? <a href={href}>{l}</a> : <span>{l}</span>}</li>;
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="ft__bottom" data-reveal="fade">
          <p>© 2026 Global Export Company LLC. All rights reserved.</p>
          <a href="#top" className="ft__privacy">
            Privacy policy
          </a>
          <a href="#top" className="round round--dark" aria-label="Back to top">
            <ArrowUp size={20} strokeWidth={2} />
          </a>
        </div>
      </div>
    </footer>
  );
}
