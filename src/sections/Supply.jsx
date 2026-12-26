import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import Helix from '../components/Helix';
import { FEATURED } from '../data/content';

const descriptions = {
  apricots: ['Курага', 'Сушёные абрикосы с косточкой и без. Доступны органические партии.'],
  prunes: ['Чернослив', 'Чернослив с косточкой и без, отсортированный по размеру.'],
  dates: ['Финики', 'Мягкие и полусухие финики оптом и в розничной упаковке.'],
  raisins: ['Изюм', 'Золотистый, коричневый и чёрный изюм после очистки и сортировки.'],
  cranberries: ['Клюква', 'Подслащённая сушёная клюква, целая или нарезанная.'],
  figs: ['Инжир', 'Инжир естественной сушки, целый или нарезанный кубиками.'],
  pineapple: ['Ананас', 'Ананасовые цукаты кольцами и кусочками для выпечки и розницы.'],
  banana: ['Банановые чипсы', 'Хрустящие банановые чипсы с сахаром или без.'],
};
const pad = n => String(n).padStart(2, '0');
const count = FEATURED.length;
const source = item => '/img/kosa/' + item.img + '.webp';

export default function Supply({ ru, choose }) {
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState(0);
  const [prefetch, setPrefetch] = useState(false);
  const stage = useRef(null);
  const images = useRef([]);
  const touch = useRef(null);
  const show = n => {
    stage.current.dispatchEvent(new Event('selectfruit', { bubbles: true }));
    setIndex((n + count) % count);
  };
  const nameOf = item => ru ? descriptions[item.img][0] : item.name;
  const name = nameOf(FEATURED[display]);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPrefetch(true);
      io.disconnect();
    }, { rootMargin: '550px' });
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  // Keep the last decoded photo on screen during slow loads and rapid clicks.
  useEffect(() => {
    if (!prefetch || index === display) return;
    let current = true;
    const img = images.current[index];
    img.decode().then(() => {
      if (current) setDisplay(index);
    }).catch(() => {
      if (current) setIndex(display);
    });
    return () => { current = false; };
  }, [index, prefetch, display]);

  const swipe = e => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.clientX;
    const dy = e.changedTouches[0].clientY - touch.current.clientY;
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy)) show(index - Math.sign(dx));
    touch.current = null;
  };
  return (
    <div className="pour-track">
      <div id="products" />
      <section className="showcase wrap">
        <div className="product-heading" data-reveal>
          <h2>{ru ? 'Сухофрукты' : 'Dried fruits'}</h2>
          <div className="switcher">
            <span>{pad(index + 1)} / {pad(count)}</span>
            <button className="square" aria-label={ru ? 'Предыдущий продукт' : 'Previous product'} onClick={() => show(index - 1)}><ArrowLeft /></button>
            <button className="square" aria-label={ru ? 'Следующий продукт' : 'Next product'} onClick={() => show(index + 1)}><ArrowRight /></button>
          </div>
        </div>
        <div className="catalogue">
          <div className="selection" data-reveal>
            {FEATURED.map((item, i) => (
              <button key={item.img} aria-pressed={i === index} onClick={() => show(i)}>
                <small>{pad(i + 1)}</small>{nameOf(item)}
              </button>
            ))}
          </div>
          <div className="product" ref={stage}>
            <div className="bowl" role="img" aria-label={ru ? name + ' в узбекской косушке' : name + ' in an Uzbek bowl'}
              onTouchStart={e => { touch.current = e.touches[0]; }} onTouchEnd={swipe}>
              <div className="fillings">
                {prefetch && FEATURED.map((item, i) => (
                  <img key={item.img} ref={el => { images.current[i] = el; }} data-fruit={item.img}
                    className={display === i ? 'serving active' : 'serving'} src={source(item)}
                    alt="" draggable="false" fetchPriority={i === index ? 'high' : 'low'} />
                ))}
              </div>
              {prefetch && <img className="porcelain" src={source(FEATURED[0])} alt="" draggable="false" />}
            </div>
            <div className="product-copy">
              <div className="captions" aria-live="polite" aria-atomic="true">
                {FEATURED.map((item, i) => (
                  <div key={item.img} aria-hidden={i !== display}>
                    <h3>{nameOf(item)}</h3>
                    <p>{ru ? descriptions[item.img][1] : item.text}</p>
                  </div>
                ))}
              </div>
              <a className="btn" href="#contacts" onClick={() => choose(nameOf(FEATURED[index]))}>{ru ? 'Запросить цену' : 'Request a quote'}<ArrowUpRight /></a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function MoreProducts({ ru, choose, reduced }) {
  return (
    <section className="more wrap">
      <Helix reduced={reduced} macro />
      <h3>{ru ? 'Весь ассортимент' : 'Full product range'}</h3>
      <p>{ru ? 'Запросите каталог сухофруктов, бобовых и орехов у отдела экспорта.' : 'Ask our export team for the full list of dried fruits, legumes and nuts.'}</p>
      <a className="link" href="#contacts" onClick={() => choose(ru ? 'Полный каталог' : 'Full product catalogue')}>{ru ? 'Запросить каталог' : 'Request catalogue'}<ArrowUpRight /></a>
    </section>
  );
}
