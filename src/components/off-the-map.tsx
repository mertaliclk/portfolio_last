import { KingsRun } from '@/components/kings-run';
import { Page } from '@/components/page';

/** Pages without content of their own: King keeps the visitor company. */
export function OffTheMap({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Page className="playground off-the-map">
      <div className="wrap play-layout">
        <div>
          <h1>{title}</h1>
          {children}
        </div>
        <KingsRun />
      </div>
    </Page>
  );
}
