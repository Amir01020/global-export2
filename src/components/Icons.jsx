// Brand marks for the footer (lucide has no brand icons).
const S = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true };

export const Telegram = () => (
  <svg {...S}>
    <path d="M21.2 4.3 2.9 11.4c-1 .4-1 1.6.1 1.9l4.6 1.4 1.8 5.5c.2.7 1.1.9 1.6.4l2.6-2.5 4.7 3.5c.6.4 1.4.1 1.6-.6L22.7 5.6c.3-1-.6-1.8-1.5-1.3Z" fill="#fff" />
    <path d="m9.4 14.6 8.2-6.4-6.6 7.6-.3 3.1-1.3-4.3Z" fill="#c8e6f7" />
  </svg>
);

export const WhatsApp = () => (
  <svg {...S} stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 20.5 4.8 16A8.5 8.5 0 1 1 8 19.2l-4.5 1.3Z" />
    <path d="M9 8.6c.2-.5.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.1.2-.1.4 0 .6.5.9 1.4 1.8 2.4 2.3.2.1.4.1.6-.1l.6-.6c.2-.2.4-.2.7-.1l1.5.7c.3.1.4.3.4.5v.5c0 .4-.2.8-.6 1-.7.4-1.6.5-2.6.1-2.1-.8-3.8-2.4-4.7-4.4-.4-1-.4-2.1.1-2.8Z" fill="#fff" stroke="none" />
  </svg>
);

export const Instagram = () => (
  <svg {...S} stroke="#fff" strokeWidth="2" strokeLinecap="round">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="#fff" />
  </svg>
);

export const LinkedIn = () => (
  <svg {...S} stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16" />
  </svg>
);

export const Facebook = () => (
  <svg {...S} stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15.5 3.5h-2a4 4 0 0 0-4 4v3h-2.5v3.5h2.5v6.5h3.5V14h2.5l.5-3.5h-3V8a1 1 0 0 1 1-1h2V3.5Z" />
  </svg>
);
