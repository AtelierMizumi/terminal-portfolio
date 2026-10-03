import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export type WindowState = "focused" | "minimized" | "maximized";

export type AppComponentType =
  | "terminal"
  | "music"
  | "about"
  | "resume"
  | "files"
  | "backgroundSelector"
  | "game";

export interface AppWindow {
  id: string;
  title: string;
  component: AppComponentType;
  // Current geometry (used as source of truth after each drag/resize commit)
  x: number;
  y: number;
  width: number;
  height: number;
  state: WindowState;
  zIndex: number;
  // Extras passed through to specific apps
  // biome-ignore lint/suspicious/noExplicitAny: Extra window metadata is app-specific
  meta?: Record<string, any>;
  // Snapshot before maximize
  preMaxState?: { x: number; y: number; width: number; height: number };
  isResizable?: boolean;
  isMinimizable?: boolean;
  isMaximizable?: boolean;
}

interface WindowManagerStore {
  windows: Record<string, AppWindow>;
  activeWindowId: string | null;
  highestZIndex: number;

  // ── Actions ──────────────────────────────────────────────────────────────
  openWindow: (
    config: Omit<AppWindow, "state" | "zIndex" | "preMaxState">,
  ) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximizeWindow: (
    id: string,
    screenWidth: number,
    screenHeight: number,
  ) => void;
  restoreWindow: (id: string) => void;
  /** Called by the drag engine AFTER pointerup to commit final position */
  commitPosition: (id: string, x: number, y: number) => void;
  /** Called by the resize engine AFTER pointerup to commit final size */
  commitSize: (id: string, width: number, height: number) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function nextFocusId(
  windows: Record<string, AppWindow>,
  excludeId: string,
): string | null {
  const visible = Object.values(windows).filter(
    (w) => w.id !== excludeId && w.state !== "minimized",
  );
  if (!visible.length) return null;
  return visible.reduce((best, w) => (w.zIndex > best.zIndex ? w : best)).id;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useWindowStore = create<WindowManagerStore>((set, get) => ({
  windows: {},
  activeWindowId: null,
  highestZIndex: 100,

  openWindow: (config) => {
    set((state) => {
      // Prevent duplicate singleton windows (music, about, resume, files, backgroundSelector)
      const singletons: AppComponentType[] = [
        "music",
        "about",
        "resume",
        "files",
        "backgroundSelector",
      ];
      if (singletons.includes(config.component)) {
        const existing = Object.values(state.windows).find(
          (w) => w.component === config.component,
        );
        if (existing) {
          // Bring existing to front instead of opening a duplicate
          const z = state.highestZIndex + 1;
          return {
            windows: {
              ...state.windows,
              [existing.id]: {
                ...existing,
                state: "focused",
                zIndex: z,
              },
            },
            activeWindowId: existing.id,
            highestZIndex: z,
          };
        }
      }

      const z = state.highestZIndex + 1;
      const newWindow: AppWindow = {
        ...config,
        state: "focused",
        zIndex: z,
        isResizable: config.isResizable ?? true,
        isMinimizable: config.isMinimizable ?? true,
        isMaximizable: config.isMaximizable ?? true,
      };
      return {
        windows: { ...state.windows, [config.id]: newWindow },
        activeWindowId: config.id,
        highestZIndex: z,
      };
    });
  },

  closeWindow: (id) => {
    set((state) => {
      const newWindows = { ...state.windows };
      delete newWindows[id];

      const newActiveId =
        state.activeWindowId === id
          ? nextFocusId(newWindows, id)
          : state.activeWindowId;

      return { windows: newWindows, activeWindowId: newActiveId };
    });
  },

  focusWindow: (id) => {
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      const z = state.highestZIndex + 1;
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            // Restore if minimized when focused via taskbar
            state: win.state === "minimized" ? "focused" : win.state,
            zIndex: z,
          },
        },
        activeWindowId: id,
        highestZIndex: z,
      };
    });
  },

  minimizeWindow: (id) => {
    set((state) => {
      const win = state.windows[id];
      if (!win || !win.isMinimizable) return state;

      const newWindows = {
        ...state.windows,
        [id]: { ...win, state: "minimized" as WindowState },
      };
      const newActiveId =
        state.activeWindowId === id
          ? nextFocusId(newWindows, id)
          : state.activeWindowId;

      return { windows: newWindows, activeWindowId: newActiveId };
    });
  },

  toggleMaximizeWindow: (id, screenWidth, screenHeight) => {
    set((state) => {
      const win = state.windows[id];
      if (!win || !win.isMaximizable) return state;
      const z = state.highestZIndex + 1;

      if (win.state === "maximized") {
        // Restore
        const pre = win.preMaxState ?? {
          x: 100,
          y: 60,
          width: 600,
          height: 400,
        };
        return {
          windows: {
            ...state.windows,
            [id]: {
              ...win,
              state: "focused",
              zIndex: z,
              x: pre.x,
              y: pre.y,
              width: pre.width,
              height: pre.height,
            },
          },
          activeWindowId: id,
          highestZIndex: z,
        };
      }

      // Maximize
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...win,
            state: "maximized",
            zIndex: z,
            preMaxState: {
              x: win.x,
              y: win.y,
              width: win.width,
              height: win.height,
            },
            x: 0,
            y: 48, // account for TopBar height
            width: screenWidth,
            height: screenHeight - 48,
          },
        },
        activeWindowId: id,
        highestZIndex: z,
      };
    });
  },

  restoreWindow: (id) => {
    const { windows } = get();
    const win = windows[id];
    if (!win || win.state !== "maximized") return;
    const { screenWidth, screenHeight } = { screenWidth: 0, screenHeight: 0 };
    get().toggleMaximizeWindow(id, screenWidth, screenHeight);
  },

  commitPosition: (id, x, y) => {
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      return {
        windows: { ...state.windows, [id]: { ...win, x, y } },
      };
    });
  },

  commitSize: (id, width, height) => {
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      return {
        windows: {
          ...state.windows,
          [id]: { ...win, width, height },
        },
      };
    });
  },
}));
