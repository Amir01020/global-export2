import { useEffect, useRef } from 'react';
import { addDust } from '../lib/dust';

// Floating dust over a dark section's background (see lib/dust.js).
export default function Dust() {
  const ref = useRef(null);
  useEffect(() => addDust(ref.current), []);
  return <canvas className="dust" ref={ref} aria-hidden="true" />;
}
