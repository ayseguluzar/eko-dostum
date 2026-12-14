import type { CityId as ProvinceId } from "./lib/cities";

export type CityId = ProvinceId;
export type WeatherMode = "live" | "cold" | "rain" | "heat";
export type ClimateYear = 2026 | 2035;
export type SceneId = "onboarding" | "home" | "warmth" | "city" | "waste";
export type PetSpecies = "squirrel" | "bunny" | "bird" | "fox";
export type PetColor = "amber" | "cocoa" | "cream" | "rose" | "mint" | "sky";
export type OnboardStep = "welcome" | "city" | "species" | "color" | "ready";
export type PlotState = "thirsty" | "ok" | "lush";
export type TrashId = "paper" | "plastic" | "apple";
export type GrowthStage = "tohum" | "fidan" | "yavru" | "koruyucu";

export type CareStep =
  | "go_home_warmth"
  | "close_windows"
  | "turn_lights"
  | "tuck_sleep"
  | "pick_can"
  | "water_plants"
  | "collect_solar"
  | "pick_portion"
  | "sort_trash"
  | "rest";

export type ClimateRiskId = "heat_loss" | "water_harvest" | "urban_heat" | "wind_stress" | "stable";

export type ClimateRisk = {
  id: ClimateRiskId;
  title: string;
  detail: string;
  severity: "low" | "medium" | "high";
};

export type HomeBridgeKind = "energy" | "water" | "waste" | "sleep" | "solar";

export type HomeBridge = {
  id: number;
  kind: HomeBridgeKind;
  title: string;
  prompt: string;
  claimed: boolean;
};

export type WeatherSnapshot = {
  temperature: number;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
  /** Open-Meteo relative humidity % */
  humidity?: number;
  /** 1 = gündüz, 0 = gece */
  isDay?: boolean;
};

/** Gökyüzü görünümü — WMO kodundan türetilir */
export type SkyMood = "clear" | "partly" | "cloudy" | "overcast" | "fog" | "rain" | "snow" | "storm";

export type Notice = {
  id: number;
  message: string;
};

export type GardenPlots = [
  PlotState,
  PlotState,
  PlotState,
  PlotState,
  PlotState,
  PlotState,
  PlotState,
  PlotState,
  PlotState,
];

/** Bu seviyedeki 5 günün tamamlanma bayrakları */
export type LoopFlags = {
  warmed: boolean;
  rested: boolean;
  watered: boolean;
  solar: boolean;
  recycled: boolean;
};

export type GameState = {
  onboarded: boolean;
  onboardStep: OnboardStep;
  playerName: string;
  petSpecies: PetSpecies;
  petColor: PetColor;
  cityId: CityId;
  weatherMode: WeatherMode;
  climateYear: ClimateYear;
  liveWeather: WeatherSnapshot | null;
  weatherError: boolean;
  weatherLoading: boolean;
  scene: SceneId;
  windowsClosed: [boolean, boolean];
  lightsOff: [boolean, boolean];
  rainDrops: number;
  waterStores: number;
  plots: GardenPlots;
  canSelected: boolean;
  waterSavingMedal: boolean;
  rainAutoApplied: boolean;
  portion: "none" | "right" | "big";
  sorted: Record<TrashId, boolean>;
  growthXp: number;
  energy: number;
  sleeping: boolean;
  careStep: CareStep;
  solarCharge: number;
  microActions: number;
  homeBridge: HomeBridge | null;
  homeBonusPoints: number;
  impactPanelOpen: boolean;
  juryGreeted: boolean;
  problemPenalty: number;
  activeProblem: "heat_loss" | "drought" | "waste" | null;
  /** Seviye 1, 2, 3… — 5 gün bitince artar */
  loopLevel: number;
  loopFlags: LoopFlags;
  /** Çocuğun seçtiği gün (1–5) */
  focusDay: 1 | 2 | 3 | 4 | 5;
  reward: Notice | null;
  nudge: Notice | null;
  demoOpen: boolean;
  seq: number;
};
