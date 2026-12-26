const clamp = n => Math.max(0,Math.min(1,n));
function ease(n) {
  const u = clamp(n);
  return u*u*(3-2*u);
}

// Map the sticky travel and the live ceramic rim from CSS pixels into
// the camera's six-unit frustum. A reverse scroll unwinds the same pour.
export function bowlTransition(root, canvas) {
  const stage = canvas.parentElement;
  const about = root.querySelector('#about');
  const track = root.querySelector('.pour-track');
  const bowl = root.querySelector('.bowl');
  const anchor = root.querySelector('#products');
  let skip = false, previous;
  const finish = e => {
    if (e.target.closest('button, a') || e.type === 'selectfruit') skip = true;
  };
  track.addEventListener('pointerdown', finish);
  track.addEventListener('focusin', finish);
  track.addEventListener('selectfruit', finish);

  return {
    sample() {
      const { top, bottom } = about.getBoundingClientRect();
      const rect = bowl.getBoundingClientRect();
      const { height, width } = canvas.getBoundingClientRect();
      const hold = anchor.offsetTop;
      const rim = rect.top + rect.height*.51;
      if (bottom > height*1.1) skip = false;
      const flow = clamp((height*1.1-bottom)/(height*1.1 + (skip ? 0 : hold-48)));
      // Keep the finished catalogue stable when a browser scrolls the
      // focused control into view. Rewind only as the bowl leaves the pin.
      if (flow >= 1) skip = true;
      const fill = ease((flow-.565)/.418);
      const fade = ease((height-top)/(.38*height))*(1-ease((flow-.947)/.053));
      const veil = 1-ease((flow-.15)/.27);
      const signature = [width, height, rect.left, rect.top, rect.width, flow, fade].join();
      if (signature !== previous) {
        previous = signature;
        track.style.setProperty('--reveal',ease((flow-.86)/.135));
        track.toggleAttribute('data-pouring',flow < .86);
        track.style.setProperty('--detail',ease((flow-.56)/.29));
        stage.style.opacity = fade;
        stage.style.setProperty('--veil',veil);
        bowl.style.setProperty('--drop', (1-fill)*53+'%');
        bowl.style.setProperty('--empty', 1-ease((fill-.7)/.3));
        // Occlusion follows the curved lip rather than clipping at a flat line.
        if (flow > .38 && flow < 1) {
          const edge = [[0,.40],[.05,.44],[.10,.47],[.22,.50],[.42,.515],[.58,.515],
            [.78,.50],[.90,.47],[.95,.44],[1,.40]];
          const points = edge.map(([x,y]) => (rect.left+x*rect.width)+'px '+(rect.top+y*rect.height)+'px');
          canvas.style.clipPath = 'polygon(0 0,' + points.join(',') + ',100% 0)';
        } else canvas.style.clipPath = '';
      }
      return {
        flow, center: 6*((rect.left + rect.width*.5)-width*.5)/height,
        rimY: 3 - 6*rim/height, diameter: 6*rect.width*.92/height,
      };
    },
    dispose() {
      track.removeEventListener('pointerdown',finish);
      track.removeEventListener('focusin',finish);
      track.removeEventListener('selectfruit',finish);
      track.removeAttribute('data-pouring');
      track.style.removeProperty('--reveal');
      track.style.removeProperty('--detail');
      stage.style.removeProperty('--veil');
      stage.style.removeProperty('opacity');
      canvas.style.removeProperty('clip-path');
      bowl.style.removeProperty('--drop');
      bowl.style.removeProperty('--empty');
    },
  };
}
