'use client';

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Page } from '@/components/page';
import { PageLink } from '@/components/page-link';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page className="wrap block-section off-the-map">
      <h1>Something broke on this page</h1>
      <p>Loading it again usually helps. If it doesn’t, the rest of the site still works.</p>
      <div className="hero-actions">
        <button className="action primary-action" type="button" onClick={reset}>
          <RefreshCw size={18} /> Load it again
        </button>
        <PageLink className="action" href="/">
          Back home
        </PageLink>
      </div>
    </Page>
  );
}
