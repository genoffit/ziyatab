/* Xətti ikonlar — hamısı currentColor ilə rənglənir. */

const base = (size, stroke) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: stroke,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

export const Home = ({ size = 22, stroke = 1.8, filled }) => (
  <svg {...base(size, stroke)} fill={filled ? "currentColor" : "none"}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
  </svg>
);

export const Compass = ({ size = 22, stroke = 1.8 }) => (
  <svg {...base(size, stroke)}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5z" />
  </svg>
);

export const Bookmark = ({ size = 22, stroke = 1.8, filled }) => (
  <svg {...base(size, stroke)} fill={filled ? "currentColor" : "none"}>
    <path d="M6 4h12v17l-6-4.2L6 21z" />
  </svg>
);

export const User = ({ size = 22, stroke = 1.8, filled }) => (
  <svg {...base(size, stroke)} fill={filled ? "currentColor" : "none"}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.8 20.5c.9-3.7 3.7-5.7 7.2-5.7s6.3 2 7.2 5.7" />
  </svg>
);

export const Search = ({ size = 20, stroke = 1.9 }) => (
  <svg {...base(size, stroke)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </svg>
);

export const ChevronLeft = ({ size = 22, stroke = 2 }) => (
  <svg {...base(size, stroke)}>
    <path d="m14.5 5-7 7 7 7" />
  </svg>
);

export const Dots = ({ size = 22, stroke = 2 }) => (
  <svg {...base(size, stroke)}>
    <circle cx="12" cy="5" r=".6" fill="currentColor" />
    <circle cx="12" cy="12" r=".6" fill="currentColor" />
    <circle cx="12" cy="19" r=".6" fill="currentColor" />
  </svg>
);

export const Star = ({ size = 22, stroke = 1.8, filled }) => (
  <svg {...base(size, stroke)} fill={filled ? "currentColor" : "none"}>
    <path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z" />
  </svg>
);

export const Pen = ({ size = 22, stroke = 1.8 }) => (
  <svg {...base(size, stroke)}>
    <path d="M4 20h4L20 8a2.1 2.1 0 0 0-3-3L5 17z" />
    <path d="m14.5 6.5 3 3" />
  </svg>
);

export const TypeIcon = ({ size = 22, stroke = 1.9 }) => (
  <svg {...base(size, stroke)}>
    <path d="M5 7V5.5h14V7" />
    <path d="M12 5.5V19" />
    <path d="M9.5 19h5" />
  </svg>
);

export const Menu = ({ size = 22, stroke = 1.9 }) => (
  <svg {...base(size, stroke)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const Bold = ({ size = 18, stroke = 2 }) => (
  <svg {...base(size, stroke)}>
    <path d="M7 5h5.5a3.5 3.5 0 0 1 0 7H7z" />
    <path d="M7 12h6.5a3.5 3.5 0 0 1 0 7H7z" />
  </svg>
);

export const Copy = ({ size = 18, stroke = 1.8 }) => (
  <svg {...base(size, stroke)}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M15 6.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h.5" />
  </svg>
);

export const Send = ({ size = 18, stroke = 1.8 }) => (
  <svg {...base(size, stroke)}>
    <path d="M20.5 3.5 11 13" />
    <path d="M20.5 3.5 14.5 20.5l-3.5-7.5-7.5-3.5z" />
  </svg>
);

export const Close = ({ size = 20, stroke = 2 }) => (
  <svg {...base(size, stroke)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const Refresh = ({ size = 20, stroke = 1.9 }) => (
  <svg {...base(size, stroke)}>
    <path d="M20 12a8 8 0 1 1-2.5-5.8" />
    <path d="M20 4v4.5h-4.5" />
  </svg>
);

export const Clock = ({ size = 16, stroke = 1.8 }) => (
  <svg {...base(size, stroke)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 1.8" />
  </svg>
);
