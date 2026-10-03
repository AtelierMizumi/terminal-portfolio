"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";

interface RainEffectProps {
  className?: string;
  intensity?: "light" | "medium" | "heavy";
  soundEnabled?: boolean;
}

interface Drop {
  x: number;
  y: number;
  length: number;
  speed: number;
  thickness: number;
  opacity: number;
  layer: number; // 0: back, 1: mid, 2: front
}

interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

export const RainEffect: React.FC<RainEffectProps> = ({
  className = "",
  intensity = "medium",
  soundEnabled = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isMuted, setIsMuted] = useState(!soundEnabled);
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Web Audio Rain synthesizer (Pink/Brown noise filter)
  useEffect(() => {
    if (isMuted) {
      if (gainNodeRef.current && audioContextRef.current) {
        gainNodeRef.current.gain.linearRampToValueAtTime(
          0,
          audioContextRef.current.currentTime + 0.5,
        );
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        // biome-ignore lint/suspicious/noExplicitAny: Webkit audio fallback
        (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      // Generate brown/pink noise buffer
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // Gain compensation
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // Bandpass / Lowpass filter for muffled cozy rain sound
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 850;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.2);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start(0);

      gainNodeRef.current = gain;
      noiseNodeRef.current = whiteNoise;
    } catch {
      // Audio not supported or blocked by autoplay
    }

    return () => {
      try {
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
      } catch {
        // cleanup ignore
      }
    };
  }, [isMuted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let width = canvas.width;
    let height = canvas.height;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Number of drops based on intensity
    const dropCount =
      intensity === "light" ? 120 : intensity === "heavy" ? 380 : 240;

    const drops: Drop[] = [];
    const splashes: Splash[] = [];

    // Initialize drops
    for (let i = 0; i < dropCount; i++) {
      const layer = Math.random() < 0.25 ? 2 : Math.random() < 0.5 ? 1 : 0;
      drops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        length:
          layer === 2
            ? 28 + Math.random() * 16
            : layer === 1
              ? 16 + Math.random() * 10
              : 8 + Math.random() * 8,
        speed:
          layer === 2
            ? 16 + Math.random() * 8
            : layer === 1
              ? 11 + Math.random() * 5
              : 6 + Math.random() * 4,
        thickness: layer === 2 ? 1.6 : layer === 1 ? 1.1 : 0.7,
        opacity: layer === 2 ? 0.65 : layer === 1 ? 0.4 : 0.2,
        layer,
      });
    }

    // Lightning flash timer
    let flashOpacity = 0;
    let nextLightning = Date.now() + 12000 + Math.random() * 10000;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Ambient moody atmosphere overlay
      ctx.fillStyle = "rgba(10, 15, 28, 0.45)";
      ctx.fillRect(0, 0, width, height);

      // Handle lightning
      const now = Date.now();
      if (now > nextLightning) {
        flashOpacity = 0.35 + Math.random() * 0.2;
        nextLightning = now + 18000 + Math.random() * 15000;
      }
      if (flashOpacity > 0) {
        ctx.fillStyle = `rgba(180, 200, 255, ${flashOpacity})`;
        ctx.fillRect(0, 0, width, height);
        flashOpacity -= 0.03;
      }

      // Wind tilt angle
      const windX = -1.2;

      // Update & Draw Drops
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];

        drop.x += windX;
        drop.y += drop.speed;

        // Draw raindrop streak
        ctx.beginPath();
        const strokeColor =
          drop.layer === 2
            ? `rgba(186, 230, 253, ${drop.opacity})` // Light cyan
            : drop.layer === 1
              ? `rgba(147, 197, 253, ${drop.opacity})` // Sky blue
              : `rgba(203, 213, 225, ${drop.opacity})`; // Soft slate
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = drop.thickness;
        ctx.lineCap = "round";

        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + windX * 2, drop.y + drop.length);
        ctx.stroke();

        // Check ground hit
        if (drop.y > height - 10) {
          // Trigger splash for larger drops
          if (drop.layer >= 1 && splashes.length < 60) {
            for (let s = 0; s < (drop.layer === 2 ? 3 : 2); s++) {
              splashes.push({
                x: drop.x,
                y: height - 10,
                vx: (Math.random() - 0.5) * 3,
                vy: -(Math.random() * 2 + 1),
                radius: Math.random() * 1.5 + 0.5,
                alpha: 0.6,
              });
            }
          }

          // Reset drop to top
          drop.y = -drop.length - Math.random() * 20;
          drop.x = Math.random() * (width + 100);
        }

        if (drop.x < -20) {
          drop.x = width + 20;
        }
      }

      // Update & Draw Splashes
      for (let i = splashes.length - 1; i >= 0; i--) {
        const splash = splashes[i];
        splash.x += splash.vx;
        splash.y += splash.vy;
        splash.vy += 0.2; // Gravity
        splash.alpha -= 0.04;

        if (splash.alpha <= 0) {
          splashes.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(splash.x, splash.y, splash.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${splash.alpha})`;
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, [intensity]);

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-10 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Atmospheric rain sound toggle button */}
      <button
        type="button"
        onClick={() => setIsMuted((prev) => !prev)}
        className="pointer-events-auto absolute bottom-14 right-4 z-50 bg-[#1e1e2e]/80 hover:bg-[#1e1e2e] text-cyan-400 border border-white/10 rounded-full px-3 py-1.5 text-xs font-mono backdrop-blur-md transition-all flex items-center gap-1.5 shadow-lg active:scale-95"
        title="Toggle Rain Audio"
      >
        <span>{isMuted ? "🔇" : "🌧️"}</span>
        <span className="text-[11px] text-gray-300">
          {isMuted ? "Unmute Rain" : "Mute Rain"}
        </span>
      </button>
    </div>
  );
};
