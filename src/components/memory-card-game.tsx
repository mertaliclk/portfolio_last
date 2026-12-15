'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, Trophy } from 'lucide-react';

const EMOJI_POOL = ['🚀', '🧠', '🔒', '⚡', '🎯', '💡', '🔥', '🌐', '🤖', '🛡️', '📡', '🧬'];

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function createDeck(pairs: number): Card[] {
  const selected = EMOJI_POOL.slice(0, pairs);
  const deck = [...selected, ...selected].map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }));
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

type Difficulty = 'easy' | 'medium' | 'hard';
const GRID_CONFIG: Record<Difficulty, { pairs: number; cols: number; label: string }> = {
  easy: { pairs: 6, cols: 4, label: '4×3' },
  medium: { pairs: 8, cols: 4, label: '4×4' },
  hard: { pairs: 12, cols: 6, label: '6×4' },
};

export function MemoryCardGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [cards, setCards] = useState<Card[]>(() => createDeck(GRID_CONFIG.medium.pairs));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [bestScores, setBestScores] = useState<Record<Difficulty, number | null>>({
    easy: null,
    medium: null,
    hard: null,
  });
  const lockRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const allMatched = cards.length > 0 && cards.every(c => c.matched);
  const config = GRID_CONFIG[difficulty];

  // Timer
  useEffect(() => {
    if (startTime && !allMatched) {
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [startTime, allMatched]);

  // Save best score on win
  useEffect(() => {
    if (allMatched && moves > 0) {
      setBestScores(prev => {
        const current = prev[difficulty];
        if (current === null || moves < current) {
          return { ...prev, [difficulty]: moves };
        }
        return prev;
      });
    }
  }, [allMatched, moves, difficulty]);

  const handleFlip = useCallback((id: number) => {
    if (lockRef.current) return;
    const card = cards.find(c => c.id === id);
    if (!card || card.flipped || card.matched) return;

    if (!startTime) setStartTime(Date.now());

    const newFlipped = [...flippedIds, id];
    setCards(prev => prev.map(c => c.id === id ? { ...c, flipped: true } : c));
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      lockRef.current = true;
      const [first, second] = newFlipped;
      const card1 = cards.find(c => c.id === first)!;
      const card2 = cards.find(c => c.id === second)!;

      if (card1.emoji === card2.emoji) {
        // Match!
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === first || c.id === second ? { ...c, matched: true } : c
          ));
          setFlippedIds([]);
          lockRef.current = false;
        }, 400);
      } else {
        // No match — flip back
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === first || c.id === second ? { ...c, flipped: false } : c
          ));
          setFlippedIds([]);
          lockRef.current = false;
        }, 800);
      }
    }
  }, [cards, flippedIds, startTime]);

  const reset = useCallback((diff?: Difficulty) => {
    const d = diff || difficulty;
    if (timerRef.current) clearInterval(timerRef.current);
    setCards(createDeck(GRID_CONFIG[d].pairs));
    setFlippedIds([]);
    setMoves(0);
    setStartTime(null);
    setElapsed(0);
    lockRef.current = false;
    if (diff) setDifficulty(diff);
  }, [difficulty]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full space-y-3">
      {/* Stats bar */}
      <div className="flex items-center justify-center gap-6 text-xs">
        <div className="text-center">
          <p className="uppercase tracking-wider text-muted-foreground text-[10px]">Moves</p>
          <p className="font-mono font-bold text-lg text-foreground">{moves}</p>
        </div>
        <div className="text-center">
          <p className="uppercase tracking-wider text-muted-foreground text-[10px]">Time</p>
          <p className="font-mono font-bold text-lg text-foreground">{formatTime(elapsed)}</p>
        </div>
        {bestScores[difficulty] !== null && (
          <div className="text-center">
            <p className="uppercase tracking-wider text-muted-foreground text-[10px]">Best</p>
            <p className="font-mono font-bold text-lg text-primary">{bestScores[difficulty]} moves</p>
          </div>
        )}
      </div>

      {/* Difficulty selector */}
      <div className="flex items-center justify-center">
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
            <button
              key={d}
              onClick={() => reset(d)}
              className={`px-2 sm:px-3 py-1.5 transition-colors ${
                difficulty === d
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)} ({GRID_CONFIG[d].label})
            </button>
          ))}
        </div>
      </div>

      {/* Card grid */}
      <div className="flex justify-center">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${config.cols}, 1fr)`, width: '100%', maxWidth: config.cols * 72 - 8 }}
        >
          {cards.map(card => (
            <button
              key={card.id}
              onClick={() => handleFlip(card.id)}
              className={`relative w-full aspect-square rounded-lg transition-all duration-300 perspective-500 ${
                card.matched
                  ? 'bg-primary/15 border-2 border-primary/30 scale-95'
                  : card.flipped
                  ? 'bg-card border-2 border-primary shadow-md'
                  : 'bg-muted hover:bg-muted/80 active:scale-95 border-2 border-transparent hover:border-primary/20 cursor-pointer'
              }`}
              disabled={card.matched}
              aria-label={card.flipped || card.matched ? card.emoji : 'Hidden card'}
            >
              <span
                className={`absolute inset-0 flex items-center justify-center text-2xl transition-all duration-300 ${
                  card.flipped || card.matched ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 rotate-180'
                }`}
              >
                {card.emoji}
              </span>
              <span
                className={`absolute inset-0 flex items-center justify-center text-muted-foreground/40 text-lg font-bold transition-all duration-300 ${
                  card.flipped || card.matched ? 'opacity-0 scale-50' : 'opacity-100 scale-100'
                }`}
              >
                ?
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Win overlay */}
      {allMatched && (
        <div className="text-center space-y-2 py-2 animate-in fade-in duration-500">
          <div className="flex items-center justify-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <p className="text-lg font-bold text-foreground">All pairs found!</p>
          </div>
          <p className="text-sm text-muted-foreground">
            {moves} moves in {formatTime(elapsed)}
            {bestScores[difficulty] === moves && ' 🎉 New best!'}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center">
        <Button onClick={() => reset()} size="sm" variant="ghost">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> New Game
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Flip two cards at a time to find matching pairs. Fewer moves is better!
      </p>
    </div>
  );
}
