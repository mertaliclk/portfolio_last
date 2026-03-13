'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { GradientMesh } from '@/components/gradient-mesh';
import { Route, Brain, BarChart3, Shield, ArrowDownAZ, Network, GitBranch, Gamepad2, Grid3X3, Layers, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DemoLoader = () => (
  <div className="flex flex-col items-center justify-center h-48 gap-3">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    <span className="text-xs text-muted-foreground animate-pulse">Loading demo...</span>
  </div>
);

const SortingVisualizer = dynamic(() => import('@/components/sorting-visualizer').then(m => m.SortingVisualizer), { loading: DemoLoader, ssr: false });
const NeuralNetworkDemo = dynamic(() => import('@/components/neural-network-demo').then(m => m.NeuralNetworkDemo), { loading: DemoLoader, ssr: false });
const PathfindingVisualizer = dynamic(() => import('@/components/pathfinding-visualizer').then(m => m.PathfindingVisualizer), { loading: DemoLoader, ssr: false });
const KMeansVisualizer = dynamic(() => import('@/components/kmeans-visualizer').then(m => m.KMeansVisualizer), { loading: DemoLoader, ssr: false });
const ComplexityExplorer = dynamic(() => import('@/components/complexity-explorer').then(m => m.ComplexityExplorer), { loading: DemoLoader, ssr: false });
const SecurityPlayground = dynamic(() => import('@/components/security-playground').then(m => m.SecurityPlayground), { loading: DemoLoader, ssr: false });
const BSTVisualizer = dynamic(() => import('@/components/bst-visualizer').then(m => m.BSTVisualizer), { loading: DemoLoader, ssr: false });
const Game2048 = dynamic(() => import('@/components/game-2048').then(m => m.Game2048), { loading: DemoLoader, ssr: false });
const MemoryCardGame = dynamic(() => import('@/components/memory-card-game').then(m => m.MemoryCardGame), { loading: DemoLoader, ssr: false });
const TicTacToe = dynamic(() => import('@/components/tic-tac-toe').then(m => m.TicTacToe), { loading: DemoLoader, ssr: false });

const DEMOS = [
  {
    id: 'pathfinding',
    title: 'Pathfinding Visualizer',
    description: 'Draw walls or generate mazes, then compare BFS, DFS, Dijkstra, and A* pathfinding algorithms.',
    icon: Route,
    component: PathfindingVisualizer,
    wide: true,
  },
  {
    id: 'sorting',
    title: 'Sorting Algorithm Visualizer',
    description: 'Compare 5 sorting algorithms (Bubble, Selection, Insertion, Quick, Merge) with adjustable speed control.',
    icon: ArrowDownAZ,
    component: SortingVisualizer,
    wide: false,
  },
  {
    id: 'kmeans',
    title: 'K-Means Clustering',
    description: 'Click to place data points, choose k, and watch centroids converge in real time.',
    icon: Brain,
    component: KMeansVisualizer,
    wide: false,
  },
  {
    id: 'complexity',
    title: 'Algorithm Complexity Explorer',
    description: 'Compare Big-O growth curves (O(1) to O(2ⁿ)) interactively as input size changes.',
    icon: BarChart3,
    component: ComplexityExplorer,
    wide: false,
  },
  {
    id: 'security',
    title: 'Security Playground',
    description: 'Analyze password strength, explore hashing, or encrypt text with the Caesar cipher.',
    icon: Shield,
    component: SecurityPlayground,
    wide: false,
  },
  {
    id: 'neural',
    title: 'Neural Network Perceptron',
    description: 'Explore a single neuron with switchable activation functions (Sigmoid, ReLU, Tanh, Step) and live graph.',
    icon: Network,
    component: NeuralNetworkDemo,
    wide: false,
  },
  {
    id: 'memory',
    title: 'Memory Card Game',
    description: 'Flip cards to find matching pairs. Test your memory across three difficulty levels.',
    icon: Layers,
    component: MemoryCardGame,
    wide: false,
  },
  {
    id: 'bst',
    title: 'Binary Search Tree',
    description: 'Insert, delete, and search nodes. Animate in-order, pre-order, post-order, and level-order traversals.',
    icon: GitBranch,
    component: BSTVisualizer,
    wide: true,
  },
  {
    id: 'game2048',
    title: '2048 Puzzle',
    description: 'Slide tiles to merge numbers. Play yourself or let the AI auto-solve.',
    icon: Gamepad2,
    component: Game2048,
    wide: false,
  },
  {
    id: 'tictactoe',
    title: 'Tic-Tac-Toe vs AI',
    description: 'Challenge an unbeatable AI. Pick your difficulty and try to win.',
    icon: Grid3X3,
    component: TicTacToe,
    wide: false,
  },
];

export function DemosSection() {
  const { ref: sectionRef, isVisible } = useScrollAnimation();
  const [loadedDemos, setLoadedDemos] = useState<Set<string>>(new Set());

  const toggleDemo = (id: string) => {
    setLoadedDemos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section id="demos" ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-background/80 backdrop-blur-sm relative overflow-hidden">
      <GradientMesh variant="alt" />
      <div className={`container mx-auto px-4 md:px-6 relative z-10 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="text-center space-y-3 mb-12">
          <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl heading-gradient">
            Interactive Playground
          </h2>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed">
            Hands-on demos and games showcasing core CS, ML, and security concepts. Play, explore, and learn.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 max-w-6xl mx-auto">
          {DEMOS.map((demo, index) => {
            const Icon = demo.icon;
            const isLoaded = loadedDemos.has(demo.id);
            return (
              <div
                key={demo.id}
                className={`transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${demo.wide ? 'lg:col-span-2' : ''}`}
                style={{ transitionDelay: isVisible ? `${index * 100}ms` : '0ms' }}
              >
                <Card className="h-full card-hover border-2 border-border/40">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-headline text-xl flex items-center gap-2">
                        <Icon className="w-5 h-5 text-primary" />
                        {demo.title}
                      </CardTitle>
                      <Button
                        variant={isLoaded ? 'secondary' : 'default'}
                        size="sm"
                        onClick={() => toggleDemo(demo.id)}
                        className={`shrink-0 btn-interaction ${!isLoaded ? 'hover:shadow-[0_0_15px_hsl(var(--primary)/0.45)]' : ''}`}
                      >
                        <Play className={`h-3.5 w-3.5 mr-1.5 ${isLoaded ? 'rotate-90' : ''} transition-transform duration-300`} />
                        {isLoaded ? 'Close' : 'Launch'}
                      </Button>
                    </div>
                    <CardDescription>{demo.description}</CardDescription>
                  </CardHeader>
                  <AnimatePresence initial={false}>
                    {isLoaded && (
                      <motion.div
                        key={`demo-${demo.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <CardContent>
                          <demo.component />
                        </CardContent>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
