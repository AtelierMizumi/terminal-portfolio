"use client";

import { AudioVisualizerProvider } from "@/contexts/AudioVisualizerContext";
import { AchievementProvider } from "@/contexts/AchievementContext";
import { useWindowStore } from "@/store/windowStore";
import { useDesktopStore } from "@/store/desktopStore";
import type { AppComponentType } from "@/store/windowStore";
import { animate, createScope } from "animejs";
import { motion } from "framer-motion";
import {
  Coffee,
  FileText,
  FolderOpen,
  Gamepad2,
  Music,
  Terminal as TerminalIcon,
  User,
} from "lucide-react";
import dynamic from "next/dynamic";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { AmbianceOverlay } from "../components/AmbianceOverlay";
import { ArchMenu } from "../components/ArchMenu";
import BackgroundSelector from "../components/BackgroundSelector";
import { DesktopIcon } from "../components/DesktopIcon";
import { GamesExplorer } from "../components/GamesExplorer";
import MusicPlayer from "../components/MusicPlayer";
import { TopBar } from "../components/TopBar";
import { Window, WindowManager } from "../components/WindowManager";
import { ThemeProvider } from "../components/theme-provider";
import { WobbleProvider } from "../components/window-wobble-provider";

// ─── Dynamic imports ──────────────────────────────────────────────────────────

const SnakeGame = dynamic(() => import("../components/games/SnakeGame"), {
  ssr: false,
});
const TetrisGame = dynamic(() => import("../components/games/TetrisGame"), {
  ssr: false,
});
const AboutWindow = dynamic(() => import("../components/AboutWindow"), {
  ssr: false,
});
const ResumeViewer = dynamic(() => import("../components/ResumeViewer"), {
  ssr: false,
});
const BootScreen = dynamic(() => import("../components/BootScreen"), {
  ssr: false,
});
const FileManager = dynamic(() => import("../components/FileManager"), {
  ssr: false,
});
const Terminal = dynamic(() => import("../components/Terminal"), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-gray-800">
      <p className="text-gray-300">Terminal loading...</p>
    </div>
  ),
});

// ─── App-component renderer ───────────────────────────────────────────────────

/**
 * Maps a window's `component` type to the actual React element to render.
 * Keeps client.tsx free of window-type switch statements.
 */
const AppContent: React.FC<{
  component: AppComponentType;
  // biome-ignore lint/suspicious/noExplicitAny: Extra window metadata is app-specific
  meta?: Record<string, any>;
  backgrounds: string[];
  currentBackground: string;
  onSelectBackground: (path: string) => void;
}> = ({ component, meta, backgrounds, currentBackground, onSelectBackground }) => {
  switch (component) {
    case "terminal":
      return <Terminal className="h-full" />;
    case "music":
      return <MusicPlayer className="h-full" />;
    case "about":
      return <AboutWindow className="h-full" />;
    case "resume":
      return <ResumeViewer className="h-full" />;
    case "files":
      return <FileManager className="h-full" />;
    case "backgroundSelector":
      return (
        <BackgroundSelector
          backgrounds={backgrounds}
          currentBackground={currentBackground}
          onSelect={onSelectBackground}
        />
      );
    case "game": {
      const gameId = meta?.gameId as string | undefined;
      if (gameId === "tetris") return <TetrisGame className="h-full" />;
      if (gameId === "snake") return <SnakeGame className="h-full" />;
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-800">
          <div className="text-center">
            <div className="text-4xl mb-4">
              {gameId === "flappy-bird" && "🐦"}
              {gameId === "mario" && "🍄"}
              {gameId === "chess" && "♟️"}
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              {meta?.title ?? "Game"}
            </h2>
            <p className="text-white/60">Coming soon!</p>
          </div>
        </div>
      );
    }
    default:
      return null;
  }
};

// ─── Default window sizes per component type ──────────────────────────────────

const DEFAULT_SIZES: Record<AppComponentType, { width: number; height: number }> = {
  terminal: { width: 620, height: 420 },
  music: { width: 400, height: 550 },
  about: { width: 480, height: 600 },
  resume: { width: 520, height: 650 },
  files: { width: 800, height: 550 },
  backgroundSelector: { width: 500, height: 420 },
  game: { width: 500, height: 540 },
};

// ─── Client ───────────────────────────────────────────────────────────────────

export const Client: React.FC = () => {
  // ── Window store ──────────────────────────────────────────────────────────
  const windows = useWindowStore((s) => s.windows);
  const openWindow = useWindowStore((s) => s.openWindow);

  // ── Desktop store ─────────────────────────────────────────────────────────
  const currentBackground = useDesktopStore(s => s.currentBackground);
  const backgroundIndex = useDesktopStore(s => s.backgroundIndex);
  const isVideoBackground = useDesktopStore(s => s.isVideoBackground);
  const setBackground = useDesktopStore(s => s.setBackground);

  // ── Local UI state (non-window) ───────────────────────────────────────────
  const [archMenuOpen, setArchMenuOpen] = useState(false);
  const [gamesExplorerOpen, setGamesExplorerOpen] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [coffees, setCoffees] = useState<{ id: string; x: number; y: number }[]>([]);
  const [isRaining, setIsRaining] = useState(false);
  const [mounted, setMounted] = useState(false);

  const clientRef = useRef<HTMLDivElement>(null);
  // biome-ignore lint/suspicious/noExplicitAny: Required for animation scope type compatibility
  const animationScope = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  // ── Background list ───────────────────────────────────────────────────────
  const backgrounds = React.useMemo(
    () => [
      "/background/cyan-mountains.jpg",
      "/background/islands.jpg",
      "/background/blue_green.png",
      "/background/blocks.png",
      "/background/unicat.png",
      "/background/cyan-gradient.png",
      "/background/nilou.mp4",
    ],
    [],
  );

  const handleSetBackground = useCallback((path: string) => {
    const isVideo = path.endsWith(".mp4") || path.endsWith(".webm");
    const index = backgrounds.indexOf(path);
    setBackground(path, index !== -1 ? index : 0, isVideo);
  }, [backgrounds, setBackground]);

  const cycleBackground = useCallback(() => {
    const next = (backgroundIndex + 1) % backgrounds.length;
    const nextPath = backgrounds[next];
    const isVideo = nextPath.endsWith(".mp4") || nextPath.endsWith(".webm");
    setBackground(nextPath, next, isVideo);
  }, [backgroundIndex, backgrounds, setBackground]);

  // ── Shared open-window helper ─────────────────────────────────────────────
  const openApp = useCallback(
    (
      component: AppComponentType,
      title: string,
      // biome-ignore lint/suspicious/noExplicitAny: Extra window metadata is app-specific
      meta?: Record<string, any>,
    ) => {
      const { width, height } = {
        ...DEFAULT_SIZES[component],
        // Override game size for tetris
        ...(component === "game" && meta?.gameId === "tetris"
          ? { width: 450, height: 640 }
          : {}),
      };
      const offsetX = Math.floor(Math.random() * 80);
      const offsetY = Math.floor(Math.random() * 60);
      openWindow({
        id: `${component}-${Date.now()}`,
        title,
        component,
        x: 120 + offsetX,
        y: 80 + offsetY,
        width,
        height,
        meta,
      });
    },
    [openWindow],
  );

  // ── Convenience openers ───────────────────────────────────────────────────
  const createTerminal = useCallback(() => openApp("terminal", "Terminal"), [openApp]);
  const openMusicPlayer = useCallback(() => openApp("music", "Music Player"), [openApp]);
  const openAboutWindow = useCallback(() => openApp("about", "About Me"), [openApp]);
  const openResumeWindow = useCallback(() => openApp("resume", "Resume"), [openApp]);
  const openFileManager = useCallback(() => openApp("files", "File Manager"), [openApp]);
  const openBackgroundSelector = useCallback(
    () => openApp("backgroundSelector", "Background Selector"),
    [openApp],
  );

  // ── Game launch (from GamesExplorer) ─────────────────────────────────────
  // biome-ignore lint/suspicious/noExplicitAny: GameItem type from GamesExplorer
  const handleGameLaunch = useCallback(
    (game: any) => {
      openApp("game", game.name, { gameId: game.id });
      setGamesExplorerOpen(false);
    },
    [openApp],
  );

  // ── Anime.js scope ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!clientRef.current) return;
    animationScope.current = createScope({ root: clientRef }).add((self) => {
      self?.add("archButtonAnimation", () => {
        animate(".arch-button", {
          scale: [1, 1.2, 1],
          duration: 300,
          easing: "inOutQuad",
        });
      });
    });
    return () => animationScope.current?.revert();
  }, []);

  // ── Terminal custom events (open app, easter eggs) ────────────────────────
  useEffect(() => {
    const handleOpenApp = (e: Event) => {
      const { app } = (e as CustomEvent).detail ?? {};
      if (app === "music") openMusicPlayer();
      else if (app === "games") setGamesExplorerOpen(true);
      else if (app === "about") openAboutWindow();
      else if (app === "resume") openResumeWindow();
      else if (app === "files") openFileManager();
    };

    const handleEasterEgg = (e: Event) => {
      const { type } = (e as CustomEvent).detail ?? {};
      if (type === "coffee") {
        const x = Math.random() * (window.innerWidth - 100);
        const y = Math.random() * (window.innerHeight - 100);
        setCoffees((prev) => [...prev, { id: Date.now().toString(), x, y }]);
      } else if (type === "rain") {
        setIsRaining((prev) => !prev);
      } else if (type === "chill") {
        handleSetBackground("/background/nilou.mp4");
        openMusicPlayer();
      }
    };

    window.addEventListener("terminal-open-app", handleOpenApp);
    window.addEventListener("terminal-easter-egg", handleEasterEgg);
    return () => {
      window.removeEventListener("terminal-open-app", handleOpenApp);
      window.removeEventListener("terminal-easter-egg", handleEasterEgg);
    };
  }, [openMusicPlayer, openAboutWindow, openResumeWindow, openFileManager, setBackground]);

  // ── Desktop parallax ──────────────────────────────────────────────────────
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!backgroundRef.current) return;
      const x = (window.innerWidth / 2 - e.clientX) / 50;
      const y = (window.innerHeight / 2 - e.clientY) / 50;
      backgroundRef.current.style.transform = `scale(1.05) translate(${x}px, ${y}px)`;
    };
    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  // ── Open default terminal on first load ───────────────────────────────────
  useEffect(() => {
    openWindow({
      id: "terminal-default",
      title: "Terminal",
      component: "terminal",
      x: 100,
      y: 100,
      width: DEFAULT_SIZES.terminal.width,
      height: DEFAULT_SIZES.terminal.height,
    });
    // Only run once
    // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally run once
  }, []);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  const windowList = Object.values(windows);

  return (
    <AudioVisualizerProvider>
      <AchievementProvider>
        <ThemeProvider>
          <WobbleProvider>
            <WindowManager>
              {isBooting && <BootScreen onComplete={() => setIsBooting(false)} />}

            <div
              ref={clientRef}
              className="relative w-screen h-screen overflow-hidden bg-background"
            >
              {/* ── Background ─────────────────────────────────────────── */}
              <div
                ref={backgroundRef}
                className="absolute inset-0 transition-transform duration-75 ease-out will-change-transform scale-105"
              >
                {isVideoBackground ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: "brightness(0.8)" }}
                  >
                    <source src={currentBackground} type="video/mp4" />
                  </video>
                ) : (
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-all duration-500"
                    style={{ backgroundImage: `url('${currentBackground}')` }}
                  />
                )}
              </div>

              {/* ── Rain Overlay ────────────────────────────────────────── */}
              {isRaining && (
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                  <div
                    className="w-full h-full opacity-40 mix-blend-screen"
                    style={{
                      backgroundImage:
                        "url('https://media.giphy.com/media/Il9f7ZhytEiI0/giphy.gif')",
                      backgroundSize: "cover",
                    }}
                  />
                  <div className="absolute inset-0 bg-[#1e1e2e]/20 mix-blend-multiply" />
                </div>
              )}

              {/* ── Easter Egg: Draggable Coffees ───────────────────────── */}
              {coffees.map((coffee) => (
                <motion.div
                  key={coffee.id}
                  drag
                  dragMomentum={false}
                  initial={{ opacity: 0, scale: 0.5, x: coffee.x, y: coffee.y }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                  whileDrag={{ scale: 1.2, cursor: "grabbing" }}
                  className="absolute z-50 cursor-grab drop-shadow-lg"
                >
                  <div className="bg-[#1e1e2e]/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-xl flex flex-col items-center gap-1 group">
                    <Coffee className="w-8 h-8 text-[#f5c2e7] group-hover:text-[#f38ba8] transition-colors" />
                    <span className="text-[10px] text-gray-400 font-mono">
                      Lofi Fuel
                    </span>
                  </div>
                </motion.div>
              ))}

              {/* ── Desktop Icons ────────────────────────────────────────── */}
              <div className="absolute inset-x-8 inset-y-16 pointer-events-none">
                <div className="pointer-events-auto h-full flex flex-col gap-8 flex-wrap content-start">
                  <DesktopIcon
                    icon={<TerminalIcon size={24} />}
                    label="Terminal"
                    onClick={createTerminal}
                    x={0}
                    y={0}
                  />
                  <DesktopIcon
                    icon={<Music size={24} />}
                    label="Music"
                    onClick={openMusicPlayer}
                    x={0}
                    y={0}
                  />
                  <DesktopIcon
                    icon={<Gamepad2 size={24} />}
                    label="Games"
                    onClick={() => setGamesExplorerOpen(true)}
                    x={0}
                    y={0}
                  />
                  <DesktopIcon
                    icon={<User size={24} />}
                    label="About"
                    onClick={openAboutWindow}
                    x={0}
                    y={0}
                  />
                  <DesktopIcon
                    icon={<FileText size={24} />}
                    label="Resume"
                    onClick={openResumeWindow}
                    x={0}
                    y={0}
                  />
                  <DesktopIcon
                    icon={<FolderOpen size={24} />}
                    label="Files"
                    onClick={openFileManager}
                    x={0}
                    y={0}
                  />
                </div>
              </div>

              {/* ── Windows (rendered from Zustand store) ───────────────── */}
              {windowList.map((win) => (
                <Window key={win.id} id={win.id}>
                  <AppContent
                    component={win.component}
                    meta={win.meta}
                    backgrounds={backgrounds}
                    currentBackground={currentBackground}
                    onSelectBackground={handleSetBackground}
                  />
                </Window>
              ))}

              {/* ── Games Explorer ───────────────────────────────────────── */}
              <GamesExplorer
                isOpen={gamesExplorerOpen}
                onClose={() => setGamesExplorerOpen(false)}
                onGameLaunch={handleGameLaunch}
              />

              {/* ── Top Bar & Arch Menu ──────────────────────────────────── */}
              <TopBar
                onArchClick={() => {
                  setArchMenuOpen((v) => !v);
                  animationScope.current?.methods?.archButtonAnimation?.();
                }}
                onMusicOpen={openMusicPlayer}
                onBackgroundChange={cycleBackground}
                onBackgroundSelectorOpen={openBackgroundSelector}
              />

              <ArchMenu
                isOpen={archMenuOpen}
                onClose={() => setArchMenuOpen(false)}
                onTerminalOpen={createTerminal}
                onMusicOpen={openMusicPlayer}
                onGameMenuOpen={() => {
                  setGamesExplorerOpen(true);
                  setArchMenuOpen(false);
                }}
                onAboutOpen={openAboutWindow}
                onResumeOpen={openResumeWindow}
                onFilesOpen={openFileManager}
              />

              <AmbianceOverlay />
            </div>
          </WindowManager>
        </WobbleProvider>
      </ThemeProvider>
      </AchievementProvider>
    </AudioVisualizerProvider>
  );
};

export default Client;
