import { Startup } from '../lib/startup';
import { useContext, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// Fetch only the selected encode, then play the same bytes from memory.
async function downloadFilm(signal, startup) {
  const portrait = matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
  const response = await fetch(portrait ? '/film/mobile.mp4' : '/film/production.mp4', { signal });
  if (!response.ok) throw new Error('Video unavailable');
  const total = Number(response.headers.get('Content-Length'));
  if (!total || !response.body) return response.blob();
  const reader = response.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    startup.report('film', Math.min(loaded/total, 1)*.95);
  }
  return new Blob(chunks, { type: 'video/mp4' });
}

export default function Hero({ ru, reduced, ready }) {
  const startup = useContext(Startup);
  const [failed, setFailed] = useState(false);
  const film = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(reduced);
  useEffect(() => setPaused(reduced), [reduced]);
  useEffect(() => {
    const video = film.current;
    const controller = new AbortController();
    let url;
    const canPlay = () => startup.report('film');
    const fail = () => {
      if (controller.signal.aborted) return;
      setFailed(true);
      startup.report('film');
    };
    video.addEventListener('canplay', canPlay);
    video.addEventListener('error', fail);
    downloadFilm(controller.signal, startup).then(blob => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      video.src = url;
      video.load();
    }).catch(fail);
    return () => {
      controller.abort();
      video.removeEventListener('canplay', canPlay);
      video.removeEventListener('error', fail);
      if (url) URL.revokeObjectURL(url);
    };
  }, [startup]);
  useEffect(() => {
    if (!ready || failed) return;
    const video = film.current;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.01 || paused) video.pause();
      else video.play().catch(() => setPlaying(false));
    }, { threshold: [0, 0.01] });
    io.observe(video.closest('section'));
    return () => io.disconnect();
  }, [paused, ready, failed]);
  const toggle = () => {
    setPaused(playing);
    if (playing) film.current.pause();
    else film.current.play().catch(() => setPlaying(false));
  };
  return (
    <section id="hero">
      <div className="film">
        {failed ? <img src="/film/cover.jpg" alt="" /> :
          <video ref={film} poster="/film/cover.jpg" muted loop playsInline aria-hidden="true"
            preload="auto" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />}
      </div>
      <h1>
        <span><b>{ru ? 'Сухофрукты, бобовые' : 'Dried fruits, legumes'}</b></span>
        <span><b>{ru ? 'и орехи из Узбекистана' : '& nuts from Uzbekistan'}</b></span>
      </h1>
      <p>{ru ? 'Закупаем урожай у фермеров, перерабатываем на своих предприятиях и поставляем более чем в 55 стран.' : 'We work directly with farmers, process the harvest at our own facilities and ship to over 55 countries.'}</p>
      {!failed && <button className="play" onClick={toggle} aria-label={playing ? (ru ? 'Пауза' : 'Pause video') : (ru ? 'Смотреть видео' : 'Play video')}>
        {playing ? <Pause /> : <Play />}
      </button>}
    </section>
  );
}
