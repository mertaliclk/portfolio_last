'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Plus } from 'lucide-react';

interface Point {
  x: number;
  y: number;
  cluster: number;
}

interface Centroid {
  x: number;
  y: number;
}

const COLORS = [
  { dot: 'fill-blue-500', ring: 'stroke-blue-500', bg: 'bg-blue-500' },
  { dot: 'fill-red-500', ring: 'stroke-red-500', bg: 'bg-red-500' },
  { dot: 'fill-green-500', ring: 'stroke-green-500', bg: 'bg-green-500' },
  { dot: 'fill-amber-500', ring: 'stroke-amber-500', bg: 'bg-amber-500' },
  { dot: 'fill-purple-500', ring: 'stroke-purple-500', bg: 'bg-purple-500' },
];

const CSS_COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7'];

function generatePoints(n: number): Point[] {
  // Create clusters of points for a more interesting demo
  const pts: Point[] = [];
  const clusterCenters = [
    { x: 25, y: 25 }, { x: 75, y: 25 }, { x: 50, y: 75 },
  ];
  for (let i = 0; i < n; i++) {
    const center = clusterCenters[i % clusterCenters.length];
    pts.push({
      x: center.x + (Math.random() - 0.5) * 30,
      y: center.y + (Math.random() - 0.5) * 30,
      cluster: -1,
    });
  }
  return pts;
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function KMeansVisualizer() {
  const [k, setK] = useState(3);
  const [points, setPoints] = useState<Point[]>(() => generatePoints(45));
  const [centroids, setCentroids] = useState<Centroid[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const animRef = useRef<NodeJS.Timeout | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const initCentroids = useCallback(() => {
    const shuffled = [...points].sort(() => Math.random() - 0.5);
    const centroids = shuffled.slice(0, k).map(p => ({ x: p.x, y: p.y }));
    setCentroids(centroids);
    setPoints(prev => prev.map(p => ({ ...p, cluster: -1 })));
    setStep(0);
    setIsComplete(false);
    return centroids;
  }, [points, k]);

  const runStep = useCallback((currentPoints: Point[], currentCentroids: Centroid[]): { points: Point[]; centroids: Centroid[]; changed: boolean } => {
    // Assign points to nearest centroid
    const newPoints = currentPoints.map(p => {
      let minDist = Infinity;
      let cluster = 0;
      currentCentroids.forEach((c, i) => {
        const d = distance(p, c);
        if (d < minDist) { minDist = d; cluster = i; }
      });
      return { ...p, cluster };
    });

    // Recompute centroids
    const newCentroids = currentCentroids.map((_, i) => {
      const clusterPoints = newPoints.filter(p => p.cluster === i);
      if (clusterPoints.length === 0) return currentCentroids[i];
      return {
        x: clusterPoints.reduce((s, p) => s + p.x, 0) / clusterPoints.length,
        y: clusterPoints.reduce((s, p) => s + p.y, 0) / clusterPoints.length,
      };
    });

    const changed = currentCentroids.some((c, i) =>
      Math.abs(c.x - newCentroids[i].x) > 0.01 || Math.abs(c.y - newCentroids[i].y) > 0.01
    );

    return { points: newPoints, centroids: newCentroids, changed };
  }, []);

  const runAnimation = useCallback(() => {
    let currentCentroids = initCentroids();
    let currentPoints = points.map(p => ({ ...p, cluster: -1 }));
    setIsRunning(true);
    let stepCount = 0;

    const tick = () => {
      const result = runStep(currentPoints, currentCentroids);
      currentPoints = result.points;
      currentCentroids = result.centroids;
      stepCount++;

      setPoints([...currentPoints]);
      setCentroids([...currentCentroids]);
      setStep(stepCount);

      if (result.changed && stepCount < 50) {
        animRef.current = setTimeout(tick, 600);
      } else {
        setIsRunning(false);
        setIsComplete(true);
      }
    };
    tick();
  }, [points, initCentroids, runStep]);

  const reset = useCallback(() => {
    if (animRef.current) clearTimeout(animRef.current);
    setPoints(generatePoints(45));
    setCentroids([]);
    setStep(0);
    setIsRunning(false);
    setIsComplete(false);
  }, []);

  const addPoint = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (isRunning) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPoints(prev => [...prev, { x, y, cluster: -1 }]);
    setIsComplete(false);
    setCentroids([]);
  }, [isRunning]);

  useEffect(() => {
    return () => { if (animRef.current) clearTimeout(animRef.current); };
  }, []);

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-center gap-3 text-xs">
        <span className="text-muted-foreground">Clusters (k):</span>
        {[2, 3, 4, 5].map(n => (
          <button
            key={n}
            onClick={() => { if (!isRunning) { setK(n); setCentroids([]); setIsComplete(false); } }}
            className={`w-7 h-7 rounded-full text-xs font-bold transition-colors ${
              k === n ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        className="w-full aspect-square bg-muted/20 rounded-lg border border-border/50 cursor-crosshair"
        onClick={addPoint}
      >
        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={1.2}
            className={`transition-all duration-500 ${p.cluster >= 0 ? COLORS[p.cluster % COLORS.length].dot : 'fill-muted-foreground/50'}`}
          />
        ))}
        {/* Centroids */}
        {centroids.map((c, i) => (
          <g key={`c-${i}`}>
            <circle
              cx={c.x}
              cy={c.y}
              r={3}
              fill={CSS_COLORS[i % CSS_COLORS.length]}
              opacity={0.2}
              className="transition-all duration-500"
            />
            <circle
              cx={c.x}
              cy={c.y}
              r={1.8}
              fill={CSS_COLORS[i % CSS_COLORS.length]}
              className="transition-all duration-500"
              stroke="white"
              strokeWidth={0.4}
            />
            <line x1={c.x - 1} y1={c.y} x2={c.x + 1} y2={c.y} stroke="white" strokeWidth={0.4} />
            <line x1={c.x} y1={c.y - 1} x2={c.x} y2={c.y + 1} stroke="white" strokeWidth={0.4} />
          </g>
        ))}
      </svg>

      <div className="flex items-center justify-center gap-3">
        {!isRunning && !isComplete && (
          <Button onClick={runAnimation} size="sm" variant="outline">
            <Play className="mr-1.5 h-3.5 w-3.5" /> Cluster
          </Button>
        )}
        <Button onClick={reset} size="sm" variant="ghost" disabled={isRunning}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
        </Button>
      </div>
      <p className="text-xs text-center text-muted-foreground">
        K-Means Clustering &bull; {isComplete ? `Converged in ${step} steps` : isRunning ? `Step ${step}...` : 'Click to add points, then Cluster'}
        <span className="block mt-0.5 opacity-70">{points.length} points &bull; k={k}</span>
      </p>
    </div>
  );
}
