import { useWindowStore } from "@/store/windowStore";
import { animate } from "animejs";
import type React from "react";
import { useEffect, useRef, useState } from "react";

interface TaskBarProps {
  onArchClick: () => void;
  extraButtons?: React.ReactNode;
}

export const TaskBar: React.FC<TaskBarProps> = ({
  onArchClick,
  extraButtons,
}) => {
  const [currentTime, setCurrentTime] = useState<string>("");
  const taskbarRef = useRef<HTMLDivElement>(null);

  const windowsObj = useWindowStore((s) => s.windows);
  const windows = Object.values(windowsObj);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

  // Update time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);

    return () => clearInterval(timer);
  }, []);

  // Initial animation
  useEffect(() => {
    if (taskbarRef.current) {
      animate(taskbarRef.current, {
        translateY: [50, 0],
        opacity: [0, 1],
        duration: 800,
        easing: "easeOutQuad",
        delay: 300,
      });
    }
  }, []);

  // Function to play click sound
  const playClickSound = () => {
    const audio = new Audio("/sounds/click.mp3");
    audio.volume = 0.3;
    audio.play().catch((err) => console.error("Error playing sound:", err));
  };

  return (
    <div
      ref={taskbarRef}
      className="taskbar w-full h-12 fixed bottom-0 flex items-center justify-between px-4 z-50"
    >
      <div className="left flex items-center gap-4">
        <button
          className="arch-icon w-8 h-8 rounded-full overflow-hidden hover:scale-110 transition"
          onClick={() => {
            playClickSound();
            onArchClick();
          }}
        >
          <img
            src="/arch.svg"
            alt="Arch"
            className="w-full h-full object-contain filter brightness-110"
          />
        </button>

        <button
          className="taskbar-button"
          onClick={(e) => {
            playClickSound();
            animate(e.currentTarget, {
              scale: [1, 1.2, 1],
              duration: 300,
              easing: "easeInOutQuad",
            });
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white"
          >
            <path
              d="M19.5 9L12 16.5L4.5 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="center flex items-center gap-2 overflow-x-auto flex-1 mx-4 no-scrollbar">
        {extraButtons}
        {windows.map((win) => (
          <button
            key={win.id}
            className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center max-w-[150px] transition-colors truncate
              ${
                win.state !== "minimized"
                  ? "bg-white/20 text-white border-b-2 border-cyan-400"
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            onClick={() => {
              playClickSound();
              if (win.state === "minimized") {
                focusWindow(win.id);
              } else {
                minimizeWindow(win.id);
              }
            }}
          >
            <span className="truncate">{win.title}</span>
          </button>
        ))}
      </div>

      <div
        className="time text-text text-sm"
        onClick={(e) => {
          playClickSound();
          animate(e.currentTarget, {
            scale: [1, 1.1, 1],
            duration: 300,
            easing: "easeInOutQuad",
          });
        }}
      >
        {currentTime}
      </div>
    </div>
  );
};
