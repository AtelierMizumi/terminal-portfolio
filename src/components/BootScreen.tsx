"use client";

import { PORTFOLIO } from "@/config/portfolio.config";
import { AnimatePresence, motion } from "framer-motion";
import type React from "react";
import { useCallback, useEffect, useState } from "react";

interface BootScreenProps {
  onComplete: () => void;
}

const CACHYOS_BANNER = [
  "   _____            _             ____   _____ ",
  "  / ____|          | |           / __ \\ / ____|",
  " | |     __ _  ___ | |__  _   _ | |  | | (___  ",
  " | |    / _` |/ __|| '_ \\| | | || |  | |\\___ \\ ",
  " | |___| (_| | (__ | | | | |_| || |__| |____) |",
  "  \\_____\\__,_|\\___||_| |_|\\__, | \\____/|_____/ ",
  "                           __/ |               ",
  "                          |___/                ",
];

export const BootScreen: React.FC<BootScreenProps> = ({ onComplete }) => {
  const [lines, setLines] = useState<
    Array<{
      id: number;
      type: "banner" | "info" | "ok" | "header";
      text: string;
    }>
  >([]);
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const finishBoot = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      typeof sessionStorage !== "undefined"
    ) {
      sessionStorage.setItem("hasBooted", "true");
    }
    setIsDone(true);
    setTimeout(onComplete, 400);
  }, [onComplete]);

  // Handle ESC or Space to skip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.code === "Space") {
        e.preventDefault();
        finishBoot();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [finishBoot]);

  useEffect(() => {
    // Check if session has already booted
    if (
      typeof window !== "undefined" &&
      typeof sessionStorage !== "undefined" &&
      sessionStorage.getItem("hasBooted")
    ) {
      onComplete();
      return;
    }

    const bootSequence: Array<{
      type: "banner" | "info" | "ok" | "header";
      text: string;
      delay: number;
    }> = [
      ...CACHYOS_BANNER.map((line) => ({
        type: "banner" as const,
        text: line,
        delay: 20,
      })),
      {
        type: "header" as const,
        text: "CachyOS Linux x86_64 v6.14.4-cachyos-bore",
        delay: 80,
      },
      {
        type: "info" as const,
        text: `Hardware: ${PORTFOLIO.system.host} (${PORTFOLIO.system.cpu})`,
        delay: 50,
      },
      {
        type: "info" as const,
        text: `Memory: ${PORTFOLIO.system.memory} | GPU: ${PORTFOLIO.system.gpu}`,
        delay: 50,
      },
      {
        type: "ok" as const,
        text: "Loaded kernel modules: nvidia, snd_hda_intel, hid_zmk",
        delay: 60,
      },
      {
        type: "ok" as const,
        text: "Mounted root filesystem on /dev/nvme0n1p2 (BTRFS zstd:3)",
        delay: 60,
      },
      {
        type: "ok" as const,
        text: "Started D-Bus System Message Bus & systemd-logind",
        delay: 60,
      },
      {
        type: "ok" as const,
        text: "Detected ZMK Custom Split Keyboard Controller (OLED Active)",
        delay: 70,
      },
      {
        type: "ok" as const,
        text: "Started PipeWire Low-Latency Audio Server (48kHz 24-bit)",
        delay: 70,
      },
      {
        type: "ok" as const,
        text: "Initialized Wayland Graphics Server (KWin 6.3.4)",
        delay: 70,
      },
      {
        type: "ok" as const,
        text: "Reached target Graphical Interface & Multi-User Desktop",
        delay: 70,
      },
      {
        type: "header" as const,
        text: `Starting user session for ${PORTFOLIO.identity.username}...`,
        delay: 100,
      },
    ];

    let currentIndex = 0;
    let timer: NodeJS.Timeout;

    const runNext = () => {
      if (currentIndex >= bootSequence.length) {
        setProgress(100);
        timer = setTimeout(() => {
          finishBoot();
        }, 500);
        return;
      }

      const item = bootSequence[currentIndex];
      setLines((prev) => [
        ...prev,
        { id: currentIndex, type: item.type, text: item.text },
      ]);
      currentIndex++;
      setProgress(Math.round((currentIndex / bootSequence.length) * 100));
      timer = setTimeout(runNext, item.delay);
    };

    timer = setTimeout(runNext, 100);

    return () => clearTimeout(timer);
  }, [onComplete, finishBoot]);

  if (isDone) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.02 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="fixed inset-0 z-[9999] bg-[#07080d] text-gray-200 font-mono text-xs sm:text-sm p-4 sm:p-8 overflow-hidden flex flex-col justify-between select-none cursor-pointer"
        onClick={finishBoot}
      >
        {/* CRT Scanline & Phosphor Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_60%,rgba(0,0,0,0.85)_100%)] z-40" />
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,24,0)_50%,rgba(0,0,0,0.35)_50%)] bg-[length:100%_4px] z-50 opacity-40" />

        {/* Content Stream */}
        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar space-y-1">
          {lines.map((line) => {
            if (line.type === "banner") {
              return (
                <div
                  key={`b-${line.id}`}
                  className="font-bold text-cyan-400 leading-none whitespace-pre text-[10px] sm:text-xs drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]"
                >
                  {line.text}
                </div>
              );
            }
            if (line.type === "ok") {
              return (
                <div key={`b-${line.id}`} className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1 rounded border border-emerald-500/30 text-[10px]">
                    [ OK ]
                  </span>
                  <span className="text-gray-300">{line.text}</span>
                </div>
              );
            }
            if (line.type === "header") {
              return (
                <div
                  key={`b-${line.id}`}
                  className="text-cyan-300 font-bold mt-2 mb-1 flex items-center gap-2"
                >
                  <span className="text-purple-400">⚡</span>
                  <span>{line.text}</span>
                </div>
              );
            }
            return (
              <div key={`b-${line.id}`} className="text-gray-400 text-xs pl-2">
                {line.text}
              </div>
            );
          })}
          {/* Glowing prompt cursor */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-emerald-400">cachyos@mizumi:~$</span>
            <span className="w-2 h-4 bg-cyan-400 animate-pulse inline-block" />
          </div>
        </div>

        {/* Bottom Status & Skip Bar */}
        <div className="relative z-10 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <span className="text-cyan-400 font-bold">BOOTING SYSTEM</span>
            <div className="flex-1 sm:w-48 h-2 bg-white/10 rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-gray-400 text-[11px] font-mono">
              {progress}%
            </span>
          </div>

          <div className="text-[11px] text-gray-500 flex items-center gap-2">
            <span>Press</span>
            <kbd className="bg-white/10 text-gray-300 px-1.5 py-0.5 rounded border border-white/20 text-[10px]">
              ESC
            </kbd>
            <span>or click to skip</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BootScreen;
