import type { Metadata } from 'next';
import { OffTheMap } from '@/components/off-the-map';
import { PageLink } from '@/components/page-link';

export const metadata: Metadata = { title: 'Page not found | Mert Ali Çelik' };

export default function NotFound() {
  return (
    <OffTheMap title="This page isn’t on the map">
      <p>The address may have a typo, or the page has moved. Take King for a run, or head back.</p>
      <div className="hero-actions">
        <PageLink className="action primary-action" href="/">
          Back home
        </PageLink>
        <PageLink className="action" href="/projects/">
          All projects
        </PageLink>
      </div>
    </OffTheMap>
  );
}
