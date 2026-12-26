import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { CERTIFICATES } from '../data/content';

const process = [
  ['beans', 'Sourcing', 'We contract directly with farms across Uzbekistan. Each delivery is weighed and sampled on arrival.', 'Закупка', 'Работаем напрямую с фермерами по всему Узбекистану. Взвешиваем каждую поставку и берём пробы.'],
  ['sorting', 'Optical sorting', 'We clean and grade the harvest by size. Optical sorters separate damaged produce before a final visual check.', 'Оптическая сортировка', 'Очищаем урожай и калибруем по размеру. После оптической сортировки инспекторы проверяют продукцию вручную.'],
  ['lab', 'Laboratory testing', 'Our lab checks moisture, purity and safety. You receive the test results and product specifications with your quote.', 'Лаборатория', 'Проверяем влажность, чистоту и безопасность каждой партии. К предложению прикладываем результаты анализов и спецификацию.'],
  ['factory', 'Packing & storage', 'We pack in bulk or under your own label. Our 10,000 m² of warehouses include cold storage for 1,000 tonnes.', 'Упаковка и хранение', 'Фасуем оптом или под вашей маркой. На складах площадью 10 000 м² есть холодильные камеры на 1 000 тонн.'],
];

export default function Quality({ ru, choose }) {
  const [step, setStep] = useState(0);
  const [cert, setCert] = useState(0);
  const selected = CERTIFICATES[cert].id;
  return (
    <section id="quality">
      <div className="process">
        <div className="photos">
          {process.map(([img], i) => <img key={img} loading="lazy" alt="" className={Math.max(0, step) === i ? 'current' : ''} src={'/img/photos/' + img + '.webp'} />)}
        </div>
        <div className="steps">
          <h2 data-reveal>{ru ? 'Контроль качества' : 'Quality control'}</h2>
          {process.map(([img, title, text, titleRu, textRu], i) => (
            <div className="step" key={img}>
              <button onClick={() => setStep(step === i ? -1 : i)} aria-expanded={i === step} aria-controls={img}>
                <small>0{i + 1}</small>{ru ? titleRu : title}<Plus />
              </button>
              <div id={img} aria-hidden={i !== step}><p>{ru ? textRu : text}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="certs wrap" id="certificates">
        <div>
          <h3>{ru ? 'Сертификаты' : 'Certificates'}</h3>
          <p>{ru ? 'Уточните у отдела экспорта, какие сертификаты доступны для вашего продукта и рынка.' : 'Our export team can confirm which certificates apply to your product and destination.'}</p>
        </div>
        <div>
          <select aria-label={ru ? 'Выберите сертификат' : 'Choose a certificate'} value={cert} onChange={e => setCert(Number(e.target.value))}>
            {CERTIFICATES.map(({ id }, i) => <option key={id} value={i}>{id}</option>)}
          </select>
          <a href="#contacts" className="link" onClick={() => choose((ru ? 'Сертификат ' : 'Certificate ') + selected)}>{ru ? 'Запросить копию' : 'Request a copy'}<ArrowUpRight /></a>
        </div>
      </div>
    </section>
  );
}
