import { ArrowRight } from 'lucide-react';
import { STEPS } from '../data/content';

export default function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="about__head">
          <h2 className="h2" id="about-title" data-split>
            From field to port —<br />
            one team, one standard
          </h2>
          <div className="about__side" data-reveal>
            <p>We source from Uzbek farms, process on our own lines, test every batch and handle the export paperwork — so you work with one accountable partner.</p>
            <a className="link" href="#about">
              About the company <ArrowRight size={18} strokeWidth={2} />
            </a>
          </div>
        </div>
        <ol className="about__steps">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <li className="step" key={title} data-reveal="scale">
              <span className="ic-tile ic-tile--halo">
                <Icon size={22} strokeWidth={2} />
              </span>
              <div>
                <h3 className="step__title">{title}</h3>
                <p className="step__text">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
