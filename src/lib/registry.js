// Shared runtime state: the Lenis instance (its velocity speeds up the DNA)
// and whether the visitor asked for reduced motion.
export const runtime = { lenis: null, reduced: false };

export const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;

// the desktop layout (and the 3D DNA) starts here; below it the page stacks
export const DESKTOP = '(min-width: 1024px)';
