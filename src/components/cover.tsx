import { ViewTransition } from 'react';
import Image from 'next/image';

/** Two pages that show the same cover share its name, so it moves from one to the other. */
export function Cover({ slug, first }: { slug: string; first?: boolean }) {
  return (
    <ViewTransition name={'cover-' + slug} share="travel" default="none">
      <Image
        className="cover"
        src={`/covers/${slug}.webp`}
        alt=""
        width={1024}
        height={512}
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : 'auto'}
      />
    </ViewTransition>
  );
}
