import Image from 'next/image';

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
