import { createContext } from 'react';

// Shares reflect the relative download and rendering work, not elapsed time.
const weights = { film: 60, dna: 15, macro: 18, globe: 7 };

export function createStartup() {
  const progress = { film: 0, dna: 0, macro: 0, globe: 0 };
  return {
    report(asset, fraction = 1) {
      progress[asset] = Math.max(progress[asset], Math.min(1, fraction));
    },
    get percent() {
      return Object.keys(weights).reduce((total, key) => total + progress[key]*weights[key], 0);
    },
  };
}

export const Startup = createContext(null);
