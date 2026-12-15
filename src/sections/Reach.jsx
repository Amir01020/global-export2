import { ArrowRight } from 'lucide-react';
import Globe from '../components/Globe';
import Dust from '../components/Dust';

export default function Reach() {
  return (
    <section className="reach" aria-labelledby="reach-title">
      <Dust />
      <div className="wrap reach__in">
        <div className="reach__txt">
          <h2 className="h2" id="reach-title" data-reveal>
            We export to
            <br />
            55+ countries
          </h2>
          <p data-reveal>More than 95% of our output leaves Uzbekistan. We work with importers, distributors, food manufacturers and retail chains, and take care of documents and delivery to the agreed port.</p>
          <a className="btn btn--cream" href="#contacts" data-reveal>
            Discuss delivery to your country <ArrowRight size={18} strokeWidth={2} />
          </a>
        </div>
        <Globe />
      </div>
    </section>
  );
}
