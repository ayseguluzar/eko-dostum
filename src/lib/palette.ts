import type { PetColor, PetSpecies } from "../types";

export const PET_COLORS: Record<
  PetColor,
  { label: string; fur: string; furDark: string; belly: string; accent: string; swatch: string }
> = {
  amber: {
    label: "Bal",
    fur: "#e39a5c",
    furDark: "#c47a45",
    belly: "#f6d2a8",
    accent: "#6fbf63",
    swatch: "#e39a5c",
  },
  cocoa: {
    label: "Kakao",
    fur: "#8d6e63",
    furDark: "#6d4c41",
    belly: "#d7ccc8",
    accent: "#81c784",
    swatch: "#8d6e63",
  },
  cream: {
    label: "Krem",
    fur: "#f0e0c0",
    furDark: "#d4b896",
    belly: "#fff8e7",
    accent: "#66bb6a",
    swatch: "#f0e0c0",
  },
  rose: {
    label: "Gül",
    fur: "#f4a7b9",
    furDark: "#e5738a",
    belly: "#ffe4ec",
    accent: "#7cb342",
    swatch: "#f4a7b9",
  },
  mint: {
    label: "Nane",
    fur: "#80cbc4",
    furDark: "#4db6ac",
    belly: "#e0f2f1",
    accent: "#ffb74d",
    swatch: "#80cbc4",
  },
  sky: {
    label: "Gökyüzü",
    fur: "#81d4fa",
    furDark: "#4fc3f7",
    belly: "#e1f5fe",
    accent: "#ff8a65",
    swatch: "#81d4fa",
  },
};

export const PET_SPECIES: Record<PetSpecies, { label: string; emojiHint: string }> = {
  squirrel: { label: "Sincap", emojiHint: "🐿️" },
  bunny: { label: "Tavşan", emojiHint: "🐰" },
  bird: { label: "Kuş", emojiHint: "🐦" },
  fox: { label: "Tilki", emojiHint: "🦊" },
};

export const COLOR_ORDER: PetColor[] = ["amber", "cocoa", "cream", "rose", "mint", "sky"];
export const SPECIES_ORDER: PetSpecies[] = ["squirrel", "bunny", "bird", "fox"];
