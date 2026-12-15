// The mouse, in client pixels, shared by the 3D DNA and the dust.
// Touch is ignored: there is nothing to hover on a phone.
export const pointer = { x: -1e5, y: -1e5, active: false };

let started = false;
export function trackPointer() {
  if (started || typeof window === 'undefined') return;
  started = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    },
    { passive: true },
  );
  document.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget) pointer.active = false; // left the window
  });
  window.addEventListener('blur', () => (pointer.active = false));
}
