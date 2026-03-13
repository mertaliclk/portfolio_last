'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, Bot } from 'lucide-react';

type Player = 'X' | 'O';
type Cell = Player | null;
type Board = Cell[];
type Difficulty = 'easy' | 'medium' | 'impossible';

const WINNING_LINES = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6],         // diags
];

function checkWinner(board: Board): { winner: Player; line: number[] } | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a]!, line };
    }
  }
  return null;
}

function isBoardFull(board: Board): boolean {
  return board.every(cell => cell !== null);
}

// Minimax with alpha-beta pruning
function minimax(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number,
  maxDepth: number
): number {
  const result = checkWinner(board);
  if (result) return result.winner === 'O' ? 10 - depth : depth - 10;
  if (isBoardFull(board) || depth >= maxDepth) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i]) continue;
      board[i] = 'O';
      best = Math.max(best, minimax(board, depth + 1, false, alpha, beta, maxDepth));
      board[i] = null;
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i]) continue;
      board[i] = 'X';
      best = Math.min(best, minimax(board, depth + 1, true, alpha, beta, maxDepth));
      board[i] = null;
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function getAIMove(board: Board, difficulty: Difficulty): number {
  const empty = board.map((c, i) => c === null ? i : -1).filter(i => i >= 0);
  if (empty.length === 0) return -1;

  // Easy: random move
  if (difficulty === 'easy') {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // Medium: 50% optimal, 50% random
  if (difficulty === 'medium' && Math.random() < 0.4) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // Impossible / Medium (60%): full minimax
  const boardCopy = [...board];
  let bestScore = -Infinity;
  let bestMove = empty[0];
  const maxDepth = difficulty === 'medium' ? 4 : 9;

  for (const i of empty) {
    boardCopy[i] = 'O';
    const score = minimax(boardCopy, 0, false, -Infinity, Infinity, maxDepth);
    boardCopy[i] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }

  return bestMove;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  impossible: 'Impossible',
};

export function TicTacToe() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>('impossible');
  const [scores, setScores] = useState({ player: 0, ai: 0, draw: 0 });
  const [thinking, setThinking] = useState(false);
  const [gameCount, setGameCount] = useState(0);

  const result = useMemo(() => checkWinner(board), [board]);
  const isDraw = useMemo(() => !result && isBoardFull(board), [board, result]);
  const gameOver = !!result || isDraw;

  const aiMove = useCallback((currentBoard: Board, diff: Difficulty) => {
    setThinking(true);
    // Small delay for feel
    setTimeout(() => {
      const move = getAIMove(currentBoard, diff);
      if (move >= 0) {
        const newBoard = [...currentBoard];
        newBoard[move] = 'O';
        setBoard(newBoard);

        const aiResult = checkWinner(newBoard);
        if (aiResult) {
          setScores(prev => ({ ...prev, ai: prev.ai + 1 }));
        } else if (isBoardFull(newBoard)) {
          setScores(prev => ({ ...prev, draw: prev.draw + 1 }));
        }
      }
      setIsPlayerTurn(true);
      setThinking(false);
    }, 300);
  }, []);

  const handleClick = useCallback((index: number) => {
    if (board[index] || gameOver || !isPlayerTurn || thinking) return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);

    const playerResult = checkWinner(newBoard);
    if (playerResult) {
      setScores(prev => ({ ...prev, player: prev.player + 1 }));
      return;
    }
    if (isBoardFull(newBoard)) {
      setScores(prev => ({ ...prev, draw: prev.draw + 1 }));
      return;
    }

    setIsPlayerTurn(false);
    aiMove(newBoard, difficulty);
  }, [board, gameOver, isPlayerTurn, thinking, difficulty, aiMove]);

  const reset = useCallback(() => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setThinking(false);
    setGameCount(g => g + 1);
  }, []);

  const resetScores = useCallback(() => {
    reset();
    setScores({ player: 0, ai: 0, draw: 0 });
  }, [reset]);

  const getCellContent = (cell: Cell, index: number) => {
    const isWinning = result?.line.includes(index);
    if (cell === 'X') {
      return (
        <svg viewBox="0 0 100 100" className={`w-8 h-8 sm:w-10 sm:h-10 ${isWinning ? 'text-green-500' : 'text-primary'}`}>
          <line x1="20" y1="20" x2="80" y2="80" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          <line x1="80" y1="20" x2="20" y2="80" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
        </svg>
      );
    }
    if (cell === 'O') {
      return (
        <svg viewBox="0 0 100 100" className={`w-8 h-8 sm:w-10 sm:h-10 ${isWinning ? 'text-green-500' : 'text-red-400'}`}>
          <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="12" />
        </svg>
      );
    }
    return null;
  };

  const statusMessage = result
    ? result.winner === 'X' ? '🎉 You win!' : '🤖 AI wins!'
    : isDraw
    ? "It's a draw!"
    : thinking
    ? 'AI is thinking...'
    : 'Your turn (X)';

  return (
    <div className="w-full space-y-3">
      {/* Scoreboard */}
      <div className="flex items-center justify-center gap-6 text-xs">
        <div className="text-center">
          <p className="uppercase tracking-wider text-muted-foreground text-[10px]">You (X)</p>
          <p className="font-mono font-bold text-lg text-primary">{scores.player}</p>
        </div>
        <div className="text-center">
          <p className="uppercase tracking-wider text-muted-foreground text-[10px]">Draw</p>
          <p className="font-mono font-bold text-lg text-muted-foreground">{scores.draw}</p>
        </div>
        <div className="text-center">
          <p className="uppercase tracking-wider text-muted-foreground text-[10px]">AI (O)</p>
          <p className="font-mono font-bold text-lg text-red-400">{scores.ai}</p>
        </div>
      </div>

      {/* Difficulty selector */}
      <div className="flex items-center justify-center">
        <div className="flex bg-muted rounded-md overflow-hidden text-xs">
          {(['easy', 'medium', 'impossible'] as Difficulty[]).map(d => (
            <button
              key={d}
              onClick={() => { if (!thinking) { setDifficulty(d); reset(); } }}
              className={`px-3 py-1.5 transition-colors ${
                difficulty === d
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {DIFFICULTY_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <p className={`text-sm text-center font-medium ${
        result?.winner === 'X' ? 'text-green-500' : result?.winner === 'O' ? 'text-red-400' : 'text-muted-foreground'
      }`}>
        {statusMessage}
      </p>

      {/* Board */}
      <div className="mx-auto w-fit">
        <div className="grid grid-cols-3 gap-1.5 bg-muted/40 rounded-lg p-1.5">
          {board.map((cell, i) => (
            <button
              key={`${gameCount}-${i}`}
              onClick={() => handleClick(i)}
              disabled={!!cell || gameOver || !isPlayerTurn || thinking}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-md flex items-center justify-center transition-all duration-150 ${
                cell
                  ? 'bg-muted/60'
                  : 'bg-muted/30 hover:bg-muted/80 active:bg-primary/10 cursor-pointer'
              } ${result?.line.includes(i) ? 'bg-green-500/10 ring-1 ring-green-500/30' : ''} disabled:cursor-default`}
              aria-label={`Cell ${i + 1}`}
            >
              {getCellContent(cell, i)}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {gameOver && (
          <Button onClick={reset} size="sm" variant="outline">
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Play Again
          </Button>
        )}
        <Button onClick={resetScores} size="sm" variant="ghost">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset Scores
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        {difficulty === 'impossible'
          ? 'Nobody has ever beaten this AI. Think you\'re the first?'
          : difficulty === 'medium'
          ? 'AI plays optimally ~60% of moves. A fair challenge.'
          : 'AI plays randomly. Warm up before the real fight!'}
      </p>
    </div>
  );
}
