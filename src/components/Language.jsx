import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

const languages = [['en', 'English'], ['ru', 'Русский']];

export default function Language({ ru, switchLanguage }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const trigger = useRef(null);
  const options = useRef([]);
  const current = ru ? 'ru' : 'en';

  useEffect(() => {
    if (!open) return;
    const outside = e => {
      if (!box.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
  };
  const keydown = e => {
    if (e.key === 'Escape' && open) close();
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const dir = e.key === 'ArrowUp' ? -1 : 1;
    const index = options.current.indexOf(document.activeElement);
    const next = index < 0 ? (dir === 1 ? 0 : languages.length-1) : (index+dir+languages.length)%languages.length;
    setOpen(true);
    requestAnimationFrame(() => options.current[next]?.focus({ preventScroll: true }));
  };

  return (
    <div className="language" ref={box} onKeyDown={keydown}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button type="button" className="language-toggle" ref={trigger} aria-expanded={open}
        aria-controls="language-options" aria-label={ru ? 'Выбрать язык' : 'Choose language'}
        onClick={() => setOpen(!open)}>
        {current.toUpperCase()} <ChevronDown />
      </button>
      <div id="language-options" hidden={!open}>
        {languages.map(([lang,name],i) => (
          <button type="button" key={lang} lang={lang} aria-pressed={current === lang}
            ref={el => { options.current[i] = el; }}
            onClick={() => { switchLanguage(lang === 'ru'); close(); }}>
            {name}{lang === current && <Check />}
          </button>
        ))}
      </div>
    </div>
  );
}
