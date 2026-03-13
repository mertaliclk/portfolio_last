'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, Bot, Gamepad2, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

type Grid = number[][];

const SIZE = 4;

function createEmpty(): Grid {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function clone(grid: Grid): Grid {
  return grid.map(row => [...row]);
}

function addRandom(grid: Grid): Grid {
  const g = clone(grid);
  const empty: [number, number][] = [];
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (g[r][c] === 0) empty.push([r, c]);
  if (empty.length === 0) return g;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  g[r][c] = Math.random() < 0.9 ? 2 : 4;
  return g;
}

function initGrid(): Grid {
  return addRandom(addRandom(createEmpty()));
}

function rotateClockwise(grid: Grid): Grid {
  const g = createEmpty();
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      g[c][SIZE - 1 - r] = grid[r][c];
  return g;
}

function rotateCounterClockwise(grid: Grid): Grid {
  const g = createEmpty();
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      g[SIZE - 1 - c][r] = grid[r][c];
  return g;
}

function slideLeft(grid: Grid): { grid: Grid; score: number; moved: boolean } {
  let score = 0;
  let moved = false;
  const g = clone(grid);
  for (let r = 0; r < SIZE; r++) {
    // Compact
    let row = g[r].filter(v => v !== 0);
    // Merge
    for (let i = 0; i < row.length - 1; i++) {
      if (row[i] === row[i + 1]) {
        row[i] *= 2;
        score += row[i];
        row[i + 1] = 0;
      }
    }
    row = row.filter(v => v !== 0);
    while (row.length < SIZE) row.push(0);
    if (row.some((v, i) => v !== g[r][i])) moved = true;
    g[r] = row;
  }
  return { grid: g, score, moved };
}

function move(grid: Grid, direction: 'left' | 'right' | 'up' | 'down'): { grid: Grid; score: number; moved: boolean } {
  let rotated = clone(grid);
  const rotations = { left: 0, down: 1, right: 2, up: 3 };
  const rot = rotations[direction];

  for (let i = 0; i < rot; i++) rotated = rotateClockwise(rotated);
  const result = slideLeft(rotated);
  let final = result.grid;
  for (let i = 0; i < (4 - rot) % 4; i++) final = rotateClockwise(final);

  return { grid: final, score: result.score, moved: result.moved };
}

function canMove(grid: Grid): boolean {
  for (let dir of ['left', 'right', 'up', 'down'] as const) {
    if (move(grid, dir).moved) return true;
  }
  return false;
}

function hasWon(grid: Grid): boolean {
  return grid.some(row => row.some(v => v >= 2048));
}

function getScore(grid: Grid): number {
  return grid.flat().reduce((s, v) => s + v, 0);
}

// AI: Expectimax with heuristics
function evaluateGrid(grid: Grid): number {
  const empty = grid.flat().filter(v => v === 0).length;
  let mono = 0;
  let smooth = 0;
  let maxVal = 0;

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const val = grid[r][c];
      if (val > maxVal) maxVal = val;
      if (c < SIZE - 1) {
        if (grid[r][c] >= grid[r][c + 1]) mono += grid[r][c];
        smooth -= Math.abs(grid[r][c] - grid[r][c + 1]);
      }
      if (r < SIZE - 1) {
        if (grid[r][c] >= grid[r + 1][c]) mono += grid[r][c];
        smooth -= Math.abs(grid[r][c] - grid[r + 1][c]);
      }
    }
  }

  // Corner bonus: highest tile in corner
  const corners = [grid[0][0], grid[0][SIZE - 1], grid[SIZE - 1][0], grid[SIZE - 1][SIZE - 1]];
  const cornerBonus = corners.includes(maxVal) ? maxVal * 2 : 0;

  return empty * 100 + smooth * 2 + mono + cornerBonus + maxVal;
}

function aiBestMove(grid: Grid, depth: number = 3): 'left' | 'right' | 'up' | 'down' {
  let bestScore = -Infinity;
  let bestDir: 'left' | 'right' | 'up' | 'down' = 'left';

  for (const dir of ['up', 'left', 'down', 'right'] as const) {
    const result = move(grid, dir);
    if (!result.moved) continue;
    const score = expectimax(result.grid, depth - 1, false);
    if (score > bestScore) {
      bestScore = score;
      bestDir = dir;
    }
  }
  return bestDir;
}

function expectimax(grid: Grid, depth: number, isMax: boolean): number {
  if (depth === 0) return evaluateGrid(grid);

  if (isMax) {
    let best = -Infinity;
    for (const dir of ['up', 'left', 'down', 'right'] as const) {
      const result = move(grid, dir);
      if (!result.moved) continue;
      best = Math.max(best, expectimax(result.grid, depth - 1, false));
    }
    return best === -Infinity ? evaluateGrid(grid) : best;
  } else {
    // Chance node — sample a few random tile placements
    const empties: [number, number][] = [];
    for (let r = 0; r < SIZE; r++)
      for (let c = 0; c < SIZE; c++)
        if (grid[r][c] === 0) empties.push([r, c]);

    if (empties.length === 0) return evaluateGrid(grid);

    // Sample up to 4 random positions for speed
    const sample = empties.length > 4 ? empties.sort(() => Math.random() - 0.5).slice(0, 4) : empties;
    let total = 0;
    for (const [r, c] of sample) {
      const g2 = clone(grid);
      g2[r][c] = 2;
      total += 0.9 * expectimax(g2, depth - 1, true);
      const g4 = clone(grid);
      g4[r][c] = 4;
      total += 0.1 * expectimax(g4, depth - 1, true);
    }
    return total / sample.length;
  }
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-muted/30 text-transparent',
  2: 'bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-100',
  4: 'bg-stone-300 dark:bg-stone-600 text-stone-800 dark:text-stone-100',
  8: 'bg-orange-300 dark:bg-orange-700 text-white',
  16: 'bg-orange-400 dark:bg-orange-600 text-white',
  32: 'bg-orange-500 dark:bg-orange-500 text-white',
  64: 'bg-red-500 dark:bg-red-500 text-white',
  128: 'bg-yellow-400 dark:bg-yellow-500 text-white',
  256: 'bg-yellow-500 dark:bg-yellow-400 text-white',
  512: 'bg-yellow-600 dark:bg-yellow-300 text-white dark:text-black',
  1024: 'bg-yellow-700 dark:bg-yellow-200 text-white dark:text-black',
  2048: 'bg-primary text-primary-foreground',
};

function getTileClass(value: number): string {
  return TILE_COLORS[value] || 'bg-primary text-primary-foreground';
}

export function Game2048() {
  const [grid, setGrid] = useState<Grid>(initGrid);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [aiRunning, setAiRunning] = useState(false);
  const aiRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((direction: 'left' | 'right' | 'up' | 'down') => {
    if (gameOver && !won) return;
    const result = move(grid, direction);
    if (!result.moved) return;
    const newGrid = addRandom(result.grid);
    const newScore = score + result.score;
    setGrid(newGrid);
    setScore(newScore);
    if (newScore > bestScore) setBestScore(newScore);
    if (hasWon(newGrid) && !won) setWon(true);
    if (!canMove(newGrid)) setGameOver(true);
  }, [grid, score, bestScore, gameOver, won]);

  // Keyboard controls
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (aiRunning) return;
      const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
        ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
        a: 'left', d: 'right', w: 'up', s: 'down',
      };
      const dir = map[e.key];
      if (dir) { e.preventDefault(); handleMove(dir); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleMove, aiRunning]);

  // Touch controls
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let startX = 0, startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (aiRunning) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (Math.max(absDx, absDy) < 30) return;
      if (absDx > absDy) {
        handleMove(dx > 0 ? 'right' : 'left');
      } else {
        handleMove(dy > 0 ? 'down' : 'up');
      }
    };
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [handleMove, aiRunning]);

  const reset = useCallback(() => {
    if (aiRef.current) clearInterval(aiRef.current);
    setAiRunning(false);
    setGrid(initGrid());
    setScore(0);
    setGameOver(false);
    setWon(false);
  }, []);

  const toggleAI = useCallback(() => {
    if (aiRunning) {
      if (aiRef.current) clearInterval(aiRef.current);
      setAiRunning(false);
      return;
    }
    setAiRunning(true);
  }, [aiRunning]);

  // AI loop – grid & score intentionally captured at start; local vars track state
  useEffect(() => {
    if (!aiRunning || gameOver) {
      if (aiRef.current) clearInterval(aiRef.current);
      if (gameOver) setAiRunning(false);
      return;
    }

    let currentGrid = grid;
    let currentScore = score;

    aiRef.current = setInterval(() => {
      if (!canMove(currentGrid)) {
        setGameOver(true);
        setAiRunning(false);
        if (aiRef.current) clearInterval(aiRef.current);
        return;
      }

      const dir = aiBestMove(currentGrid, 3);
      const result = move(currentGrid, dir);
      if (!result.moved) return;

      const newGrid = addRandom(result.grid);
      const newScore = currentScore + result.score;
      currentGrid = newGrid;
      currentScore = newScore;

      setGrid(newGrid);
      setScore(newScore);
      setBestScore(prev => Math.max(prev, newScore));
      if (hasWon(newGrid) && !won) setWon(true);
      if (!canMove(newGrid)) {
        setGameOver(true);
        setAiRunning(false);
        if (aiRef.current) clearInterval(aiRef.current);
      }
    }, 150);

    return () => { if (aiRef.current) clearInterval(aiRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiRunning, gameOver, won]);

  return (
    <div className="w-full space-y-3" ref={containerRef} style={{ touchAction: 'none' }}>
      {/* Score bar */}
      <div className="flex items-center justify-center gap-4">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Score</p>
          <p className="font-mono font-bold text-lg text-foreground">{score}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Best</p>
          <p className="font-mono font-bold text-lg text-primary">{bestScore}</p>
        </div>
      </div>

      {/* Grid */}
      <div className="relative mx-auto w-full max-w-[280px] aspect-square">
        <div className="grid grid-cols-4 gap-1.5 bg-muted/40 rounded-lg p-1.5 w-full h-full">
          {grid.flat().map((val, i) => (
            <div
              key={i}
              className={`flex items-center justify-center rounded-md font-bold transition-all duration-100 ${getTileClass(val)} ${
                val >= 1024 ? 'text-xs' : val >= 128 ? 'text-sm' : 'text-base'
              }`}
            >
              {val > 0 ? val : ''}
            </div>
          ))}
        </div>
        {/* Game over / Win overlay */}
        {(gameOver || won) && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm rounded-lg">
            <div className="text-center space-y-2">
              <p className="text-xl font-bold">{won ? '🎉 You hit 2048!' : 'Game Over'}</p>
              <p className="text-sm text-muted-foreground">Score: {score}</p>
              <Button onClick={reset} size="sm" variant="outline">Play Again</Button>
            </div>
          </div>
        )}
      </div>

      {/* D-pad for mobile */}
      <div className="flex sm:hidden justify-center">
        <div className="grid grid-cols-3 gap-1 w-fit">
          <div />
          <button
            onClick={() => handleMove('up')}
            disabled={aiRunning || gameOver}
            className="w-12 h-12 rounded-lg bg-muted hover:bg-muted/80 active:bg-primary/20 flex items-center justify-center text-foreground disabled:opacity-30 transition-colors"
            aria-label="Move up"
          >
            <ChevronUp className="h-6 w-6" />
          </button>
          <div />
          <button
            onClick={() => handleMove('left')}
            disabled={aiRunning || gameOver}
            className="w-12 h-12 rounded-lg bg-muted hover:bg-muted/80 active:bg-primary/20 flex items-center justify-center text-foreground disabled:opacity-30 transition-colors"
            aria-label="Move left"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="w-12 h-12" />
          <button
            onClick={() => handleMove('right')}
            disabled={aiRunning || gameOver}
            className="w-12 h-12 rounded-lg bg-muted hover:bg-muted/80 active:bg-primary/20 flex items-center justify-center text-foreground disabled:opacity-30 transition-colors"
            aria-label="Move right"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <div />
          <button
            onClick={() => handleMove('down')}
            disabled={aiRunning || gameOver}
            className="w-12 h-12 rounded-lg bg-muted hover:bg-muted/80 active:bg-primary/20 flex items-center justify-center text-foreground disabled:opacity-30 transition-colors"
            aria-label="Move down"
          >
            <ChevronDown className="h-6 w-6" />
          </button>
          <div />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <Button onClick={toggleAI} size="sm" variant={aiRunning ? 'default' : 'outline'}>
          <Bot className="mr-1.5 h-3.5 w-3.5" /> {aiRunning ? 'Stop AI' : 'AI Auto-Play'}
        </Button>
        <Button onClick={reset} size="sm" variant="ghost">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> New Game
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        <span className="hidden sm:inline">Use arrow keys or swipe</span>
        <span className="sm:hidden">Swipe or use D-pad buttons</span>
        {' '}&bull; {aiRunning ? 'AI is playing...' : 'Press AI Auto-Play to watch the AI solve it'}
      </p>
    </div>
  );
}
