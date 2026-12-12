// Iconos de trazo, decorativos (el texto del botón o su aria-label da el nombre)

const comunes = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export const IconoCorazon = () => (
  <svg {...comunes}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </svg>
);

export const IconoLupa = () => (
  <svg {...comunes} strokeWidth={2.4}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.5-4.5" />
  </svg>
);

export const IconoCerrar = () => (
  <svg {...comunes} strokeWidth={2.6}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IconoEnlace = () => (
  <svg {...comunes}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);

export const IconoGota = () => (
  <svg {...comunes}>
    <path d="M12 3c-1 3-4 4-4 8a4 4 0 0 0 8 0c0-4-3-5-4-8Z" />
    <path d="M12 15v6" />
  </svg>
);

export const IconoChat = () => (
  <svg {...comunes}>
    <path d="M4 19l1.4-4A8 8 0 1 1 9 18.6Z" />
    <path d="M9 11h6M9 14h4" />
  </svg>
);

export const IconoRegalo = () => (
  <svg {...comunes}>
    <rect x="3" y="9" width="18" height="12" rx="2" />
    <path d="M12 9v12M3 13h18M12 9c-2-4-6-4-6-1.5S9 9 12 9Zm0 0c2-4 6-4 6-1.5S15 9 12 9Z" />
  </svg>
);

export const IconoWhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.4Z" />
  </svg>
);

export const IconoFlor = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <g fill="#F4B6C8">
      <circle cx="32" cy="15" r="12" />
      <circle cx="48" cy="27" r="12" />
      <circle cx="42" cy="46" r="12" />
      <circle cx="22" cy="46" r="12" />
      <circle cx="16" cy="27" r="12" />
    </g>
    <circle cx="32" cy="33" r="10" fill="#F3D2B3" />
    <circle cx="28" cy="29" r="3" fill="#fff" opacity=".7" />
  </svg>
);

export const IconoSol = () => (
  <svg {...comunes} className="sol">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
  </svg>
);

export const IconoLuna = () => (
  <svg {...comunes} className="luna">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);
