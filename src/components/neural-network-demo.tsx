'use client';

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

type ActivationFn = 'sigmoid' | 'relu' | 'tanh' | 'step';

const ACTIVATION_LABELS: Record<ActivationFn, string> = {
  sigmoid: 'Sigmoid',
  relu: 'ReLU',
  tanh: 'Tanh',
  step: 'Step',
};

function activations(fn: ActivationFn, x: number): number {
  switch (fn) {
    case 'sigmoid': return 1 / (1 + Math.exp(-x));
    case 'relu': return Math.max(0, x);
    case 'tanh': return Math.tanh(x);
    case 'step': return x >= 0 ? 1 : 0;
  }
}

function activationRange(fn: ActivationFn): [number, number] {
  switch (fn) {
    case 'sigmoid': return [0, 1];
    case 'relu': return [0, 4];
    case 'tanh': return [-1, 1];
    case 'step': return [0, 1];
  }
}

export function NeuralNetworkDemo() {
  const [weights, setWeights] = useState([0.5, -0.3]);
  const [bias, setBias] = useState([-0.1]);
  const [inputs, setInputs] = useState([0.7, 0.4]);
  const [activation, setActivation] = useState<ActivationFn>('sigmoid');
  const graphCanvasRef = useRef<HTMLCanvasElement>(null);

  const rawZ = inputs[0] * weights[0] + inputs[1] * weights[1] + bias[0];
  const output = useMemo(() => activations(activation, rawZ), [activation, rawZ]);

  // Draw activation function mini graph
  const drawGraph = useCallback(() => {
    const canvas = graphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, w, h);

    const xMin = -4, xMax = 4;
    const [yMin, yMax] = activationRange(activation);
    const yPad = (yMax - yMin) * 0.15 || 0.5;
    const yLow = yMin - yPad, yHigh = yMax + yPad;

    // Axes
    const style = getComputedStyle(document.documentElement);
    const mutedColor = style.getPropertyValue('--muted-foreground').trim() || '#888';
    ctx.strokeStyle = `hsl(${mutedColor})`;
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.3;

    // X-axis
    const yZero = h - ((0 - yLow) / (yHigh - yLow)) * h;
    ctx.beginPath();
    ctx.moveTo(0, yZero);
    ctx.lineTo(w, yZero);
    ctx.stroke();

    // Y-axis
    const xZero = ((0 - xMin) / (xMax - xMin)) * w;
    ctx.beginPath();
    ctx.moveTo(xZero, 0);
    ctx.lineTo(xZero, h);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Draw function curve
    const primaryColor = style.getPropertyValue('--primary').trim();
    ctx.strokeStyle = primaryColor ? `hsl(${primaryColor})` : '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w; px++) {
      const x = xMin + (px / w) * (xMax - xMin);
      const y = activations(activation, x);
      const py = h - ((y - yLow) / (yHigh - yLow)) * h;
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Draw current point
    const pointX = ((rawZ - xMin) / (xMax - xMin)) * w;
    const pointY = h - ((output - yLow) / (yHigh - yLow)) * h;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(pointX, pointY, 4, 0, Math.PI * 2);
    ctx.fill();

  }, [activation, rawZ, output]);

  useEffect(() => {
    drawGraph();
  }, [drawGraph]);

  const reset = () => {
    setWeights([0.5, -0.3]);
    setBias([-0.1]);
    setInputs([0.7, 0.4]);
  };

  const nodeRadius = 20;

  // Node positions (SVG coords)
  const inputNodes = [
    { x: 60, y: 50, label: 'x₁' },
    { x: 60, y: 130, label: 'x₂' },
  ];
  const outputNode = { x: 260, y: 90, label: 'ŷ' };

  return (
    <div className="w-full space-y-4">
      {/* Network Visualization */}
      <div className="flex justify-center">
        <svg viewBox="0 0 320 180" className="w-full max-w-sm" aria-label="Neural network diagram">
          {/* Connections */}
          {inputNodes.map((node, i) => {
            const weight = weights[i];
            const thickness = Math.max(1, Math.abs(weight) * 4);
            const color = weight >= 0 ? 'stroke-green-500' : 'stroke-red-400';
            return (
              <line
                key={i}
                x1={node.x + nodeRadius}
                y1={node.y}
                x2={outputNode.x - nodeRadius}
                y2={outputNode.y}
                className={`${color} transition-all duration-300`}
                strokeWidth={thickness}
                strokeOpacity={0.7}
              />
            );
          })}

          {/* Input nodes */}
          {inputNodes.map((node, i) => (
            <g key={`input-${i}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r={nodeRadius}
                className="fill-primary/20 stroke-primary transition-all duration-300"
                strokeWidth={2}
              />
              <text x={node.x} y={node.y - 8} textAnchor="middle" className="fill-foreground text-[10px] font-mono">
                {node.label}
              </text>
              <text x={node.x} y={node.y + 10} textAnchor="middle" className="fill-primary text-[11px] font-bold font-mono">
                {inputs[i].toFixed(1)}
              </text>
            </g>
          ))}

          {/* Weight labels */}
          {inputNodes.map((node, i) => {
            const midX = (node.x + nodeRadius + outputNode.x - nodeRadius) / 2;
            const midY = (node.y + outputNode.y) / 2;
            return (
              <text
                key={`w-${i}`}
                x={midX}
                y={midY - 6}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px] font-mono"
              >
                w{i + 1}={weights[i].toFixed(2)}
              </text>
            );
          })}

          {/* Output node */}
          <g>
            <circle
              cx={outputNode.x}
              cy={outputNode.y}
              r={nodeRadius + 4}
              className="transition-all duration-300"
              fill={`hsl(${output > 0.5 ? 142 : 0}, ${Math.abs(output - 0.5) * 140}%, ${50 + (1 - Math.abs(output - 0.5)) * 30}%)`}
              opacity={0.3}
            />
            <circle
              cx={outputNode.x}
              cy={outputNode.y}
              r={nodeRadius}
              className="fill-background stroke-primary transition-all duration-300"
              strokeWidth={2}
            />
            <text x={outputNode.x} y={outputNode.y - 8} textAnchor="middle" className="fill-foreground text-[10px] font-mono">
              {outputNode.label}
            </text>
            <text
              x={outputNode.x}
              y={outputNode.y + 10}
              textAnchor="middle"
              className="fill-primary text-[11px] font-bold font-mono"
            >
              {output.toFixed(3)}
            </text>
          </g>

          {/* Bias label */}
          <text x={outputNode.x} y={outputNode.y + nodeRadius + 16} textAnchor="middle" className="fill-muted-foreground text-[9px] font-mono">
            bias={bias[0].toFixed(2)}
          </text>
        </svg>
      </div>

      {/* Activation function selector + mini graph */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          {(Object.keys(ACTIVATION_LABELS) as ActivationFn[]).map((fn) => (
            <button
              key={fn}
              onClick={() => setActivation(fn)}
              className={`px-2.5 py-1 transition-colors ${
                activation === fn
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {ACTIVATION_LABELS[fn]}
            </button>
          ))}
        </div>
        <canvas
          aria-label="Activation function graph"
          ref={graphCanvasRef}
          width={80}
          height={40}
          className="rounded border border-border/50 bg-muted/20"
          style={{ width: 80, height: 40 }}
        />
      </div>

      {/* Equation */}
      <div className="text-center text-xs font-mono text-muted-foreground bg-muted/30 rounded-md py-2 px-3">
        {ACTIVATION_LABELS[activation]}({inputs[0].toFixed(1)}×{weights[0].toFixed(2)} + {inputs[1].toFixed(1)}×{weights[1].toFixed(2)} + {bias[0].toFixed(2)}) = {ACTIVATION_LABELS[activation]}({rawZ.toFixed(3)}) = <span className="text-primary font-bold">{output.toFixed(3)}</span>
      </div>

      {/* Controls */}
      <div className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="neuron-x1" className="text-xs text-muted-foreground">Input x₁: {inputs[0].toFixed(1)}</label>
            <input
              id="neuron-x1" type="range"
              min={0}
              max={1}
              step={0.1}
              value={inputs[0]}
              onChange={(e) => setInputs([parseFloat(e.target.value), inputs[1]])}
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="neuron-x2" className="text-xs text-muted-foreground">Input x₂: {inputs[1].toFixed(1)}</label>
            <input
              id="neuron-x2" type="range"
              min={0}
              max={1}
              step={0.1}
              value={inputs[1]}
              onChange={(e) => setInputs([inputs[0], parseFloat(e.target.value)])}
              className="w-full"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="neuron-w1" className="text-xs text-muted-foreground">Weight w₁: {weights[0].toFixed(2)}</label>
            <input
              id="neuron-w1" type="range"
              min={-2}
              max={2}
              step={0.1}
              value={weights[0]}
              onChange={(e) => setWeights([parseFloat(e.target.value), weights[1]])}
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="neuron-w2" className="text-xs text-muted-foreground">Weight w₂: {weights[1].toFixed(2)}</label>
            <input
              id="neuron-w2" type="range"
              min={-2}
              max={2}
              step={0.1}
              value={weights[1]}
              onChange={(e) => setWeights([weights[0], parseFloat(e.target.value)])}
              className="w-full"
            />
          </div>
        </div>
        <div className="max-w-[200px] mx-auto">
          <label htmlFor="neuron-bias" className="text-xs text-muted-foreground">Bias: {bias[0].toFixed(2)}</label>
          <input
            id="neuron-bias" type="range"
            min={-2}
            max={2}
            step={0.1}
            value={bias[0]}
            onChange={(e) => setBias([parseFloat(e.target.value)])}
            className="w-full"
          />
        </div>
      </div>

      <div className="flex justify-center">
        <Button onClick={reset} size="sm" variant="ghost">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
        </Button>
      </div>
      <p className="text-xs text-center text-muted-foreground">
        Single-neuron perceptron. Switch activation functions and adjust parameters to see how the output changes.
      </p>
    </div>
  );
}
