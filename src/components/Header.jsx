import { useEffect, useRef } from 'react';
import { ArrowRight, Mail, X } from 'lucide-react';
import Logo from './Logo';
import Language from './Language';

export default function Header({ ru, switchLanguage }) {
  const header = useRef(null);
  const menu = useRef(null);
  const links = [
    ['about', ru ? 'О нас' : 'About'],
    ['products', ru ? 'Продукция' : 'Products'],
    ['quality', ru ? 'Качество' : 'Quality'],
    ['markets', ru ? 'Рынки' : 'Markets'],
    ['contacts', ru ? 'Контакты' : 'Contact'],
  ];
  useEffect(() => {
    const bar = header.current;
    const hero = document.getElementById('hero');
    let last = scrollY;
    const update = () => {
      const y = Math.max(0, scrollY);
      bar.classList.toggle('solid', hero.getBoundingClientRect().bottom < bar.offsetHeight);
      if (Math.abs(y - last) > 5 || y < 80) {
        bar.classList.toggle('away', y > last && y > 80);
        last = y;
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const nav = links.map(([id, label]) => (
    <a href={'#' + id} key={id} onClick={() => menu.current.close()}>{label}</a>
  ));
  return (
    <>
      <header ref={header}>
        <div className="left">
          <button className="menu" aria-label={ru ? 'Меню' : 'Menu'} aria-haspopup="dialog" onClick={() => menu.current.showModal()}><i /><i /></button>
          <nav>{nav}</nav>
        </div>
        <a className="brand" href="#top" aria-label="Global Export"><Logo /></a>
        <div className="actions">
          <Language ru={ru} switchLanguage={switchLanguage} />
          <a className="square email" href="mailto:export@globalex.uz" aria-label="export@globalex.uz"><Mail size={19} /></a>
          <a className="btn" href="#contacts">{ru ? 'Запросить цену' : 'Request a quote'} <ArrowRight /></a>
        </div>
      </header>
      <dialog ref={menu} aria-label={ru ? 'Меню' : 'Menu'} onClick={e => { if (e.target === menu.current) menu.current.close(); }}>
        <div className="sheet">
          <div className="between"><Logo /><button className="square" aria-label={ru ? 'Закрыть' : 'Close'} onClick={() => menu.current.close()}><X /></button></div>
          <nav>{nav}</nav>
          <a href="mailto:export@globalex.uz">export@globalex.uz</a>
        </div>
      </dialog>
    </>
  );
}
