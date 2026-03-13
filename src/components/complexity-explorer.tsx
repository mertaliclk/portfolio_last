'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';

interface AlgoInfo {
  name: string;
  fn: (n: number) => number;
  color: string;
  label: string;
}

const ALGORITHMS: AlgoInfo[] = [
  { name: 'O(1)', fn: () => 1, color: '#22c55e', label: 'Constant' },
  { name: 'O(log n)', fn: (n) => Math.log2(n), color: '#3b82f6', label: 'Logarithmic' },
  { name: 'O(n)', fn: (n) => n, color: '#f59e0b', label: 'Linear' },
  { name: 'O(n log n)', fn: (n) => n * Math.log2(n), color: '#f97316', label: 'Linearithmic' },
  { name: 'O(n²)', fn: (n) => n * n, color: '#ef4444', label: 'Quadratic' },
  { name: 'O(2ⁿ)', fn: (n) => Math.pow(2, n), color: '#a855f7', label: 'Exponential' },
];

export function ComplexityExplorer() {
  const [selected, setSelected] = useState<Set<number>>(new Set([0, 1, 2, 3, 4]));
  const [inputSize, setInputSize] = useState(20);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const toggle = (i: number) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  };

  // Compute max Y for scaling (exclude unselected)
  const maxY = useMemo(() => {
    let max = 1;
    for (const i of selected) {
      const val = ALGORITHMS[i].fn(inputSize);
      if (isFinite(val) && val > max) max = val;
    }
    // Cap at a reasonable display max, especially for exponential
    return Math.min(max, 10000);
  }, [selected, inputSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padL = 40, padR = 10, padT = 10, padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    const isDark = document.documentElement.classList.contains('dark');
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    const textColor = isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const x = padL + (plotW / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    // Axis labels
    ctx.fillStyle = textColor;
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = padT + plotH - (plotH / 4) * i;
      const val = (maxY / 4) * i;
      ctx.fillText(val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toFixed(0), padL - 4, y + 3);
    }
    ctx.textAlign = 'center';
    for (let i = 0; i <= 4; i++) {
      const x = padL + (plotW / 4) * i;
      const val = Math.round((inputSize / 4) * i);
      ctx.fillText(val.toString(), x, padT + plotH + 16);
    }
    ctx.fillText('n', padL + plotW + 5, padT + plotH + 16);

    // Draw curves
    for (const i of selected) {
      const algo = ALGORITHMS[i];
      ctx.beginPath();
      ctx.strokeStyle = algo.color;
      ctx.lineWidth = 2;
      const steps = 100;
      for (let s = 0; s <= steps; s++) {
        const n = (inputSize / steps) * s;
        const fn_n = algo.fn(Math.max(n, 0.01));
        const x = padL + (s / steps) * plotW;
        const y = padT + plotH - Math.min(fn_n / maxY, 1) * plotH;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, [selected, inputSize, maxY]);

  return (
    <div className="w-full space-y-3">
      {/* Toggle buttons */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {ALGORITHMS.map((algo, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`text-xs px-2.5 py-1 rounded-full border transition-all font-mono ${
              selected.has(i)
                ? 'border-current opacity-100 font-bold'
                : 'border-transparent opacity-40 hover:opacity-60'
            }`}
            style={{ color: algo.color }}
          >
            {algo.name}
          </button>
        ))}
      </div>

      {/* Canvas chart */}
      <canvas
        ref={canvasRef}
        className="w-full h-48 rounded-lg bg-muted/20 border border-border/50"
      />

      {/* Input size slider */}
      <div className="flex items-center justify-center gap-3">
        <span className="text-xs text-muted-foreground">n =</span>
        <input
          type="range"
          min={5}
          max={100}
          value={inputSize}
          onChange={e => setInputSize(Number(e.target.value))}
          className="w-40 accent-primary"
        />
        <span className="text-xs font-mono text-foreground w-8">{inputSize}</span>
      </div>

      {/* Legend table */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs text-center">
        {ALGORITHMS.filter((_, i) => selected.has(i)).map(algo => {
          const val = algo.fn(inputSize);
          return (
            <div key={algo.name} className="flex items-center gap-1.5 justify-center">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: algo.color }} />
              <span className="font-mono" style={{ color: algo.color }}>{algo.name}</span>
              <span className="text-muted-foreground">= {val > 99999 ? '∞' : val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
