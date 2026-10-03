"use client";

import { useAchievements } from "@/contexts/AchievementContext";
import type React from "react";
import { useCallback, useEffect, useState } from "react";

interface Game2048Props {
  className?: string;
}

type Board = number[][];

const TILE_COLORS: Record<number, { bg: string; text: string }> = {
  2: { bg: "#313244", text: "#cdd6f4" },
  4: { bg: "#45475a", text: "#cdd6f4" },
  8: { bg: "#f9e2af", text: "#11111b" },
  16: { bg: "#fab387", text: "#11111b" },
  32: { bg: "#f38ba8", text: "#11111b" },
  64: { bg: "#eba0ac", text: "#11111b" },
  128: { bg: "#f5c2e7", text: "#11111b" },
  256: { bg: "#cba6f7", text: "#11111b" },
  512: { bg: "#89b4fa", text: "#11111b" },
  1024: { bg: "#74c7ec", text: "#11111b" },
  2048: { bg: "#a6e3a1", text: "#11111b" },
};

const GRID_SLOTS = [
  { r: 0, c: 0, slotId: "slot-0-0" },
  { r: 0, c: 1, slotId: "slot-0-1" },
  { r: 0, c: 2, slotId: "slot-0-2" },
  { r: 0, c: 3, slotId: "slot-0-3" },
  { r: 1, c: 0, slotId: "slot-1-0" },
  { r: 1, c: 1, slotId: "slot-1-1" },
  { r: 1, c: 2, slotId: "slot-1-2" },
  { r: 1, c: 3, slotId: "slot-1-3" },
  { r: 2, c: 0, slotId: "slot-2-0" },
  { r: 2, c: 1, slotId: "slot-2-1" },
  { r: 2, c: 2, slotId: "slot-2-2" },
  { r: 2, c: 3, slotId: "slot-2-3" },
  { r: 3, c: 0, slotId: "slot-3-0" },
  { r: 3, c: 1, slotId: "slot-3-1" },
  { r: 3, c: 2, slotId: "slot-3-2" },
  { r: 3, c: 3, slotId: "slot-3-3" },
];

export const Game2048: React.FC<Game2048Props> = ({ className = "" }) => {
  const [board, setBoard] = useState<Board>(() => getInitialBoard());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const { unlockAchievement } = useAchievements();

  function getInitialBoard(): Board {
    const b = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    addRandom(b);
    addRandom(b);
    return b;
  }

  function addRandom(b: Board): boolean {
    const emptyCells: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (b[r][c] === 0) emptyCells.push([r, c]);
      }
    }
    if (emptyCells.length === 0) return false;
    const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    b[r][c] = Math.random() < 0.9 ? 2 : 4;
    return true;
  }

  const restart = () => {
    setBoard(getInitialBoard());
    setScore(0);
    setGameOver(false);
    setWon(false);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: addRandom and board are updated atomically
  const move = useCallback(
    (direction: "UP" | "DOWN" | "LEFT" | "RIGHT") => {
      if (gameOver) return;

      let changed = false;
      let pointsEarned = 0;
      const newBoard = board.map((row) => [...row]);

      const slide = (row: number[]): number[] => {
        const arr = row.filter((val) => val !== 0);
        for (let i = 0; i < arr.length - 1; i++) {
          if (arr[i] === arr[i + 1]) {
            arr[i] *= 2;
            pointsEarned += arr[i];
            if (arr[i] === 2048) {
              setWon(true);
              unlockAchievement("puzzle_master");
            }
            arr.splice(i + 1, 1);
          }
        }
        while (arr.length < 4) {
          arr.push(0);
        }
        return arr;
      };

      if (direction === "LEFT") {
        for (let r = 0; r < 4; r++) {
          const original = [...newBoard[r]];
          newBoard[r] = slide(newBoard[r]);
          if (newBoard[r].some((val, idx) => val !== original[idx])) {
            changed = true;
          }
        }
      } else if (direction === "RIGHT") {
        for (let r = 0; r < 4; r++) {
          const original = [...newBoard[r]];
          newBoard[r] = slide(newBoard[r].reverse()).reverse();
          if (newBoard[r].some((val, idx) => val !== original[idx])) {
            changed = true;
          }
        }
      } else if (direction === "UP") {
        for (let c = 0; c < 4; c++) {
          const col = [
            newBoard[0][c],
            newBoard[1][c],
            newBoard[2][c],
            newBoard[3][c],
          ];
          const slid = slide(col);
          for (let r = 0; r < 4; r++) {
            if (newBoard[r][c] !== slid[r]) changed = true;
            newBoard[r][c] = slid[r];
          }
        }
      } else if (direction === "DOWN") {
        for (let c = 0; c < 4; c++) {
          const col = [
            newBoard[3][c],
            newBoard[2][c],
            newBoard[1][c],
            newBoard[0][c],
          ];
          const slid = slide(col);
          for (let r = 0; r < 4; r++) {
            if (newBoard[3 - r][c] !== slid[r]) changed = true;
            newBoard[3 - r][c] = slid[r];
          }
        }
      }

      if (changed) {
        addRandom(newBoard);
        setBoard(newBoard);
        setScore((prev) => {
          const newS = prev + pointsEarned;
          if (newS > bestScore) setBestScore(newS);
          return newS;
        });

        // Check game over
        let canMove = false;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (newBoard[r][c] === 0) canMove = true;
            if (c < 3 && newBoard[r][c] === newBoard[r][c + 1]) canMove = true;
            if (r < 3 && newBoard[r][c] === newBoard[r + 1][c]) canMove = true;
          }
        }
        if (!canMove) setGameOver(true);
      }
    },
    [board, gameOver, bestScore, unlockAchievement],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") {
        e.preventDefault();
        move("LEFT");
      } else if (e.key === "ArrowRight" || e.key === "d") {
        e.preventDefault();
        move("RIGHT");
      } else if (e.key === "ArrowUp" || e.key === "w") {
        e.preventDefault();
        move("UP");
      } else if (e.key === "ArrowDown" || e.key === "s") {
        e.preventDefault();
        move("DOWN");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [move]);

  return (
    <div
      className={`flex flex-col items-center justify-between h-full bg-[#181825] p-4 text-white font-mono select-none ${className}`}
    >
      {/* Header bar */}
      <div className="flex justify-between items-center w-full max-w-[320px]">
        <div>
          <h2 className="text-2xl font-bold tracking-wider text-purple-400">
            2048
          </h2>
          <p className="text-[10px] text-gray-400">Join the numbers</p>
        </div>
        <div className="flex gap-2">
          <div className="bg-[#313244] px-2.5 py-1 rounded text-center">
            <span className="block text-[9px] text-gray-400">SCORE</span>
            <span className="font-bold text-sm text-yellow-300">{score}</span>
          </div>
          <div className="bg-[#313244] px-2.5 py-1 rounded text-center">
            <span className="block text-[9px] text-gray-400">BEST</span>
            <span className="font-bold text-sm text-emerald-400">
              {bestScore}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Board */}
      <div className="relative bg-[#11111b] p-3 rounded-xl border border-white/10 shadow-2xl">
        <div className="grid grid-cols-4 gap-2.5 w-[280px] h-[280px]">
          {GRID_SLOTS.map(({ r, c, slotId }) => {
            const val = board[r][c];
            const theme = TILE_COLORS[val] || {
              bg: "#fab387",
              text: "#11111b",
            };
            return (
              <div
                key={slotId}
                className="rounded-lg flex items-center justify-center font-bold text-lg transition-all duration-100"
                style={{
                  backgroundColor:
                    val === 0 ? "rgba(255,255,255,0.04)" : theme.bg,
                  color: theme.text,
                  boxShadow:
                    val > 0 ? "0 4px 6px -1px rgba(0, 0, 0, 0.3)" : "none",
                }}
              >
                {val > 0 ? val : ""}
              </div>
            );
          })}
        </div>

        {/* Game Over / Win Overlay */}
        {(gameOver || won) && (
          <div className="absolute inset-0 bg-black/80 rounded-xl flex flex-col items-center justify-center backdrop-blur-sm">
            <h3
              className={`text-2xl font-bold mb-2 ${
                won ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {won ? "You Win!" : "Game Over"}
            </h3>
            <p className="text-sm text-gray-300 mb-4">Final Score: {score}</p>
            <button
              type="button"
              onClick={restart}
              className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Controls & Restart */}
      <div className="flex justify-between items-center w-full max-w-[320px] text-xs text-gray-400">
        <span>Controls: Arrow Keys / WASD</span>
        <button
          type="button"
          onClick={restart}
          className="text-xs text-purple-400 hover:text-purple-300 underline"
        >
          Restart
        </button>
      </div>
    </div>
  );
};
