// One icon family: 24px grid, 1.6 stroke, round caps.
const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  // "forward" in RTL reading order points left; mirrored automatically with .mirror
  arrow: <path d="M19 12H5m6-6-6 6 6 6" />,
  back: <path d="M5 12h14m-6-6 6 6-6 6" />,
  play: <path d="M7 5v14l11-7Z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  volume: <><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  map: <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" /><path d="M9 4v14M15 6v14" /></>,
  download: <><path d="M12 4v11m-5-5 5 5 5-5" /><path d="M5 20h14" /></>,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
};

export function Icon({ name, className = "", label }) {
  return (
    <svg
      className={`ico ${className}`}
      viewBox="0 0 24 24"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

// Brand mark: a pair of eyes drawn as two plan circles joined by a bridge.
export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="33" height="33" rx="9" fill="var(--blue)" />
      <circle cx="11" cy="18" r="5.2" fill="none" stroke="var(--on-blue)" strokeWidth="2" />
      <circle cx="23" cy="18" r="5.2" fill="none" stroke="var(--on-blue)" strokeWidth="2" />
      <path d="M16.2 17.2q.8-1 1.6 0" fill="none" stroke="var(--on-blue)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12.2" cy="18" r="1.6" fill="var(--on-blue)" />
      <circle cx="24.2" cy="18" r="1.6" fill="var(--on-blue)" />
    </svg>
  );
}
