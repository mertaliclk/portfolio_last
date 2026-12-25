'use client';

import { useState, type ComponentProps } from 'react';
import Link from 'next/link';

/** Loads the next page at the first sign of interest, so that pictures can travel to it. */
export function PageLink(props: ComponentProps<typeof Link>) {
  const [wanted, setWanted] = useState(false);
  const want = () => setWanted(true);
  return <Link {...props} prefetch={wanted ? null : false} onPointerEnter={want} onFocus={want} />;
}
