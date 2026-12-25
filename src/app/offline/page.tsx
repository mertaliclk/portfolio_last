import type { Metadata } from 'next';
import { OffTheMap } from '@/components/off-the-map';

export const metadata: Metadata = { title: 'Offline | Mert Ali Çelik', robots: { index: false } };

/** Stands in for pages that were never opened on this device. */
export default function OfflinePage() {
  return (
    <OffTheMap title="You’re offline">
      <p>Pages you have opened before still work, and so does King’s Run. This one needs a connection.</p>
      <div className="hero-actions">
        {/* An empty address asks for the current page again. */}
        <a className="action primary-action" href="">
          Try again
        </a>
      </div>
    </OffTheMap>
  );
}
