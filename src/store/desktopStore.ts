import { create } from "zustand";

interface DesktopState {
  currentBackground: string;
  backgroundIndex: number;
  isVideoBackground: boolean;
  setBackground: (bg: string, index: number, isVideo: boolean) => void;
}

export const useDesktopStore = create<DesktopState>((set) => ({
  currentBackground: "/wallpapers/miside-theme.jpg",
  backgroundIndex: 0,
  isVideoBackground: false,
  setBackground: (bg, index, isVideo) =>
    set({
      currentBackground: bg,
      backgroundIndex: index,
      isVideoBackground: isVideo,
    }),
}));
