import { useContext, useEffect, useState } from 'react';
import { Startup } from '../lib/startup';
import Logo from './Logo';

export default function Preloader({ ru, reduced, onReady }) {
  const startup = useContext(Startup);
  const [finished, setFinished] = useState(false);
  const [value, setValue] = useState(0);
  const [stalled, setStalled] = useState(false);

  useEffect(() => {
    if (finished) return;
    let frame, shown = 0, previous = 0;
    let last = performance.now(), lastChange = last;
    const tick = now => {
      const target = startup.percent;
      if (target !== previous) {
        lastChange = now;
        previous = target;
      }
      setStalled(now - lastChange > 18000);
      // Catch up to real progress without ever getting ahead of it.
      shown = reduced ? target : Math.min(target, shown + Math.min(70, now - last)*.105);
      last = now;
      setValue(Math.floor(shown));
      if (shown >= 100) setFinished(true);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [startup, reduced, finished]);

  useEffect(() => {
    if (!finished) return;
    if (reduced) return onReady();
    const id = setTimeout(onReady, 500);
    return () => clearTimeout(id);
  }, [finished, reduced, onReady]);

  return (
    <div className={finished ? 'preloader complete' : 'preloader'} style={{ '--progress': value/100 }}>
      <div className="drawing" aria-hidden="true">
        <Logo symbol className="outline" />
        <Logo symbol className="ink" />
      </div>
      <Logo className="signature" />
      {stalled && <button className="link" onClick={onReady}>{ru ? 'Продолжить без ожидания' : 'Continue without waiting'}</button>}
      <div className="percent" role="progressbar" aria-valuenow={value} aria-label={ru ? 'Загрузка сайта' : 'Loading website'}>
        {value}<span>%</span>
      </div>
      <div className="progress-line" />
    </div>
  );
}
