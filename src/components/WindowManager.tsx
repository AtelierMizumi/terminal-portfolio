"use client";

import { animate } from "animejs";
import type React from "react";
import { useCallback, useEffect, useRef } from "react";
import { useWindowStore } from "@/store/windowStore";
import { useWobbleEffect } from "./window-wobble-provider";

// ─── Constants ────────────────────────────────────────────────────────────────

const MIN_WIDTH = 300;
const MIN_HEIGHT = 200;
const TOPBAR_HEIGHT = 48;

// ─── Window Component ─────────────────────────────────────────────────────────

interface WindowProps {
  id: string;
  children: React.ReactNode;
}

export const Window: React.FC<WindowProps> = ({ id, children }) => {
  const win = useWindowStore((s) => s.windows[id]);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximizeWindow = useWindowStore((s) => s.toggleMaximizeWindow);
  const commitPosition = useWindowStore((s) => s.commitPosition);
  const commitSize = useWindowStore((s) => s.commitSize);

  const { wobbleEnabled } = useWobbleEffect();

  const windowRef = useRef<HTMLDivElement>(null);

  // Live drag/resize state — stored in refs to avoid React re-renders during pointer move
  const isDragging = useRef(false);
  const isResizing = useRef(false);
  const dragOrigin = useRef({ px: 0, py: 0, wx: 0, wy: 0 });
  const resizeOrigin = useRef({ px: 0, py: 0, w: 0, h: 0 });
  const rafId = useRef<number | null>(null);
  const livePos = useRef({ x: win?.x ?? 0, y: win?.y ?? 0 });
  const liveSize = useRef({ w: win?.width ?? 600, h: win?.height ?? 400 });
  const wobbleAnimFrame = useRef<number | null>(null);

  // Keep live refs synced with store (e.g. after maximize/restore)
  useEffect(() => {
    if (!win) return;
    livePos.current = { x: win.x, y: win.y };
    liveSize.current = { w: win.width, h: win.height };
    applyTransform();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win?.x, win?.y, win?.width, win?.height, win?.state]);

  // Mount open-animation
  useEffect(() => {
    if (!windowRef.current) return;
    animate(windowRef.current, {
      opacity: [0, 1],
      scale: [0.92, 1],
      duration: 250,
      easing: "easeOutQuad",
    });
  // Only run once on mount
  // biome-ignore lint/correctness/useExhaustiveDependencies: animation runs only on mount
  }, []);

  // ── Apply Transform to DOM directly (no React state) ──────────────────────
  const applyTransform = useCallback(() => {
    const el = windowRef.current;
    if (!el) return;
    const { x, y } = livePos.current;
    const { w, h } = liveSize.current;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
  }, []);

  // ── Drag ──────────────────────────────────────────────────────────────────
  const onHeaderPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!win || win.state === "maximized") return;
      e.currentTarget.setPointerCapture(e.pointerId);
      isDragging.current = true;
      dragOrigin.current = {
        px: e.clientX,
        py: e.clientY,
        wx: livePos.current.x,
        wy: livePos.current.y,
      };
      focusWindow(id);
    },
    [id, win, focusWindow],
  );

  const onHeaderPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging.current) return;
      const dx = e.clientX - dragOrigin.current.px;
      const dy = e.clientY - dragOrigin.current.py;
      livePos.current.x = dragOrigin.current.wx + dx;
      livePos.current.y = Math.max(
        TOPBAR_HEIGHT,
        dragOrigin.current.wy + dy,
      );

      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(applyTransform);
    },
    [applyTransform],
  );

  const onHeaderPointerUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    
    // Snap zones
    const x = livePos.current.x;
    const y = livePos.current.y;
    const WIN_W = win?.width || 0;
    
    if (y <= TOPBAR_HEIGHT + 8 && win?.isMaximizable) {
      // Snap Top (Maximize)
      if (win.state !== "maximized") {
        toggleMaximizeWindow(id, window.innerWidth, window.innerHeight);
      }
    } else if (x <= 8 && win?.isResizable) {
      // Snap Left Half
      commitPosition(id, 0, TOPBAR_HEIGHT);
      commitSize(id, window.innerWidth / 2, window.innerHeight - TOPBAR_HEIGHT - 48); // 48 is taskbar
    } else if (x + WIN_W >= window.innerWidth - 8 && win?.isResizable) {
      // Snap Right Half
      commitPosition(id, window.innerWidth / 2, TOPBAR_HEIGHT);
      commitSize(id, window.innerWidth / 2, window.innerHeight - TOPBAR_HEIGHT - 48);
    } else {
      commitPosition(id, x, y);
    }
  }, [id, win, commitPosition, commitSize, toggleMaximizeWindow]);

  // ── Resize ────────────────────────────────────────────────────────────────
  const onResizePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!win?.isResizable || win.state === "maximized") return;
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      isResizing.current = true;
      resizeOrigin.current = {
        px: e.clientX,
        py: e.clientY,
        w: liveSize.current.w,
        h: liveSize.current.h,
      };
      focusWindow(id);
    },
    [id, win, focusWindow],
  );

  const onResizePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isResizing.current) return;
      const dx = e.clientX - resizeOrigin.current.px;
      const dy = e.clientY - resizeOrigin.current.py;
      liveSize.current.w = Math.max(MIN_WIDTH, resizeOrigin.current.w + dx);
      liveSize.current.h = Math.max(MIN_HEIGHT, resizeOrigin.current.h + dy);

      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(applyTransform);
    },
    [applyTransform],
  );

  const onResizePointerUp = useCallback(() => {
    if (!isResizing.current) return;
    isResizing.current = false;
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    commitSize(id, liveSize.current.w, liveSize.current.h);
    // Notify xterm terminal (if present) to refit
    windowRef.current?.dispatchEvent(
      new CustomEvent("terminal-resize-end", { bubbles: true, detail: { id } }),
    );
  }, [id, commitSize]);

  // ── Wobble effect ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!wobbleEnabled) {
      if (windowRef.current) {
        windowRef.current.style.setProperty("--wobble-x", "0deg");
        windowRef.current.style.setProperty("--wobble-y", "0deg");
      }
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const el = windowRef.current;
      if (!el || isDragging.current || isResizing.current) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.sqrt((e.clientX - cx) ** 2 + (e.clientY - cy) ** 2);
      const diagSize = Math.sqrt(rect.width ** 2 + rect.height ** 2);
      const factor = Math.max(0, 1 - dist / (diagSize * 1.5));
      const rx = -((e.clientY - cy) / (window.innerHeight / 2)) * 2 * factor;
      const ry = ((e.clientX - cx) / (window.innerWidth / 2)) * 2 * factor;

      if (wobbleAnimFrame.current !== null)
        cancelAnimationFrame(wobbleAnimFrame.current);
      wobbleAnimFrame.current = requestAnimationFrame(() => {
        el.style.setProperty("--wobble-x", `${rx}deg`);
        el.style.setProperty("--wobble-y", `${ry}deg`);
      });
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      if (wobbleAnimFrame.current !== null)
        cancelAnimationFrame(wobbleAnimFrame.current);
    };
  }, [wobbleEnabled]);

  // ── Close animation ────────────────────────────────────────────────────────
  const handleClose = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const el = windowRef.current;
      if (el) {
        animate(el, {
          opacity: [1, 0],
          scale: [1, 0.9],
          duration: 180,
          easing: "easeInQuad",
          complete: () => closeWindow(id),
        });
      } else {
        closeWindow(id);
      }
    },
    [id, closeWindow],
  );

  // ── Minimize animation ─────────────────────────────────────────────────────
  const handleMinimize = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const el = windowRef.current;
      if (el) {
        animate(el, {
          translateY: [0, 20],
          opacity: [1, 0],
          duration: 220,
          easing: "easeInQuad",
          complete: () => minimizeWindow(id),
        });
      } else {
        minimizeWindow(id);
      }
    },
    [id, minimizeWindow],
  );

  // ── Maximize toggle ────────────────────────────────────────────────────────
  const handleMaximize = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleMaximizeWindow(id, window.innerWidth, window.innerHeight);
    },
    [id, toggleMaximizeWindow],
  );

  if (!win || win.state === "minimized") return null;

  const isActive = activeWindowId === id;

  return (
    // Positioned at 0,0; actual position applied via transform in useEffect
    <div
      id={id}
      ref={windowRef}
      className="window absolute top-0 left-0 shadow-2xl overflow-hidden select-none"
      style={{
        width: win.width,
        height: win.height,
        transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
        zIndex: win.zIndex,
        // Wobble via CSS variables (avoids React state update)
        ...(wobbleEnabled
          ? {
              perspective: "1000px",
              transformStyle: "preserve-3d" as const,
              // The wobble is applied via inline style updated by rAF
            }
          : {}),
        borderRadius: "0.75rem",
        backgroundColor: "rgba(30, 30, 46, 0.65)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: `1px solid ${isActive ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.07)"}`,
        boxShadow: isActive
          ? "0 32px 64px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)"
          : "0 16px 40px -12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
        transition: "border-color 0.15s, box-shadow 0.15s",
      }}
      onPointerDown={() => focusWindow(id)}
      // Relay resize pointer events through window container
      onPointerMove={onResizePointerMove}
      onPointerUp={onResizePointerUp}
    >
      {/* ── Title Bar ─────────────────────────────────────────────────── */}
      <div
        className="window-header h-8 flex items-center justify-between px-3 border-b border-white/5 cursor-move"
        style={{
          backgroundColor: "rgba(17, 17, 27, 0.7)",
          borderTopLeftRadius: "0.75rem",
          borderTopRightRadius: "0.75rem",
        }}
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={onHeaderPointerUp}
        onDoubleClick={win.isMaximizable ? handleMaximize : undefined}
      >
        {/* Traffic lights */}
        <div className="flex gap-1.5 items-center">
          {win.isMinimizable !== false && (
            <button
              type="button"
              className="w-3 h-3 rounded-full bg-[#ff5f57] hover:brightness-90 active:scale-90 transition-all flex items-center justify-center group"
              onClick={handleClose}
              title="Close"
            >
              <span className="opacity-0 group-hover:opacity-100 text-black text-[8px] leading-none">
                ×
              </span>
            </button>
          )}
          {win.isMinimizable && (
            <button
              type="button"
              className="w-3 h-3 rounded-full bg-[#febc2e] hover:brightness-90 active:scale-90 transition-all flex items-center justify-center group"
              onClick={handleMinimize}
              title="Minimize"
            >
              <span className="opacity-0 group-hover:opacity-100 text-black text-[8px] leading-none">
                −
              </span>
            </button>
          )}
          {win.isMaximizable && win.isResizable !== false && (
            <button
              type="button"
              className="w-3 h-3 rounded-full bg-[#28c840] hover:brightness-90 active:scale-90 transition-all flex items-center justify-center group"
              onClick={handleMaximize}
              title={win.state === "maximized" ? "Restore" : "Maximize"}
            >
              <span className="opacity-0 group-hover:opacity-100 text-black text-[8px] leading-none">
                □
              </span>
            </button>
          )}
        </div>

        {/* Centered title */}
        <div className="window-title text-white/80 text-sm font-medium absolute left-1/2 -translate-x-1/2 select-none pointer-events-none">
          {win.title}
        </div>

        {/* Spacer */}
        <div className="w-14" />
      </div>

      {/* ── Content ───────────────────────────────────────────────────── */}
      <div
        className="window-content"
        style={{
          height: "calc(100% - 32px)",
          borderBottomLeftRadius: "0.75rem",
          borderBottomRightRadius: "0.75rem",
          overflow: "hidden",
        }}
      >
        {children}
      </div>

      {/* ── Resize Handle ─────────────────────────────────────────────── */}
      {win.isResizable !== false && win.state !== "maximized" && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-10"
          data-resize-handle="true"
          style={{
            backgroundImage:
              "linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.25) 50%)",
          }}
          onPointerDown={onResizePointerDown}
        />
      )}
    </div>
  );
};

// ─── Window Manager Shell ─────────────────────────────────────────────────────

export const WindowManager: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <div className="window-manager">{children}</div>;
};
