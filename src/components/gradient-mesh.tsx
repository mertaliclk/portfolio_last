'use client';

/**
 * Lightweight CSS-only animated gradient mesh.
 * Renders 2-3 soft blurred blobs that drift slowly behind content.
 * No canvas, no JS animation loop — pure CSS transforms.
 * Uses higher opacity for light mode, subtle for dark mode.
 * On mobile, renders only 2 blobs for GPU performance.
 */
export function GradientMesh({ variant = 'default' }: { variant?: 'default' | 'alt' }) {
  const allBlobs =
    variant === 'default'
      ? [
          'bg-primary/20 dark:bg-primary/[0.07] top-[10%] left-[15%] w-[40%] h-[40%] animate-drift-1',
          'bg-primary/15 dark:bg-primary/[0.05] bottom-[10%] right-[10%] w-[35%] h-[50%] animate-drift-2',
          'bg-emerald-500/10 dark:bg-emerald-500/[0.04] top-[50%] left-[50%] w-[30%] h-[30%] animate-drift-3 hidden sm:block',
        ]
      : [
          'bg-primary/15 dark:bg-primary/[0.06] bottom-[15%] right-[20%] w-[45%] h-[35%] animate-drift-2',
          'bg-emerald-400/10 dark:bg-emerald-400/[0.04] top-[20%] left-[10%] w-[30%] h-[45%] animate-drift-3',
          'bg-primary/15 dark:bg-primary/[0.05] top-[60%] right-[50%] w-[25%] h-[25%] animate-drift-1 hidden sm:block',
        ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {allBlobs.map((cls, i) => (
        <div key={i} className={`absolute rounded-full blur-3xl will-change-transform ${cls}`} />
      ))}
    </div>
  );
}
