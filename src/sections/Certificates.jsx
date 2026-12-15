import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CERTIFICATES } from '../data/content';

export default function Certificates() {
  const [cur, setCur] = useState(0);
  const c = CERTIFICATES[cur];

  // arrow keys move along the chips, like any tab list
  const onKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (cur + d + CERTIFICATES.length) % CERTIFICATES.length;
    setCur(n);
    e.currentTarget.querySelectorAll('[role="tab"]')[n]?.focus();
  };

  return (
    <section className="certs" id="certificates" aria-labelledby="certs-title">
      <div className="wrap certs__in">
        <div className="cert-logo" data-reveal="scale">
          <div className="cert-logo__disc" key={c.id}>
            <Check className="cert-logo__check" size={34} strokeWidth={1.6} />
            <p className="cert-logo__name">{c.id}</p>
            <p className="cert-logo__note">certificate logo</p>
          </div>
        </div>
        <div className="certs__side">
          <p className="certs__hint" id="certs-title" data-reveal>
            Select a certificate to learn more
          </p>
          <div className="certs__tabs" role="tablist" aria-labelledby="certs-title" onKeyDown={onKey} data-stagger>
            {CERTIFICATES.map((x, i) => (
              <button
                key={x.id}
                type="button"
                role="tab"
                id={`cert-tab-${i}`}
                aria-selected={i === cur}
                aria-controls="cert-panel"
                tabIndex={i === cur ? 0 : -1}
                className={`chip${i === cur ? ' is-on' : ''}`}
                onClick={() => setCur(i)}
              >
                {x.id}
              </button>
            ))}
          </div>
          <div className="certs__panel" id="cert-panel" role="tabpanel" aria-labelledby={`cert-tab-${cur}`} data-reveal>
            <div className="certs__copy" key={c.id}>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
            <a className="certs__req" href="#contacts">
              Request a copy of the certificate <ArrowRight size={20} strokeWidth={1.8} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
