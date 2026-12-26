import { ArrowDown } from 'lucide-react';

export default function About({ ru }) {
  const stats = [
    ['50 000', ru ? 'тонн в год перерабатывают наши линии' : 'tonnes of annual processing capacity'],
    ['06', ru ? 'производственных площадок' : 'production sites in Uzbekistan'],
    ['95%+', ru ? 'продукции идёт на экспорт' : 'of our produce goes to export'],
  ];
  return (
    <section id="about">
      <div className="story">
        <div data-reveal>
          <h2>{ru ? <>Качество<br />в нашей ДНК</> : <>Quality is<br />in our DNA</>}</h2>
          <p>{ru ? 'Мы знаем, в каком хозяйстве вырастили каждый урожай. Сами сортируем продукцию, проверяем каждую партию в лаборатории и готовим документы для экспорта.' : 'We know the farms behind each harvest. Our team sorts the produce, tests every batch in our lab and prepares the documents for your market.'}</p>
          <a className="btn" href="#products">{ru ? 'Наша продукция' : 'Explore products'}<ArrowDown /></a>
        </div>
        <dl data-reveal>
          {stats.map(([n, label]) => <div key={n}><dt>{n}</dt><dd>{label}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
