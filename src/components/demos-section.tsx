'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { PixelIcon } from '@/components/pixel-icons';
import { BosphorusDash } from '@/components/bosphorus-dash';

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

const DEMOS = [
  {
    id: 'pathfinding',
    category: 'Algorithms',
    title: 'Pathfinding Visualizer',
    description:
      'Draw walls or generate mazes, then compare BFS, DFS, Dijkstra, and A* pathfinding algorithms.',
    icon: Route,
    component: PathfindingVisualizer,
  },
  {
    id: 'sorting',
    category: 'Algorithms',
    title: 'Sorting Visualizer',
    description:
      'Compare 5 sorting algorithms (Bubble, Selection, Insertion, Quick, Merge) with adjustable speed control.',
    icon: ArrowDownAZ,
    component: SortingVisualizer,
  },
  {
    id: 'kmeans',
    category: 'AI & tools',
    title: 'K-Means Clustering',
    description: 'Click to place data points, choose k, and watch centroids converge in real time.',
    icon: Brain,
    component: KMeansVisualizer,
  },
  {
    id: 'complexity',
    category: 'Algorithms',
    title: 'Big-O Explorer',
    description: 'Compare Big-O growth curves (O(1) to O(2ⁿ)) interactively as input size changes.',
    icon: BarChart3,
    component: ComplexityExplorer,
  },
  {
    id: 'security',
    category: 'AI & tools',
    title: 'Security Playground',
    description: 'Analyze password strength, explore hashing, or encrypt text with the Caesar cipher.',
    icon: Shield,
    component: SecurityPlayground,
  },
  {
    id: 'neural',
    category: 'AI & tools',
    title: 'Neural Perceptron',
    description:
      'Explore a single neuron with switchable activation functions (Sigmoid, ReLU, Tanh, Step) and live graph.',
    icon: Network,
    component: NeuralNetworkDemo,
  },
  {
    id: 'memory',
    category: 'Games',
    title: 'Memory Card Game',
    description: 'Flip cards to find matching pairs. Test your memory across three difficulty levels.',
    icon: Layers,
    component: MemoryCardGame,
  },
  {
    id: 'bst',
    category: 'Algorithms',
    title: 'Binary Search Tree',
    description:
      'Insert, delete, and search nodes. Animate in-order, pre-order, post-order, and level-order traversals.',
    icon: GitBranch,
    component: BSTVisualizer,
  },
  {
    id: 'game2048',
    category: 'Games',
    title: '2048 Puzzle',
    description: 'Slide tiles to merge numbers. Play yourself or let the AI auto-solve.',
    icon: Gamepad2,
    component: Game2048,
  },
  {
    id: 'tictactoe',
    category: 'Games',
    title: 'Tic-Tac-Toe vs AI',
    description: 'Choose the difficulty and try to get three in a row before the computer does.',
    icon: Grid3X3,
    component: TicTacToe,
  },
];

const categories = ['Algorithms', 'AI & tools', 'Games'];

export function DemosSection() {
  const [category, setCategory] = useState(categories[0]);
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
          <BosphorusDash />
          <div>
            <div className="switches" role="group" aria-label="Demo category">
              {categories.map((name) => (
                <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
                  {name}
                </button>
              ))}
            </div>
            {DEMOS.filter((demo) => demo.category === category).map((demo) => (
              <Dialog key={demo.id}>
                <DialogTrigger className="launch-demo">
                  <demo.icon size={20} />
                  {demo.title}
                  <Play className="ml-auto" size={16} />
                </DialogTrigger>
                <DialogContent className="demo-dialog w-[95vw] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-xl p-4 sm:p-7">
                  <DialogTitle className="font-headline text-2xl font-bold pr-8">
                    {demo.title}
                  </DialogTitle>
                  <DialogDescription className="pr-4">{demo.description}</DialogDescription>
                  <div className="min-w-0">
                    <demo.component />
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
