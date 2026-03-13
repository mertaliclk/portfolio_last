'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Pause } from 'lucide-react';

const BAR_COUNT = 30;

type Algorithm = 'bubble' | 'selection' | 'insertion' | 'quick' | 'merge';

const ALGORITHM_LABELS: Record<Algorithm, string> = {
  bubble: 'Bubble',
  selection: 'Selection',
  insertion: 'Insertion',
  quick: 'Quick',
  merge: 'Merge',
};

function generateArray(count: number): number[] {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 90) + 10);
}

type SortStep = {
  array: number[];
  comparing: [number, number] | null;
  swapping: [number, number] | null;
  sorted: number[];
};

function generateBubbleSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [];
  const sorted: number[] = [];
  for (let i = arr.length - 1; i > 0; i--) {
    for (let j = 0; j < i; j++) {
      steps.push({ array: [...arr], comparing: [j, j + 1], swapping: null, sorted: [...sorted] });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        steps.push({ array: [...arr], comparing: null, swapping: [j, j + 1], sorted: [...sorted] });
      }
    }
    sorted.push(i);
  }
  sorted.push(0);
  steps.push({ array: [...arr], comparing: null, swapping: null, sorted: [...sorted] });
  return steps;
}

function generateSelectionSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [];
  const sorted: number[] = [];
  for (let i = 0; i < arr.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      steps.push({ array: [...arr], comparing: [minIdx, j], swapping: null, sorted: [...sorted] });
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      steps.push({ array: [...arr], comparing: null, swapping: [i, minIdx], sorted: [...sorted] });
    }
    sorted.push(i);
  }
  sorted.push(arr.length - 1);
  steps.push({ array: [...arr], comparing: null, swapping: null, sorted: [...sorted] });
  return steps;
}

function generateInsertionSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [];
  const sorted: number[] = [0];
  for (let i = 1; i < arr.length; i++) {
    let j = i;
    while (j > 0 && arr[j] < arr[j - 1]) {
      steps.push({ array: [...arr], comparing: [j - 1, j], swapping: null, sorted: [...sorted] });
      [arr[j], arr[j - 1]] = [arr[j - 1], arr[j]];
      steps.push({ array: [...arr], comparing: null, swapping: [j - 1, j], sorted: [...sorted] });
      j--;
    }
    if (j === i) {
      steps.push({ array: [...arr], comparing: [j - 1 >= 0 ? j - 1 : 0, j], swapping: null, sorted: [...sorted] });
    }
    sorted.push(i);
  }
  steps.push({ array: [...arr], comparing: null, swapping: null, sorted: Array.from({ length: arr.length }, (_, k) => k) });
  return steps;
}

function generateQuickSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [];
  const finalSorted: number[] = [];

  function partition(lo: number, hi: number): number {
    const pivot = arr[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      steps.push({ array: [...arr], comparing: [j, hi], swapping: null, sorted: [...finalSorted] });
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          steps.push({ array: [...arr], comparing: null, swapping: [i, j], sorted: [...finalSorted] });
        }
      }
    }
    [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
    steps.push({ array: [...arr], comparing: null, swapping: [i + 1, hi], sorted: [...finalSorted] });
    return i + 1;
  }

  function quickSort(lo: number, hi: number) {
    if (lo >= hi) {
      if (lo === hi) finalSorted.push(lo);
      return;
    }
    const p = partition(lo, hi);
    finalSorted.push(p);
    quickSort(lo, p - 1);
    quickSort(p + 1, hi);
  }

  quickSort(0, arr.length - 1);
  steps.push({ array: [...arr], comparing: null, swapping: null, sorted: Array.from({ length: arr.length }, (_, k) => k) });
  return steps;
}

function generateMergeSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [];
  const finalSorted: number[] = [];

  function mergeSort(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    mergeSort(lo, mid);
    mergeSort(mid + 1, hi);
    merge(lo, mid, hi);
  }

  function merge(lo: number, mid: number, hi: number) {
    const left = arr.slice(lo, mid + 1);
    const right = arr.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
      steps.push({ array: [...arr], comparing: [lo + i, mid + 1 + j], swapping: null, sorted: [...finalSorted] });
      if (left[i] <= right[j]) {
        arr[k] = left[i];
        i++;
      } else {
        arr[k] = right[j];
        j++;
      }
      steps.push({ array: [...arr], comparing: null, swapping: [k, k], sorted: [...finalSorted] });
      k++;
    }
    while (i < left.length) {
      arr[k] = left[i];
      steps.push({ array: [...arr], comparing: null, swapping: [k, k], sorted: [...finalSorted] });
      i++; k++;
    }
    while (j < right.length) {
      arr[k] = right[j];
      steps.push({ array: [...arr], comparing: null, swapping: [k, k], sorted: [...finalSorted] });
      j++; k++;
    }
  }

  mergeSort(0, arr.length - 1);
  steps.push({ array: [...arr], comparing: null, swapping: null, sorted: Array.from({ length: arr.length }, (_, k) => k) });
  return steps;
}

function generateSteps(input: number[], algorithm: Algorithm): SortStep[] {
  switch (algorithm) {
    case 'bubble': return generateBubbleSortSteps(input);
    case 'selection': return generateSelectionSortSteps(input);
    case 'insertion': return generateInsertionSortSteps(input);
    case 'quick': return generateQuickSortSteps(input);
    case 'merge': return generateMergeSortSteps(input);
  }
}

const SPEED_OPTIONS = [
  { label: '0.5×', ms: 100 },
  { label: '1×', ms: 50 },
  { label: '2×', ms: 25 },
  { label: '4×', ms: 10 },
];

export function SortingVisualizer() {
  const [array, setArray] = useState<number[]>(() => generateArray(BAR_COUNT));
  const [algorithm, setAlgorithm] = useState<Algorithm>('bubble');
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const speedRef = useRef(SPEED_OPTIONS[1].ms);

  const currentDisplay = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null;
  const displayArray = currentDisplay ? currentDisplay.array : array;
  const isComplete = currentDisplay?.sorted.length === BAR_COUNT;

  const stopAnimation = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const startSort = useCallback(() => {
    if (isComplete) return;
    if (steps.length === 0) {
      const newSteps = generateSteps(array, algorithm);
      setSteps(newSteps);
      setCurrentStep(0);
      setIsRunning(true);
    } else {
      setIsRunning(true);
    }
  }, [array, steps, isComplete, algorithm]);

  useEffect(() => {
    if (isRunning && steps.length > 0) {
      intervalRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            stopAnimation();
            return prev;
          }
          return prev + 1;
        });
      }, speedRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, steps, stopAnimation, speedIdx]);

  const changeSpeed = (idx: number) => {
    setSpeedIdx(idx);
    speedRef.current = SPEED_OPTIONS[idx].ms;
    if (isRunning && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            stopAnimation();
            return prev;
          }
          return prev + 1;
        });
      }, SPEED_OPTIONS[idx].ms);
    }
  };

  const reset = () => {
    stopAnimation();
    const newArr = generateArray(BAR_COUNT);
    setArray(newArr);
    setSteps([]);
    setCurrentStep(-1);
  };

  const switchAlgorithm = (algo: Algorithm) => {
    if (isRunning) return;
    stopAnimation();
    setAlgorithm(algo);
    setSteps([]);
    setCurrentStep(-1);
  };

  const getBarColor = (index: number) => {
    if (!currentDisplay) return 'bg-primary/70';
    if (currentDisplay.sorted.includes(index)) return 'bg-green-500';
    if (currentDisplay.swapping && (currentDisplay.swapping[0] === index || currentDisplay.swapping[1] === index))
      return 'bg-red-400';
    if (currentDisplay.comparing && (currentDisplay.comparing[0] === index || currentDisplay.comparing[1] === index))
      return 'bg-yellow-400';
    return 'bg-primary/70';
  };

  return (
    <div className="w-full space-y-4">
      {/* Algorithm selector */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(Object.keys(ALGORITHM_LABELS) as Algorithm[]).map((algo) => (
          <button
            key={algo}
            onClick={() => switchAlgorithm(algo)}
            disabled={isRunning}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
              algorithm === algo
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted disabled:opacity-50'
            }`}
          >
            {ALGORITHM_LABELS[algo]}
          </button>
        ))}
      </div>

      <div className="flex items-end justify-center gap-[2px] h-48 sm:h-56 bg-muted/30 rounded-lg p-4">
        {displayArray.map((value, index) => (
          <div
            key={index}
            className={`flex-1 rounded-t-sm transition-all duration-75 ${getBarColor(index)}`}
            style={{ height: `${value}%` }}
          />
        ))}
      </div>

      <div className="flex items-center justify-center gap-3">
        {!isRunning && !isComplete && (
          <Button onClick={startSort} size="sm" variant="outline">
            <Play className="mr-1.5 h-3.5 w-3.5" /> {currentStep > 0 ? 'Resume' : 'Sort'}
          </Button>
        )}
        {isRunning && (
          <Button onClick={stopAnimation} size="sm" variant="outline">
            <Pause className="mr-1.5 h-3.5 w-3.5" /> Pause
          </Button>
        )}
        <Button onClick={reset} size="sm" variant="ghost">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
        </Button>

        {/* Speed control */}
        <div className="flex items-center gap-1 ml-2 border-l pl-3 border-border">
          <span className="text-[10px] text-muted-foreground mr-0.5">Speed</span>
          {SPEED_OPTIONS.map((opt, idx) => (
            <button
              key={opt.label}
              onClick={() => changeSpeed(idx)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                speedIdx === idx
                  ? 'bg-primary/20 text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        {ALGORITHM_LABELS[algorithm]} Sort &bull; {isComplete ? 'Sorted!' : isRunning ? 'Sorting...' : 'Press Sort to begin'}
        {currentStep > 0 && !isComplete && ` · Step ${currentStep + 1}/${steps.length}`}
      </p>
    </div>
  );
}
