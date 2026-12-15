import useSmoothScroll from './lib/useSmoothScroll';
import useReveal from './lib/useReveal';
import Header from './components/Header';
import Hero from './sections/Hero';
import About from './sections/About';
import Supply from './sections/Supply';
import Reach from './sections/Reach';
import Why from './sections/Why';
import Quality from './sections/Quality';
import Certificates from './sections/Certificates';
import Cta from './sections/Cta';
import Footer from './sections/Footer';

export default function App() {
  useSmoothScroll();
  useReveal();
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <About />
        <Supply />
        <Reach />
        <Why />
        <Quality />
        <Certificates />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
