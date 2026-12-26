import { ArrowDown } from 'lucide-react';
import Globe from '../components/Globe';

export default function Reach({ ru, reduced }) {
  return (
    <section className="wrap" id="markets">
      <div className="market-copy" data-reveal>
        <h2>{ru ? <>Более 55<br />стран мира</> : <>55+ countries<br />and counting</>}</h2>
        <p>{ru ? 'Работаем с импортёрами, производителями и торговыми сетями. Подготовим документы и согласуем маршрут до нужного вам порта.' : 'We supply importers, food manufacturers and retailers. Our team prepares the paperwork and arranges delivery to your port.'}</p>
        <a className="btn" href="#contacts">{ru ? 'Обсудить доставку' : 'Discuss delivery'}<ArrowDown /></a>
      </div>
      <Globe ru={ru} reduced={reduced} />
    </section>
  );
}
