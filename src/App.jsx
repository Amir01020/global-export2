import { useCallback, useEffect, useState } from 'react';
import useSmoothScroll from './lib/useSmoothScroll';
import { createStartup, Startup } from './lib/startup';
import Preloader from './components/Preloader';
import Header from './components/Header';
import Hero from './sections/Hero';
import About from './sections/About';
import Helix from './components/Helix';
import Supply, { MoreProducts } from './sections/Supply';
import Quality from './sections/Quality';
import Reach from './sections/Reach';
import Footer from './sections/Footer';

export default function App() {
  const [ru, setRu] = useState(() => localStorage.getItem('language') === 'ru');
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [product, setProduct] = useState('');
  const [startup] = useState(createStartup);
  const [ready, setReady] = useState(false);
  const open = useCallback(() => setReady(true), []);
  useSmoothScroll(reduced, ready);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(motion.matches);
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    const lang = ru ? 'ru' : 'en';
    document.documentElement.lang = lang;
    localStorage.setItem('language', lang);
    document.title = ru ? 'Global Export — Сухофрукты, бобовые и орехи из Узбекистана' : 'Global Export — Dried fruits, legumes and nuts from Uzbekistan';
  }, [ru]);
  return (
    <Startup.Provider value={startup}>
      <div className="site" inert={!ready}>
        <Header ru={ru} switchLanguage={setRu} />
        <main id="top">
          <Hero ru={ru} reduced={reduced} ready={ready} />
          <div className="harvest">
            <Helix reduced={reduced} />
            <About ru={ru} />
            <Supply ru={ru} choose={setProduct} />
          </div>
          <MoreProducts ru={ru} reduced={reduced} choose={setProduct} />
          <Quality ru={ru} choose={setProduct} />
          <Reach ru={ru} reduced={reduced} />
        </main>
        <Footer ru={ru} product={product} choose={setProduct} />
      </div>
      {!ready && <Preloader ru={ru} reduced={reduced} onReady={open} />}
    </Startup.Provider>
  );
}
