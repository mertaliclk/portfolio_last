'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Trash2, Boxes } from 'lucide-react';

const ROWS = 15;
const COLS = 25;
const MOBILE_COLS = 15;
const MOBILE_ROWS = 12;

type CellType = 'empty' | 'wall' | 'start' | 'end' | 'visited' | 'path';
type Algorithm = 'bfs' | 'dfs' | 'dijkstra' | 'astar';

interface Cell {
  row: number;
  col: number;
  type: CellType;
}

function useGridSize() {
  const [size, setSize] = useState({ rows: ROWS, cols: COLS });
  useEffect(() => {
    const update = () => {
      const isMobile = window.innerWidth < 640;
      setSize(isMobile ? { rows: MOBILE_ROWS, cols: MOBILE_COLS } : { rows: ROWS, cols: COLS });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return size;
}

function createGrid(rows: number, cols: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({ row: r, col: c, type: 'empty' });
    }
    grid.push(row);
  }
  grid[Math.min(3, rows - 1)][Math.min(3, cols - 1)].type = 'start';
  grid[Math.max(0, rows - 4)][Math.max(0, cols - 4)].type = 'end';
  return grid;
}

function heuristic(a: [number, number], b: [number, number]): number {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

function getNeighbors(r: number, c: number, rows: number, cols: number): [number, number][] {
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  return dirs
    .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
    .filter(([nr, nc]) => nr >= 0 && nr < rows && nc >= 0 && nc < cols);
}

function generateMaze(rows: number, cols: number): Cell[][] {
  // Recursive backtracking maze on odd-sized cells
  const grid: Cell[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({ row: r, col: c, type: 'wall' });
    }
    grid.push(row);
  }
  const visited = new Set<string>();
  const stack: [number, number][] = [[1, 1]];
  grid[1][1].type = 'empty';
  visited.add('1,1');

  while (stack.length > 0) {
    const [cr, cc] = stack[stack.length - 1];
    const neighbors: [number, number][] = [];
    for (const [dr, dc] of [[-2, 0], [2, 0], [0, -2], [0, 2]] as [number, number][]) {
      const nr = cr + dr, nc = cc + dc;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && !visited.has(`${nr},${nc}`)) {
        neighbors.push([nr, nc]);
      }
    }
    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const [nr, nc] = neighbors[Math.floor(Math.random() * neighbors.length)];
      // Carve passage
      grid[(cr + nr) / 2][(cc + nc) / 2].type = 'empty';
      grid[nr][nc].type = 'empty';
      visited.add(`${nr},${nc}`);
      stack.push([nr, nc]);
    }
  }

  // Place start and end
  const sr = Math.min(1, rows - 1), sc = Math.min(1, cols - 1);
  const er = Math.max(0, rows - 2), ec = Math.max(0, cols - 2);
  grid[sr][sc].type = 'start';
  grid[er][ec].type = 'end';
  // Ensure end is accessible
  if (grid[er][ec - 1]?.type === 'wall' && ec - 1 >= 0) grid[er][ec - 1].type = 'empty';
  if (grid[er - 1]?.[ec]?.type === 'wall' && er - 1 >= 0) grid[er - 1][ec].type = 'empty';
  return grid;
}

export function PathfindingVisualizer() {
  const { rows, cols } = useGridSize();
  const [grid, setGrid] = useState<Cell[][]>(() => createGrid(rows, cols));
  const [algorithm, setAlgorithm] = useState<Algorithm>('bfs');
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [drawMode, setDrawMode] = useState<'wall' | 'erase'>('wall');
  const animRef = useRef<NodeJS.Timeout | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // The cell a stroke started on decides whether it draws or erases walls.
  const stroke = useRef<{ paint: 'wall' | 'empty'; last: string } | null>(null);
  const prevGridSize = useRef({ rows, cols });

  // Re-create grid when size changes (orientation change, resize)
  useEffect(() => {
    if (prevGridSize.current.rows !== rows || prevGridSize.current.cols !== cols) {
      prevGridSize.current = { rows, cols };
      if (animRef.current) clearTimeout(animRef.current);
      setGrid(createGrid(rows, cols));
      setIsRunning(false);
      setIsComplete(false);
    }
  }, [rows, cols]);

  const findCell = useCallback((type: CellType) => {
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        if (grid[r][c].type === type) return [r, c] as [number, number];
    return null;
  }, [grid, rows, cols]);

  const clearPath = useCallback(() => {
    setGrid(prev => prev.map(row => row.map(cell =>
      cell.type === 'visited' || cell.type === 'path'
        ? { ...cell, type: 'empty' as CellType }
        : cell
    )));
    setIsComplete(false);
  }, []);

  const reset = useCallback(() => {
    if (animRef.current) clearTimeout(animRef.current);
    setGrid(createGrid(rows, cols));
    setIsRunning(false);
    setIsComplete(false);
  }, [rows, cols]);

  const paintCell = useCallback((r: number, c: number, paint: 'wall' | 'empty') => {
    setGrid(prev => {
      const type = prev[r][c].type;
      if (type === 'start' || type === 'end' || type === 'visited' || type === 'path') return prev;
      if (type === paint) return prev;
      const newGrid = prev.map(row => row.map(cell => ({ ...cell })));
      newGrid[r][c].type = paint;
      return newGrid;
    });
    setIsComplete(false);
  }, []);

  const runAlgorithm = useCallback(() => {
    clearPath();
    const start = findCell('start');
    const end = findCell('end');
    if (!start || !end) return;

    setIsRunning(true);
    const visitedOrder: [number, number][] = [];
    const parentMap = new Map<string, [number, number] | null>();
    const key = (r: number, c: number) => `${r},${c}`;

    if (algorithm === 'bfs') {
      const queue: [number, number][] = [start];
      const visited = new Set<string>([key(start[0], start[1])]);
      parentMap.set(key(start[0], start[1]), null);

      while (queue.length > 0) {
        const [cr, cc] = queue.shift()!;
        if (cr === end[0] && cc === end[1]) break;
        visitedOrder.push([cr, cc]);

        for (const [nr, nc] of getNeighbors(cr, cc, rows, cols)) {
          const k = key(nr, nc);
          if (!visited.has(k) && grid[nr][nc].type !== 'wall') {
            visited.add(k);
            parentMap.set(k, [cr, cc]);
            queue.push([nr, nc]);
          }
        }
      }
    } else if (algorithm === 'dfs') {
      const stack: [number, number][] = [start];
      const visited = new Set<string>([key(start[0], start[1])]);
      parentMap.set(key(start[0], start[1]), null);

      while (stack.length > 0) {
        const [cr, cc] = stack.pop()!;
        if (cr === end[0] && cc === end[1]) break;
        if (visited.has(key(cr, cc)) && cr !== start[0] || cc !== start[1]) {
          // already visited via different route
        }
        visitedOrder.push([cr, cc]);

        const neighbors = getNeighbors(cr, cc, rows, cols);
        for (let i = neighbors.length - 1; i >= 0; i--) {
          const [nr, nc] = neighbors[i];
          const k = key(nr, nc);
          if (!visited.has(k) && grid[nr][nc].type !== 'wall') {
            visited.add(k);
            parentMap.set(k, [cr, cc]);
            stack.push([nr, nc]);
          }
        }
      }
    } else if (algorithm === 'dijkstra') {
      // Dijkstra (uniform cost — same as BFS for unweighted, but uses priority queue pattern)
      const dist = new Map<string, number>([[key(start[0], start[1]), 0]]);
      const open: { pos: [number, number]; d: number }[] = [{ pos: start, d: 0 }];
      const closed = new Set<string>();
      parentMap.set(key(start[0], start[1]), null);

      while (open.length > 0) {
        open.sort((a, b) => a.d - b.d);
        const current = open.shift()!;
        const [cr, cc] = current.pos;
        const ck = key(cr, cc);
        if (cr === end[0] && cc === end[1]) break;
        if (closed.has(ck)) continue;
        closed.add(ck);
        visitedOrder.push([cr, cc]);

        for (const [nr, nc] of getNeighbors(cr, cc, rows, cols)) {
          const nk = key(nr, nc);
          if (closed.has(nk) || grid[nr][nc].type === 'wall') continue;
          const tentD = current.d + 1;
          if (tentD < (dist.get(nk) ?? Infinity)) {
            dist.set(nk, tentD);
            parentMap.set(nk, [cr, cc]);
            open.push({ pos: [nr, nc], d: tentD });
          }
        }
      }
    } else {
      // A*
      const open: { pos: [number, number]; g: number; f: number }[] = [{ pos: start, g: 0, f: heuristic(start, end) }];
      const gScore = new Map<string, number>([[key(start[0], start[1]), 0]]);
      const closed = new Set<string>();
      parentMap.set(key(start[0], start[1]), null);

      while (open.length > 0) {
        open.sort((a, b) => a.f - b.f);
        const current = open.shift()!;
        const [cr, cc] = current.pos;
        const ck = key(cr, cc);

        if (cr === end[0] && cc === end[1]) break;
        if (closed.has(ck)) continue;
        closed.add(ck);
        visitedOrder.push([cr, cc]);

        for (const [nr, nc] of getNeighbors(cr, cc, rows, cols)) {
          const nk = key(nr, nc);
          if (closed.has(nk) || grid[nr][nc].type === 'wall') continue;
          const tentG = current.g + 1;
          if (tentG < (gScore.get(nk) ?? Infinity)) {
            gScore.set(nk, tentG);
            parentMap.set(nk, [cr, cc]);
            open.push({ pos: [nr, nc], g: tentG, f: tentG + heuristic([nr, nc], end) });
          }
        }
      }
    }

    // Reconstruct path
    const path: [number, number][] = [];
    let cur: [number, number] | null | undefined = end;
    while (cur) {
      path.unshift(cur);
      cur = parentMap.get(key(cur[0], cur[1])) ?? null;
      if (cur && cur[0] === start[0] && cur[1] === start[1]) break;
    }

    // Animate visited cells
    let i = 0;
    const animateVisited = () => {
      if (i < visitedOrder.length) {
        const [r, c] = visitedOrder[i];
        setGrid(prev => {
          const ng = prev.map(row => row.map(cell => ({ ...cell })));
          if (ng[r][c].type === 'empty') ng[r][c].type = 'visited';
          return ng;
        });
        i++;
        animRef.current = setTimeout(animateVisited, 15);
      } else {
        // Animate path
        let j = 0;
        const animatePath = () => {
          if (j < path.length) {
            const [r, c] = path[j];
            setGrid(prev => {
              const ng = prev.map(row => row.map(cell => ({ ...cell })));
              if (ng[r][c].type !== 'start' && ng[r][c].type !== 'end') ng[r][c].type = 'path';
              return ng;
            });
            j++;
            animRef.current = setTimeout(animatePath, 30);
          } else {
            setIsRunning(false);
            setIsComplete(true);
          }
        };
        animatePath();
      }
    };
    animateVisited();
  }, [grid, algorithm, findCell, clearPath, rows, cols]);

  useEffect(() => {
    return () => { if (animRef.current) clearTimeout(animRef.current); };
  }, []);

  // One pointer path for mouse, pen and touch. Separate touch and mouse
  // handlers toggled a tapped cell twice, so taps never drew a wall.
  const cellAt = (e: React.PointerEvent) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * cols);
    const row = Math.floor(((e.clientY - rect.top) / rect.height) * rows);
    return row >= 0 && row < rows && col >= 0 && col < cols ? [row, col] : null;
  };

  const startStroke = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isRunning || !e.isPrimary || e.button !== 0) return;
    const at = cellAt(e);
    if (!at) return;
    const [r, c] = at;
    const paint = drawMode === 'wall' && grid[r][c].type !== 'wall' ? 'wall' : 'empty';
    stroke.current = { paint, last: `${r},${c}` };
    paintCell(r, c, paint);
  };

  const continueStroke = (e: React.PointerEvent<HTMLDivElement>) => {
    // The mouse button may have been released outside the grid.
    if (e.buttons === 0) stroke.current = null;
    const at = stroke.current && cellAt(e);
    if (!stroke.current || !at) return;
    const key = `${at[0]},${at[1]}`;
    if (key === stroke.current.last) return;
    stroke.current.last = key;
    paintCell(at[0], at[1], stroke.current.paint);
  };

  const endStroke = () => {
    stroke.current = null;
  };

  const getCellColor = (type: CellType) => {
    switch (type) {
      case 'start': return 'bg-green-500';
      case 'end': return 'bg-red-500';
      case 'wall': return 'bg-foreground/70';
      case 'visited': return 'bg-blue-400/50';
      case 'path': return 'bg-yellow-400';
      default: return 'bg-muted/40 hover:bg-muted/70';
    }
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          {(['bfs', 'dfs', 'dijkstra', 'astar'] as Algorithm[]).map((algo) => (
            <button
              key={algo}
              onClick={() => { if (!isRunning) setAlgorithm(algo); }}
              className={`px-3 py-1.5 transition-colors ${algorithm === algo ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {algo === 'bfs' ? 'BFS' : algo === 'dfs' ? 'DFS' : algo === 'dijkstra' ? 'Dijkstra' : 'A*'}
            </button>
          ))}
        </div>
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          <button
            onClick={() => setDrawMode('wall')}
            className={`px-3 py-1.5 transition-colors ${drawMode === 'wall' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Draw
          </button>
          <button
            onClick={() => setDrawMode('erase')}
            className={`px-3 py-1.5 transition-colors ${drawMode === 'erase' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Erase
          </button>
        </div>
      </div>

      <div
        ref={gridRef}
        className="grid gap-[1px] bg-border/30 rounded-lg overflow-hidden select-none"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, touchAction: 'none' }}
        onPointerDown={startStroke}
        onPointerMove={continueStroke}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
      >
        {grid.flat().map((cell) => (
          <div
            key={`${cell.row}-${cell.col}`}
            className={`aspect-square ${getCellColor(cell.type)} transition-colors duration-150 cursor-pointer`}
          />
        ))}
      </div>

      <div className="flex items-center justify-center gap-3">
        {!isRunning && !isComplete && (
          <Button onClick={runAlgorithm} size="sm" variant="outline">
            <Play className="mr-1.5 h-3.5 w-3.5" /> Find Path
          </Button>
        )}
        <Button onClick={() => clearPath()} size="sm" variant="ghost" disabled={isRunning}>
          <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear Path
        </Button>
        <Button onClick={reset} size="sm" variant="ghost" disabled={isRunning}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
        </Button>
        <Button
          onClick={() => {
            if (isRunning) return;
            if (animRef.current) clearTimeout(animRef.current);
            setGrid(generateMaze(rows, cols));
            setIsRunning(false);
            setIsComplete(false);
          }}
          size="sm"
          variant="outline"
          disabled={isRunning}
        >
          <Boxes className="mr-1.5 h-3.5 w-3.5" /> Maze
        </Button>
      </div>
      <p className="text-xs text-center text-muted-foreground sm:hidden">
        Tap &amp; drag to draw walls &bull; <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-green-500" /> Start</span> <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-500" /> End</span>
      </p>
      <div className="hidden sm:flex items-center justify-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-green-500" /> Start</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-red-500" /> End</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-foreground/70" /> Wall</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-400/50" /> Visited</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-yellow-400" /> Path</span>
      </div>
    </div>
  );
}
