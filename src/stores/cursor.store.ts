import { create } from "zustand";

export type CursorVariant =
  | "default"
  | "hover"
  | "view-project"
  | "drag"
  | "explore"
  | "open-link"
  | "play-video"
  | "contact"
  | "book-meeting";

interface CursorState {
  variant: CursorVariant;
  label: string;
  setCursor: (variant: CursorVariant, label?: string) => void;
  resetCursor: () => void;
}

const DEFAULT_LABELS: Record<CursorVariant, string> = {
  default: "",
  hover: "",
  "view-project": "VIEW",
  drag: "DRAG",
  explore: "EXPLORE",
  "open-link": "OPEN",
  "play-video": "PLAY",
  contact: "CONTACT",
  "book-meeting": "BOOK",
};

export const useCursorStore = create<CursorState>((set) => ({
  variant: "default",
  label: "",
  setCursor: (variant, label) => set({ variant, label: label ?? DEFAULT_LABELS[variant] }),
  resetCursor: () => set({ variant: "default", label: "" }),
}));
