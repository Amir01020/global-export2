import { Info, Mail, MapPin } from 'lucide-react';
import EmailForm from '../components/EmailForm';
import Dust from '../components/Dust';
import { CONTACTS } from '../data/content';

const ICONS = { Mail, MapPin, Info };

export default function Cta() {
  return (
    <section className="cta-wrap" id="contacts" aria-labelledby="cta-title">
      <div className="cta" data-reveal="scale">
        <Dust />
        <div className="cta__main">
          <h2 className="h2" id="cta-title" data-split>
            Request a quote for
            <br />
            your next shipment
          </h2>
          <p className="cta__lead" data-reveal>Tell us the product, volume and destination — we'll reply within one business day with a tailored offer.</p>
          <EmailForm className="mailf--cta" icon placeholder="Your work email" button="Request a Quote" done="Thank you! Our export team will reply within one business day." />
          <ul className="cta__badges" data-stagger>
            <li>ISO 22000 · HACCP</li>
            <li>Made in Uzbekistan</li>
            <li>55+ countries</li>
          </ul>
        </div>
        <div className="contact" data-reveal="right">
          <div className="contact__head">
            <span>Direct contact</span>
            <span className="contact__live">We reply within 24 h</span>
          </div>
          <ul data-stagger>
            {CONTACTS.map(({ icon, label, value, href }) => {
              const Icon = ICONS[icon];
              return (
                <li key={label}>
                  <Icon size={20} strokeWidth={1.7} />
                  <span>
                    <small>{label}</small>
                    {href ? <a href={href}>{value}</a> : <b>{value}</b>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
