"use client";

import type React from "react";
import { useState } from "react";

export interface GameItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  category: string;
  badge?: string;
}

interface GamesExplorerProps {
  onGameLaunch: (game: GameItem) => void;
  className?: string;
}

export const GAMES_LIST: GameItem[] = [
  {
    id: "tetris",
    name: "Tetris",
    icon: "🧱",
    description: "Classic block stacking game. Clear lines, score high!",
    category: "Retro Arcade",
    badge: "Playable",
  },
  {
    id: "snake",
    name: "Snake",
    icon: "🐍",
    description: "Retro Nokia style snake with glowing cyberpunk grid.",
    category: "Retro Arcade",
    badge: "Playable",
  },
  {
    id: "flappy-bird",
    name: "Flappy Bird",
    icon: "🐦",
    description: "Cyberpunk pixel bird. Tap to flap through the neon pipes!",
    category: "Action",
    badge: "Playable",
  },
  {
    id: "2048",
    name: "2048",
    icon: "🔢",
    description: "Slide and merge matching number tiles to reach 2048!",
    category: "Puzzle",
    badge: "Playable",
  },
  {
    id: "mario",
    name: "Super Mario",
    icon: "🍄",
    description: "The classic platformer hero. Coming in next DLC!",
    category: "Platformer",
    badge: "Soon",
  },
  {
    id: "chess",
    name: "Chess",
    icon: "♟️",
    description:
      "The grand game of kings and grandmasters. AI engine coming soon!",
    category: "Strategy",
    badge: "Soon",
  },
];

export const GamesExplorer: React.FC<GamesExplorerProps> = ({
  onGameLaunch,
  className = "",
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedGame, setSelectedGame] = useState<GameItem>(GAMES_LIST[0]);
  const [searchQuery, setSearchQuery] = useState("");

  const categories = ["All", "Retro Arcade", "Puzzle", "Action", "Strategy"];

  const filteredGames = GAMES_LIST.filter((game) => {
    const matchesCategory =
      selectedCategory === "All" || game.category === selectedCategory;
    const matchesSearch =
      game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      className={`flex h-full bg-[#11111b] text-white font-mono select-none overflow-hidden ${className}`}
    >
      {/* Left sidebar */}
      <div className="w-48 border-r border-white/10 p-3 flex flex-col justify-between bg-[#181825]/50">
        <div>
          <div className="flex items-center gap-2 mb-4 px-2">
            <span className="text-xl">🕹️</span>
            <span className="font-bold text-sm tracking-wide text-cyan-400">
              ARCADE HUB
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] text-gray-400 uppercase tracking-wider px-2 mb-1">
              Categories
            </div>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Selected preview footer in sidebar */}
        <div className="bg-[#1e1e2e] p-2.5 rounded-lg border border-white/5 text-[11px]">
          <div className="text-gray-400 text-[10px] uppercase mb-1">
            Active Game
          </div>
          <div className="font-bold text-white flex items-center gap-1.5">
            <span>{selectedGame.icon}</span>
            <span className="truncate">{selectedGame.name}</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col p-4 overflow-hidden">
        {/* Top search & title bar */}
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>Game Library</span>
              <span className="text-xs bg-white/10 text-gray-300 px-2 py-0.5 rounded-full font-normal">
                {filteredGames.length} games
              </span>
            </h2>
          </div>

          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search arcade..."
              className="bg-[#181825] text-white placeholder-gray-500 border border-white/10 rounded-lg px-3 py-1 text-xs focus:outline-none focus:border-cyan-400 w-44 transition-all"
            />
          </div>
        </div>

        {/* Games grid */}
        <div className="flex-1 grid grid-cols-2 gap-3 overflow-y-auto pr-1">
          {filteredGames.map((game) => {
            const isSelected = selectedGame.id === game.id;
            const isPlayable = game.badge === "Playable";

            return (
              <div
                key={game.id}
                onClick={() => setSelectedGame(game)}
                onDoubleClick={() => isPlayable && onGameLaunch(game)}
                className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? "bg-gradient-to-br from-cyan-950/40 to-purple-950/30 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                    : "bg-[#181825]/60 border-white/5 hover:border-white/20 hover:bg-[#181825]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-3xl filter drop-shadow">
                      {game.icon}
                    </span>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                        isPlayable
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {game.badge}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-white mb-1">
                    {game.name}
                  </h3>
                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                    {game.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-white/5 flex justify-between items-center text-[10px] text-gray-400">
                  <span>{game.category}</span>
                  {isPlayable ? (
                    <span className="text-cyan-400 group-hover:underline">
                      Double click to play →
                    </span>
                  ) : (
                    <span className="text-gray-500">In development</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action bar */}
        <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center">
          <div className="text-xs text-gray-400">
            Selected:{" "}
            <span className="text-white font-bold">{selectedGame.name}</span>
          </div>

          <button
            type="button"
            disabled={selectedGame.badge !== "Playable"}
            onClick={() => onGameLaunch(selectedGame)}
            className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              selectedGame.badge === "Playable"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-lg shadow-cyan-500/20 cursor-pointer active:scale-95"
                : "bg-gray-800 text-gray-500 cursor-not-allowed border border-white/5"
            }`}
          >
            <span>Play Now</span>
            <span>▶</span>
          </button>
        </div>
      </div>
    </div>
  );
};
