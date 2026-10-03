"use client";

import { useAchievements } from "@/contexts/AchievementContext";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

interface FlappyBirdGameProps {
  className?: string;
}

export const FlappyBirdGame: React.FC<FlappyBirdGameProps> = ({
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">(
    "idle",
  );
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const { unlockAchievement } = useAchievements();

  const birdRef = useRef({
    x: 60,
    y: 180,
    velocity: 0,
    radius: 12,
  });

  const pipesRef = useRef<
    Array<{ x: number; topHeight: number; bottomY: number; passed: boolean }>
  >([]);
  const frameIdRef = useRef<number | null>(null);
  const scoreRef = useRef(0);

  const GRAVITY = 0.35;
  const JUMP_STRENGTH = -6.5;
  const PIPE_SPEED = 2;
  const PIPE_SPAWN_INTERVAL = 110;
  const PIPE_GAP = 95;
  const frameCountRef = useRef(0);

  // Jump handler
  const jump = useCallback(() => {
    if (gameState === "idle") {
      setGameState("playing");
      birdRef.current.velocity = JUMP_STRENGTH;
    } else if (gameState === "playing") {
      birdRef.current.velocity = JUMP_STRENGTH;
    } else if (gameState === "gameover") {
      // Restart
      birdRef.current = { x: 60, y: 180, velocity: JUMP_STRENGTH, radius: 12 };
      pipesRef.current = [];
      scoreRef.current = 0;
      setScore(0);
      frameCountRef.current = 0;
      setGameState("playing");
    }
  }, [gameState]);

  // Handle keyboard & touch
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [jump]);

  // Main game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let isRunning = true;

    const loop = () => {
      if (!isRunning) return;

      const width = canvas.width;
      const height = canvas.height;

      // ── Update State ────────────────────────────────────────────────────────
      if (gameState === "playing") {
        frameCountRef.current++;

        // Apply physics to bird
        const bird = birdRef.current;
        bird.velocity += GRAVITY;
        bird.y += bird.velocity;

        // Spawn pipes
        if (frameCountRef.current % PIPE_SPAWN_INTERVAL === 0) {
          const minH = 40;
          const maxH = height - PIPE_GAP - 50;
          const topH = Math.floor(Math.random() * (maxH - minH)) + minH;
          pipesRef.current.push({
            x: width,
            topHeight: topH,
            bottomY: topH + PIPE_GAP,
            passed: false,
          });
        }

        // Move and update pipes
        const pipes = pipesRef.current;
        for (let i = pipes.length - 1; i >= 0; i--) {
          const pipe = pipes[i];
          pipe.x -= PIPE_SPEED;

          // Check score
          if (!pipe.passed && pipe.x + 35 < bird.x) {
            pipe.passed = true;
            scoreRef.current += 1;
            setScore(scoreRef.current);
            if (scoreRef.current > highScore) {
              setHighScore(scoreRef.current);
            }
            if (scoreRef.current >= 10) {
              unlockAchievement("flappy_master");
            }
          }

          // Remove offscreen
          if (pipe.x + 40 < 0) {
            pipes.splice(i, 1);
          }

          // Collision detection
          const pipeWidth = 36;
          const hitsPipeX =
            bird.x + bird.radius > pipe.x &&
            bird.x - bird.radius < pipe.x + pipeWidth;
          const hitsTop = bird.y - bird.radius < pipe.topHeight;
          const hitsBottom = bird.y + bird.radius > pipe.bottomY;

          if (hitsPipeX && (hitsTop || hitsBottom)) {
            setGameState("gameover");
          }
        }

        // Check boundary collision
        if (bird.y - bird.radius < 0 || bird.y + bird.radius > height - 15) {
          setGameState("gameover");
        }
      }

      // ── Draw ────────────────────────────────────────────────────────────────
      // Background gradient (Cyberpunk / Retro Dusk)
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, "#0b0f19");
      grad.addColorStop(0.6, "#1a1b26");
      grad.addColorStop(1, "#24283b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Distant pixel city silhouette
      ctx.fillStyle = "rgba(42, 45, 62, 0.6)";
      for (let i = 0; i < width; i += 28) {
        const bH = 30 + ((i * 17) % 50);
        ctx.fillRect(i, height - bH - 15, 24, bH);
      }

      // Ground
      ctx.fillStyle = "#16161e";
      ctx.fillRect(0, height - 15, width, 15);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(0, height - 15, width, 2);

      // Draw Pipes
      const pipes = pipesRef.current;
      for (const pipe of pipes) {
        // Top pipe
        const topGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + 36, 0);
        topGrad.addColorStop(0, "#10b981");
        topGrad.addColorStop(0.5, "#34d399");
        topGrad.addColorStop(1, "#059669");

        ctx.fillStyle = topGrad;
        ctx.fillRect(pipe.x, 0, 36, pipe.topHeight);
        ctx.strokeStyle = "#047857";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pipe.x, 0, 36, pipe.topHeight);
        // Top pipe lip
        ctx.fillRect(pipe.x - 2, pipe.topHeight - 12, 40, 12);
        ctx.strokeRect(pipe.x - 2, pipe.topHeight - 12, 40, 12);

        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.bottomY, 36, height - pipe.bottomY);
        ctx.strokeRect(pipe.x, pipe.bottomY, 36, height - pipe.bottomY);
        // Bottom pipe lip
        ctx.fillRect(pipe.x - 2, pipe.bottomY, 40, 12);
        ctx.strokeRect(pipe.x - 2, pipe.bottomY, 40, 12);
      }

      // Draw Bird
      const bird = birdRef.current;
      ctx.save();
      ctx.translate(bird.x, bird.y);
      const angle = Math.min(
        Math.PI / 4,
        Math.max(-Math.PI / 4, (bird.velocity * 4 * Math.PI) / 180),
      );
      ctx.rotate(angle);

      // Glowing body
      ctx.fillStyle = "#fbbf24";
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
      ctx.fill();

      // Wing
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.ellipse(-3, 2, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(5, -4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(6, -4, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Beak
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(8, -1);
      ctx.lineTo(15, 2);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Overlay text
      if (gameState === "idle") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 22px monospace";
        ctx.textAlign = "center";
        ctx.fillText("FLAPPY BIRD", width / 2, height / 2 - 30);

        ctx.fillStyle = "#ffffff";
        ctx.font = "14px monospace";
        ctx.fillText("Press SPACE / Click to Fly", width / 2, height / 2 + 10);
      } else if (gameState === "gameover") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = "#f43f5e";
        ctx.font = "bold 24px monospace";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", width / 2, height / 2 - 30);

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "16px monospace";
        ctx.fillText(`Score: ${scoreRef.current}`, width / 2, height / 2 + 5);

        ctx.fillStyle = "#38bdf8";
        ctx.font = "13px monospace";
        ctx.fillText("Click or SPACE to Restart", width / 2, height / 2 + 40);
      }

      frameIdRef.current = requestAnimationFrame(loop);
    };

    frameIdRef.current = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
    };
  }, [gameState, highScore, unlockAchievement]);

  return (
    <div
      className={`flex flex-col items-center justify-between h-full bg-[#11111b] p-3 select-none ${className}`}
      onClick={jump}
    >
      {/* Game Header */}
      <div className="flex justify-between items-center w-full max-w-[340px] px-2 py-1 mb-2 bg-white/5 rounded-lg border border-white/10 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-yellow-400 font-bold">🐦 FLAPPY</span>
          <span className="text-gray-400">SCORE:</span>
          <span className="text-white font-bold text-sm">{score}</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-400">
          <span>BEST:</span>
          <span className="text-emerald-400 font-bold">{highScore}</span>
        </div>
      </div>

      {/* Game Canvas */}
      <div className="relative rounded-lg overflow-hidden border border-white/10 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={340}
          height={380}
          className="cursor-pointer block"
        />
      </div>

      <div className="text-[11px] text-gray-400 mt-2 font-mono">
        Controls: Spacebar / Click / Touch to Flap
      </div>
    </div>
  );
};
