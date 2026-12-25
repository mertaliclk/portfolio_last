'use client';

import { useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { PixelIcon } from '@/components/pixel-icons';
import { KingsRun } from '@/components/kings-run';
import { demos } from '@/data/demos';

import {
  Route,
  Brain,
  BarChart3,
  Shield,
  ArrowDownAZ,
  Network,
  GitBranch,
  Gamepad2,
  Grid3X3,
  Layers,
  Play,
  type LucideIcon,
} from 'lucide-react';

const DemoLoader = () => (
  <div className="flex flex-col items-center justify-center h-48 gap-3">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    <span className="text-xs text-muted-foreground animate-pulse">Loading demo...</span>
  </div>
);

const SortingVisualizer = dynamic(
  () => import('@/components/sorting-visualizer').then((m) => m.SortingVisualizer),
  { loading: DemoLoader, ssr: false },
);
const NeuralNetworkDemo = dynamic(
  () => import('@/components/neural-network-demo').then((m) => m.NeuralNetworkDemo),
  { loading: DemoLoader, ssr: false },
);
const PathfindingVisualizer = dynamic(
  () => import('@/components/pathfinding-visualizer').then((m) => m.PathfindingVisualizer),
  { loading: DemoLoader, ssr: false },
);
const KMeansVisualizer = dynamic(
  () => import('@/components/kmeans-visualizer').then((m) => m.KMeansVisualizer),
  { loading: DemoLoader, ssr: false },
);
const ComplexityExplorer = dynamic(
  () => import('@/components/complexity-explorer').then((m) => m.ComplexityExplorer),
  { loading: DemoLoader, ssr: false },
);
const SecurityPlayground = dynamic(
  () => import('@/components/security-playground').then((m) => m.SecurityPlayground),
  { loading: DemoLoader, ssr: false },
);
const BSTVisualizer = dynamic(() => import('@/components/bst-visualizer').then((m) => m.BSTVisualizer), {
  loading: DemoLoader,
  ssr: false,
});
const Game2048 = dynamic(() => import('@/components/game-2048').then((m) => m.Game2048), {
  loading: DemoLoader,
  ssr: false,
});
const MemoryCardGame = dynamic(
  () => import('@/components/memory-card-game').then((m) => m.MemoryCardGame),
  { loading: DemoLoader, ssr: false },
);
const TicTacToe = dynamic(() => import('@/components/tic-tac-toe').then((m) => m.TicTacToe), {
  loading: DemoLoader,
  ssr: false,
});

const looks: Record<(typeof demos)[number]['id'], { icon: LucideIcon; demo: React.ReactNode }> = {
  pathfinding: { icon: Route, demo: <PathfindingVisualizer /> },
  sorting: { icon: ArrowDownAZ, demo: <SortingVisualizer /> },
  kmeans: { icon: Brain, demo: <KMeansVisualizer /> },
  complexity: { icon: BarChart3, demo: <ComplexityExplorer /> },
  security: { icon: Shield, demo: <SecurityPlayground /> },
  neural: { icon: Network, demo: <NeuralNetworkDemo /> },
  memory: { icon: Layers, demo: <MemoryCardGame /> },
  bst: { icon: GitBranch, demo: <BSTVisualizer /> },
  game2048: { icon: Gamepad2, demo: <Game2048 /> },
  tictactoe: { icon: Grid3X3, demo: <TicTacToe /> },
};

const categories = ['Algorithms', 'AI & tools', 'Games'];

function watchHash(tell: () => void) {
  window.addEventListener('hashchange', tell);
  return () => window.removeEventListener('hashchange', tell);
}

function close() {
  history.replaceState(null, '', '#demos');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function DemosSection() {
  const [category, setCategory] = useState<string>(categories[0]);
  // The address decides which demo is open, so a demo can be shared and the back button closes it.
  const hash = useSyncExternalStore(watchHash, () => location.hash, () => '');
  const demo = demos.find(({ id }) => hash === '#demo-' + id);
  return (
    <section className="playground" id="demos" aria-labelledby="play-title">
      <div className="wrap block-section">
        <div className="section-heading">
          <h2 id="play-title">
            <PixelIcon name="pad" />
            Playground
          </h2>
        </div>
        <div className="play-layout">
          <KingsRun />
          <div>
            <div className="switches" role="group" aria-label="Demo category">
              {categories.map((name) => (
                <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
                  {name}
                </button>
              ))}
            </div>
            {demos.map(({ id, title, category: shelf }) => {
              const { icon: Icon } = looks[id];
              return (
                <a key={id} id={'demo-' + id} hidden={shelf !== category} className="launch-demo" href={'#demo-' + id}>
                  <Icon size={20} />
                  {title}
                  <Play className="ml-auto" size={16} />
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <Dialog open={!!demo} onOpenChange={(open) => open || close()}>
        {demo && (
          <DialogContent className="demo-dialog w-[95vw] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-xl p-4 sm:p-7">
            <DialogTitle className="font-headline text-2xl font-bold pr-8">{demo.title}</DialogTitle>
            <DialogDescription className="pr-4">{demo.description}</DialogDescription>
            <div className="min-w-0">{looks[demo.id].demo}</div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
