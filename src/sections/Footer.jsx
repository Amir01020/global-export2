import { ArrowRight, ArrowUp } from 'lucide-react';
import Logo from '../components/Logo';

export default function Footer({ ru, product, choose }) {
  const draft = e => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const subject = (ru ? 'Запрос — ' : 'Enquiry — ') + product;
    const body = [product, form.get('details'), form.get('email')].join('\n\n');
    location.href = 'mailto:export@globalex.uz?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  };
  return (
    <footer id="contacts" className="wrap">
      <div className="contact-main">
        <div>
          <h2 data-reveal>{ru ? 'Запросить цену' : 'Request a quote'}</h2>
          <a href="mailto:export@globalex.uz">export@globalex.uz</a>
          <a href="mailto:info@globalex.uz">info@globalex.uz</a>
          <p>{ru ? 'Ташкент, Узбекистан' : 'Tashkent, Uzbekistan'}<br />{ru ? 'Пн–Пт' : 'Mon–Fri'}, 9:00–18:00 (UTC+5)</p>
        </div>
        <form onSubmit={draft}>
          <label>{ru ? 'Рабочая почта' : 'Work email'}<input name="email" type="email" autoComplete="email" required placeholder="name@company.com" /></label>
          <label>{ru ? 'Продукт или сертификат' : 'Product or certificate'}<input name="product" value={product} required onChange={e => choose(e.target.value)} placeholder={ru ? 'Например, курага' : 'e.g. Dried apricots'} maxLength={120} /></label>
          <label>{ru ? 'Детали заказа' : 'Order details'}<textarea name="details" rows="2" placeholder={ru ? 'Объём и пункт назначения' : 'Volume and destination'} maxLength={700} /></label>
          <button className="btn">{ru ? 'Открыть в почте' : 'Open email draft'}<ArrowRight /></button>
        </form>
      </div>
      <div className="base between">
        <Logo /><small>© {new Date().getFullYear()} Global Export</small>
        <a className="link" href="#top">{ru ? 'Наверх' : 'Back to top'}<ArrowUp /></a>
      </div>
    </footer>
  );
}
