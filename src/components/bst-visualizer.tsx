'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, RotateCcw, Trash2, Search } from 'lucide-react';

interface BSTNode {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

function insertNode(root: BSTNode | null, value: number): BSTNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) return { ...root, left: insertNode(root.left, value) };
  if (value > root.value) return { ...root, right: insertNode(root.right, value) };
  return root; // duplicate
}

function deleteNode(root: BSTNode | null, value: number): BSTNode | null {
  if (!root) return null;
  if (value < root.value) return { ...root, left: deleteNode(root.left, value) };
  if (value > root.value) return { ...root, right: deleteNode(root.right, value) };
  // Found node
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  // Two children — find in-order successor
  let successor = root.right;
  while (successor.left) successor = successor.left;
  return { ...root, value: successor.value, right: deleteNode(root.right, successor.value) };
}

type TraversalType = 'inorder' | 'preorder' | 'postorder' | 'levelorder';

function traverse(root: BSTNode | null, type: TraversalType): number[] {
  if (!root) return [];
  if (type === 'inorder') return [...traverse(root.left, type), root.value, ...traverse(root.right, type)];
  if (type === 'preorder') return [root.value, ...traverse(root.left, type), ...traverse(root.right, type)];
  if (type === 'postorder') return [...traverse(root.left, type), ...traverse(root.right, type), root.value];
  // Level order (BFS)
  const result: number[] = [];
  const queue: BSTNode[] = [root];
  while (queue.length) {
    const node = queue.shift()!;
    result.push(node.value);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return result;
}

function searchPath(root: BSTNode | null, target: number): number[] {
  const path: number[] = [];
  let node = root;
  while (node) {
    path.push(node.value);
    if (target === node.value) break;
    if (target < node.value) node = node.left;
    else node = node.right;
  }
  return path;
}

interface LayoutNode {
  value: number;
  x: number;
  y: number;
  left: LayoutNode | null;
  right: LayoutNode | null;
}

function layoutTree(node: BSTNode | null, depth: number, left: number, right: number): LayoutNode | null {
  if (!node) return null;
  const x = (left + right) / 2;
  const y = depth * 50 + 30;
  return {
    value: node.value,
    x,
    y,
    left: layoutTree(node.left, depth + 1, left, x),
    right: layoutTree(node.right, depth + 1, x, right),
  };
}

function flattenLayout(node: LayoutNode | null): LayoutNode[] {
  if (!node) return [];
  return [node, ...flattenLayout(node.left), ...flattenLayout(node.right)];
}

function getEdges(node: LayoutNode | null): { x1: number; y1: number; x2: number; y2: number }[] {
  if (!node) return [];
  const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
  if (node.left) {
    edges.push({ x1: node.x, y1: node.y, x2: node.left.x, y2: node.left.y });
    edges.push(...getEdges(node.left));
  }
  if (node.right) {
    edges.push({ x1: node.x, y1: node.y, x2: node.right.x, y2: node.right.y });
    edges.push(...getEdges(node.right));
  }
  return edges;
}

function getTreeDepth(node: BSTNode | null): number {
  if (!node) return 0;
  return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right));
}

export function BSTVisualizer() {
  const [root, setRoot] = useState<BSTNode | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [highlighted, setHighlighted] = useState<Set<number>>(new Set());
  const [traversalType, setTraversalType] = useState<TraversalType>('inorder');
  const [traversalResult, setTraversalResult] = useState<number[]>([]);
  const [animIndex, setAnimIndex] = useState(-1);

  const depth = getTreeDepth(root);
  const svgHeight = Math.max(120, depth * 50 + 60);
  const layoutRoot = useMemo(() => layoutTree(root, 0, 0, 400), [root]);
  const nodes = useMemo(() => flattenLayout(layoutRoot), [layoutRoot]);
  const edges = useMemo(() => getEdges(layoutRoot), [layoutRoot]);

  const handleInsert = useCallback(() => {
    const val = parseInt(inputValue);
    if (isNaN(val)) return;
    setRoot(prev => insertNode(prev, val));
    setInputValue('');
    setTraversalResult([]);
    setAnimIndex(-1);
    setHighlighted(new Set());
  }, [inputValue]);

  const handleDelete = useCallback(() => {
    const val = parseInt(inputValue);
    if (isNaN(val)) return;
    setRoot(prev => deleteNode(prev, val));
    setInputValue('');
    setTraversalResult([]);
    setAnimIndex(-1);
    setHighlighted(new Set());
  }, [inputValue]);

  const handleTraverse = useCallback(() => {
    if (!root) return;
    const result = traverse(root, traversalType);
    setTraversalResult(result);
    setHighlighted(new Set());
    setAnimIndex(-1);

    // Animate highlighting
    result.forEach((val, i) => {
      setTimeout(() => {
        setHighlighted(prev => new Set([...prev, val]));
        setAnimIndex(i);
      }, (i + 1) * 400);
    });
  }, [root, traversalType]);

  const handleReset = useCallback(() => {
    setRoot(null);
    setInputValue('');
    setTraversalResult([]);
    setAnimIndex(-1);
    setHighlighted(new Set());
  }, []);

  const handleQuickFill = useCallback(() => {
    const values = [50, 30, 70, 20, 40, 60, 80];
    let tree: BSTNode | null = null;
    values.forEach(v => { tree = insertNode(tree, v); });
    setRoot(tree);
    setTraversalResult([]);
    setAnimIndex(-1);
    setHighlighted(new Set());
  }, []);

  const handleSearch = useCallback(() => {
    const val = parseInt(inputValue);
    if (isNaN(val) || !root) return;
    const path = searchPath(root, val);
    setTraversalResult(path);
    setHighlighted(new Set());
    setAnimIndex(-1);
    path.forEach((v, i) => {
      setTimeout(() => {
        setHighlighted(prev => new Set([...prev, v]));
        setAnimIndex(i);
      }, (i + 1) * 500);
    });
  }, [inputValue, root]);

  return (
    <div className="w-full space-y-3">
      {/* Controls */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <input
          type="number"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleInsert(); }}
          placeholder="Value"
          className="w-20 bg-muted/30 border border-border/50 rounded-md px-2 py-1.5 text-base sm:text-sm font-mono text-center focus:outline-none focus:border-primary/50"
        />
        <Button onClick={handleInsert} size="sm" variant="outline" disabled={!inputValue}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Insert
        </Button>
        <Button onClick={handleDelete} size="sm" variant="outline" disabled={!inputValue}>
          <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
        </Button>
        <Button onClick={handleSearch} size="sm" variant="outline" disabled={!inputValue || !root}>
          <Search className="mr-1 h-3.5 w-3.5" /> Search
        </Button>
        <Button onClick={handleQuickFill} size="sm" variant="ghost" disabled={!!root}>
          Quick Fill
        </Button>
        <Button onClick={handleReset} size="sm" variant="ghost">
          <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reset
        </Button>
      </div>

      {/* Tree SVG */}
      <svg viewBox={`0 0 400 ${svgHeight}`} className="w-full bg-muted/20 rounded-lg border border-border/50" style={{ minHeight: 120 }}>
        {/* Edges */}
        {edges.map((e, i) => (
          <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} className="stroke-muted-foreground/30" strokeWidth={1.5} />
        ))}
        {/* Nodes */}
        {nodes.map(n => {
          const isHighlighted = highlighted.has(n.value);
          return (
            <g key={n.value}>
              <circle
                cx={n.x}
                cy={n.y}
                r={16}
                className={`transition-all duration-300 ${
                  isHighlighted
                    ? 'fill-primary stroke-primary'
                    : 'fill-background stroke-primary/60'
                }`}
                strokeWidth={2}
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                className={`text-[11px] font-mono font-bold transition-all duration-300 ${
                  isHighlighted ? 'fill-primary-foreground' : 'fill-foreground'
                }`}
              >
                {n.value}
              </text>
            </g>
          );
        })}
        {nodes.length === 0 && (
          <text x="200" y="65" textAnchor="middle" className="fill-muted-foreground/50 text-xs">
            Insert nodes to build the tree
          </text>
        )}
      </svg>

      {/* Traversal controls */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          {(['inorder', 'preorder', 'postorder', 'levelorder'] as TraversalType[]).map(t => (
            <button
              key={t}
              onClick={() => { setTraversalType(t); setHighlighted(new Set()); setTraversalResult([]); setAnimIndex(-1); }}
              className={`px-2.5 py-1.5 transition-colors ${traversalType === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {t === 'inorder' ? 'In-Order' : t === 'preorder' ? 'Pre-Order' : t === 'postorder' ? 'Post-Order' : 'Level-Order'}
            </button>
          ))}
        </div>
        <Button onClick={handleTraverse} size="sm" variant="outline" disabled={!root}>
          Traverse
        </Button>
      </div>

      {/* Traversal result */}
      {traversalResult.length > 0 && (
        <div className="flex items-center justify-center gap-1 flex-wrap">
          {traversalResult.map((val, i) => (
            <span
              key={i}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-md text-xs font-mono font-bold transition-all duration-300 ${
                i <= animIndex ? 'bg-primary text-primary-foreground scale-100' : 'bg-muted text-muted-foreground scale-90'
              }`}
            >
              {val}
            </span>
          ))}
        </div>
      )}

      <p className="text-xs text-center text-muted-foreground">
        Binary Search Tree &bull; Insert, delete, and traverse nodes
      </p>
    </div>
  );
}
