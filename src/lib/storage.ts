import type { PetColor, PetSpecies } from "../types";
import { normalizeCityId, type CityId } from "./cities";

const KEY = "eko-dostum-profile-v1";

export type SavedProfile = {
  onboarded: boolean;
  playerName: string;
  petSpecies: PetSpecies;
  petColor: PetColor;
  cityId: CityId;
};

export function loadProfile(): SavedProfile | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SavedProfile;
    if (!data || typeof data.onboarded !== "boolean") return null;
    return { ...data, cityId: normalizeCityId(data.cityId) };
  } catch {
    return null;
  }
}

export function saveProfile(profile: SavedProfile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* sessiz */
  }
}
