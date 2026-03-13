'use client';

/**
 * Alternating section dividers for visual variety.
 * variant="line"  — classic gradient line (default)
 * variant="wave"  — SVG wave separator
 * variant="dots"  — three animated dots
 * flip            — mirror vertically (for bottom of section)
 */
export function SectionDivider({ variant = 'line', flip = false }: { variant?: 'line' | 'wave' | 'dots'; flip?: boolean }) {
  if (variant === 'wave') {
    return (
      <div className={`w-full overflow-hidden leading-[0] ${flip ? 'rotate-180' : ''}`} aria-hidden="true">
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="w-full h-[30px] md:h-[50px]"
        >
          <path
            d="M0,30 C200,55 400,5 600,30 C800,55 1000,5 1200,30 L1200,60 L0,60 Z"
            className="fill-background"
          />
          <path
            d="M0,32 C200,57 400,7 600,32 C800,57 1000,7 1200,32"
            fill="none"
            className="stroke-primary/20"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'dots') {
    return (
      <div className="flex items-center justify-center gap-2 py-6" aria-hidden="true">
        <span className="w-1.5 h-1.5 rounded-full bg-primary/30 animate-pulse" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-primary/50 animate-pulse" style={{ animationDelay: '150ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-primary/30 animate-pulse" style={{ animationDelay: '300ms' }} />
      </div>
    );
  }

  // Default: gradient line
  return <div className="section-divider mx-auto max-w-xs" aria-hidden="true" />;
}
