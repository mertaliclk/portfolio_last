import Image from 'next/image';
import type { SkyIcon as SkyName } from '@/lib/sky';

export function Wordmark() {
  return (
    <span className="wordmark" aria-hidden="true">
      <Image src="/favicon.svg" alt="" width={42} height={37} unoptimized />
      MAÇ
    </span>
  );
}

const sprites = {
  folder: (
    <>
      <path fill="#ff993d" d="M2 5h1V4h7v1h1v1h10v1h1v12H2z" />
      <path fill="#ffda70" d="M2 9h20v10H2z" />
      <path fill="#fff3b2" d="M3 10h18v1H3z" />
      <path fill="#ffac39" d="M3 17h18v2H3z" />
      <path d="M2 5h1V4h7v1h1v1h10v1h1v12h-1v1H3v-1H2zM2 9h20" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  pad: (
    <>
      <path
        fill="#a599ff"
        stroke="currentColor"
        strokeWidth="1.6"
        d="M5 6h14v1h2v3h1v8h-1v1h-3v-1h-1v-2H7v2H6v1H3v-1H2v-8h1V7h2z"
      />
      <path fill="#e5dcff" d="M5 7h14v1H5z" />
      <path fill="currentColor" d="M7 9h2v2h2v2H9v2H7v-2H5v-2h2zM16 9h3v3h-3zM13 12h3v3h-3z" />
      <path fill="#ff9940" d="M17 10h1v1h-1z" />
    </>
  ),
  badge: (
    <>
      <path fill="#8ee0e8" stroke="currentColor" strokeWidth="1.6" d="M2 6h20v14H2z" />
      <path fill="#ff9536" stroke="currentColor" strokeWidth="1.6" d="M10 3h4v5h-4z" />
      <path fill="currentColor" d="M7 10h3v3H7zm-2 4h7v3H5zm9-3h5v1h-5zm0 3h4v1h-4z" />
    </>
  ),
  mail: (
    <>
      <path fill="#fff4db" stroke="currentColor" strokeWidth="1.6" d="M2 5h20v14H2z" />
      <path
        fill="#ff9a46"
        stroke="currentColor"
        strokeWidth="1.6"
        d="M2 6h2v2h3v2h3v2h4v-2h3V8h3V6h2V5H2z"
      />
    </>
  ),
};

export function PixelIcon({ name }: { name: keyof typeof sprites }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="42"
      height="42"
      fill="none"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {sprites[name]}
    </svg>
  );
}

const cloud = (
  <>
    <path fill="#f4f8fb" stroke="currentColor" d="M2.5 7.5h1v-1h2v-2h1v-1h4v1h1v2h1v1h1v3h-11z" />
    <path fill="#b9cbd8" d="M3 9h10v1H3z" />
  </>
);
const sun = (
  <>
    <path fill="#ffb545" stroke="currentColor" d="M5.5 6.5h1v-1h3v1h1v3h-1v1h-3v-1h-1z" />
    <path fill="#ff933e" d="M7 1h2v2H7zM7 13h2v2H7zM1 7h2v2H1zM13 7h2v2h-2zM3 3h1v1H3zM12 3h1v1h-1zM3 12h1v1H3zM12 12h1v1h-1z" />
  </>
);
const moon = (
  <>
    <path fill="#ffd27a" stroke="currentColor" d="M6.5 2.5h3v1h-1v1h-1v4h1v1h1v1h4v1h-1v1h-1v1h-5v-1h-2v-1h-1v-2h-1v-4h1v-2h1v-1h1z" />
    <path fill="#ffd27a" d="M12 4h1v1h-1zM13 7h1v1h-1z" />
  </>
);
const skies: Record<SkyName, React.ReactNode> = {
  clear: sun,
  some: (
    <>
      <path fill="#ffb545" stroke="currentColor" d="M8.5 3.5h1v-1h3v1h1v3h-1v1h-3v-1h-1z" />
      <g transform="translate(0 3)">{cloud}</g>
    </>
  ),
  cloud: <g transform="translate(0 1)">{cloud}</g>,
  fog: <path fill="currentColor" d="M2 4h9v1H2zM5 7h9v1H5zM2 10h9v1H2zM5 13h9v1H5z" />,
  rain: (
    <>
      <g transform="translate(0 -2)">{cloud}</g>
      <path fill="#2f8fe0" d="M4 11h1v2H4zM8 10h1v2H8zM11 12h1v2h-1zM6 13h1v2H6z" />
    </>
  ),
  snow: (
    <>
      <g transform="translate(0 -2)">{cloud}</g>
      <path fill="#7fb9e6" d="M4 10h1v1H4zM8 11h1v1H8zM11 10h1v1h-1zM6 13h1v1H6zM10 13h1v1h-1z" />
    </>
  ),
  storm: (
    <>
      <g transform="translate(0 -2)">{cloud}</g>
      <path fill="#ffb01f" d="M8 9h2v2h1v1h-1v1H9v1H8v1H7v-3H6v-1h1v-1h1z" />
    </>
  ),
};

export function SkyIcon({ name, daylight }: { name: SkyName; daylight: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="28" height="28" fill="none" aria-hidden="true" shapeRendering="crispEdges">
      {name === 'clear' && !daylight ? moon : skies[name]}
    </svg>
  );
}
