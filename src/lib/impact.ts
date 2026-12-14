import type { GameState } from "../types";
import { bubbleHealth, gardenDone, lushCount, warmthDone, wasteDone } from "./logic";
import { CITIES } from "./weather";

export type ImpactMetrics = {
  co2Grams: number;
  waterLiters: number;
  energyKwh: number;
  individualBalloon: number;
  classBalloon: number;
  cityBalloon: number;
  microActions: number;
  ecoScore: number;
};

/** Tamamlanan görevlerden jüri etki metrikleri (şeffaf, basit katsayılar) */
export function computeImpactMetrics(state: GameState): ImpactMetrics {
  const windows = state.windowsClosed.filter(Boolean).length;
  const lights = state.lightsOff.filter(Boolean).length;
  const lush = lushCount(state.plots);
  const wateredExtra = gardenDone(state) ? 3 : 0;
  const rainHarvest = Math.min(3, state.rainDrops);
  const medal = state.waterSavingMedal ? 1 : 0;
  const portion = state.portion === "right" ? 1 : 0;
  const sorted = Object.values(state.sorted).filter(Boolean).length;
  const homeBonus = state.homeBonusPoints;
  const solar = Math.min(3, state.solarCharge);

  // kWh: pencere ~0.15, lamba ~0.08, güneş farkındalığı ~0.12, uyku/ev kapanışı ~0.2
  const energyKwh =
    windows * 0.15 +
    lights * 0.08 +
    solar * 0.12 +
    (warmthDone(state) ? 0.25 : 0) +
    homeBonus * 0.01;

  // Litre: yağmur hasadı + sulama tasarrufu (yağmurda musluk kullanılmadı)
  const waterLiters =
    rainHarvest * 1.2 +
    medal * 4.5 +
    wateredExtra * 0.4 +
    (medal ? lush * 0.15 : 0);

  // CO₂ gram: enerji × 400 g/kWh + atık azaltımı + yeşil alan
  const co2Grams = Math.round(
    energyKwh * 400 +
      portion * 35 +
      sorted * 28 +
      lush * 6 +
      homeBonus * 2.5,
  );

  const individualBalloon = Math.min(100, bubbleHealth(state) + Math.round(homeBonus * 0.35));
  // Sınıf simülasyonu: 24 çocuk × bireysel etkinin ~%55'i
  const classBalloon = Math.min(100, Math.round(individualBalloon * 0.55 + (wasteDone(state) ? 12 : 0) + 18));
  // Şehir ölçeği: sınıf + şehir bazlı uyum
  const cityBoost = state.cityId === "erzurum" ? 8 : state.cityId === "antalya" ? 6 : state.cityId === "istanbul" ? 10 : 7;
  const cityBalloon = Math.min(100, Math.round(classBalloon * 0.42 + cityBoost + (medal ? 10 : 0) + windows * 3));

  return {
    co2Grams,
    waterLiters: Math.round(waterLiters * 10) / 10,
    energyKwh: Math.round(energyKwh * 100) / 100,
    individualBalloon,
    classBalloon,
    cityBalloon,
    microActions: state.microActions,
    ecoScore: Math.min(100, Math.round(individualBalloon * 0.7 + state.microActions * 4 + state.growthXp * 0.15)),
  };
}

export function cityImpactLabel(cityId: GameState["cityId"]) {
  return `${CITIES[cityId].name} Balonu`;
}

export const HOME_BRIDGE_COPY: Record<
  NonNullable<GameState["homeBridge"]>["kind"],
  { title: string; prompt: string }
> = {
  energy: {
    title: "Evde Uygula · Enerji",
    prompt: "Harika! Şimdi evdeki boş yanan bir ışığı kapatıp ebeveynine haber ver!",
  },
  water: {
    title: "Evde Uygula · Su",
    prompt: "Süper! Diş fırçalarken musluğu kapatmayı dene ve ebeveynine söyle!",
  },
  waste: {
    title: "Evde Uygula · Sıfır Atık",
    prompt: "Aferin! Evde bir kâğıdı veya şişeyi geri dönüşüm kutusuna koyup haber ver!",
  },
  sleep: {
    title: "Evde Uygula · Isı",
    prompt: "Güzel! Odadaki açık pencereyi kontrol et, gerekirse kapatıp ebeveynine söyle!",
  },
  solar: {
    title: "Evde Uygula · Güneş",
    prompt: "Harika! Gündüz perdeleri açıp doğal ışık kullan, lambayı kapatmayı ebeveynine söyle!",
  },
};
