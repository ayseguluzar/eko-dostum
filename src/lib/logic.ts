import type { CareStep, GameState, GardenPlots, GrowthStage, WeatherSnapshot } from "../types";
import { climateFlags } from "./weather";

export const PRAISE = "Harikasın! Doğayı korudun, Eko-Dostum güçlendi!";
export const MEDAL_PRAISE = "Yağmur bahçeyi suladı! Su döngüsü çalıştı, Su Tasarrufu madalyası senin!";
export const SLEEP_PRAISE = "İyi uyudum. Ev kapalıydı, enerji boşa gitmedi. Biraz daha büyüdüm!";

function baseWeather(state: GameState): WeatherSnapshot {
  if (state.weatherMode === "cold") {
    return { temperature: -10, precipitation: 0.1, weatherCode: 71, windSpeed: 4, humidity: 78, isDay: true };
  }
  if (state.weatherMode === "rain") {
    return { temperature: 12, precipitation: 6.4, weatherCode: 63, windSpeed: 5, humidity: 88, isDay: true };
  }
  if (state.weatherMode === "heat") {
    return { temperature: 38, precipitation: 0, weatherCode: 0, windSpeed: 3, humidity: 28, isDay: true };
  }
  return (
    state.liveWeather ?? {
      temperature: 16,
      precipitation: 0,
      weatherCode: 2,
      windSpeed: 3,
      humidity: 55,
      isDay: true,
    }
  );
}

/** 2035 senaryosu: +2°C anomali — risk ve balon hesabına yansır */
export function effectiveWeather(state: GameState): WeatherSnapshot {
  const base = baseWeather(state);
  if (state.climateYear !== 2035) return base;
  return {
    ...base,
    temperature: base.temperature + 2,
  };
}

export function lushCount(plots: GardenPlots) {
  return plots.filter((plot) => plot === "lush").length;
}

export function thirstyCount(plots: GardenPlots) {
  return plots.filter((plot) => plot === "thirsty").length;
}

export function growthStage(xp: number): GrowthStage {
  if (xp >= 90) return "koruyucu";
  if (xp >= 55) return "yavru";
  if (xp >= 25) return "fidan";
  return "tohum";
}

export function stageLabel(stage: GrowthStage) {
  if (stage === "tohum") return "Minik tohum";
  if (stage === "fidan") return "Fidan dost";
  if (stage === "yavru") return "Doğa yavrusu";
  return "İklim koruyucu";
}

export function stageScale(stage: GrowthStage) {
  if (stage === "tohum") return 0.86;
  if (stage === "fidan") return 0.94;
  if (stage === "yavru") return 1;
  return 1.06;
}

export function bubbleHealth(state: GameState): number {
  const flags = climateFlags(effectiveWeather(state));
  const future = state.climateYear === 2035;
  const stress = future ? 1.45 : 1;
  let score = 22;
  score += state.windowsClosed.filter(Boolean).length * 10;
  score += state.lightsOff.filter(Boolean).length * 10;
  score += lushCount(state.plots) * 4;
  score += state.plots.filter((plot) => plot !== "thirsty").length * 3;
  if (state.waterSavingMedal) score += 12;
  score += Math.min(3, state.rainDrops) * 3;
  if (state.portion === "right") score += 10;
  score += Object.values(state.sorted).filter(Boolean).length * 6;
  score += Math.round(state.energy * 0.12);
  score += Math.min(16, Math.round(state.growthXp * 0.12));
  score += Math.min(20, Math.round(state.homeBonusPoints * 0.4));
  score += Math.min(3, state.solarCharge) * 4;
  score += Math.min(12, state.microActions * 3);
  score -= state.problemPenalty;

  if (flags.cold) {
    score -= state.windowsClosed.filter((closed) => !closed).length * 9 * stress;
    score -= state.lightsOff.filter((off) => !off).length * 7 * stress;
  }
  if (flags.drought) score -= thirstyCount(state.plots) * 5 * stress;
  if (flags.hot) score -= 4 * stress;
  if (state.portion === "big") score -= 6 * stress;
  if (state.sleeping) score += 6;
  if (future && !warmthDone(state) && !gardenDone(state)) score -= 8;

  return Math.max(8, Math.min(100, Math.round(score)));
}

export function warmthDone(state: GameState) {
  return state.windowsClosed.every(Boolean) && state.lightsOff.every(Boolean);
}

export function gardenDone(state: GameState) {
  return state.plots.every((plot) => plot !== "thirsty");
}

export function treesDone(state: GameState) {
  return gardenDone(state);
}

export function wasteDone(state: GameState) {
  return state.portion === "right" && Object.values(state.sorted).every(Boolean);
}

export function windowsDone(state: GameState) {
  return state.windowsClosed.every(Boolean);
}

export function lightsDone(state: GameState) {
  return state.lightsOff.every(Boolean);
}

export function resolveCareStep(state: GameState): CareStep {
  const flags = climateFlags(effectiveWeather(state));
  const focus = state.focusDay ?? 1;

  if (state.sleeping) return "rest";

  // Seçili güne göre yönlendir (çocuk gün şeridinden seçer)
  if (focus === 1 && !state.loopFlags.warmed) {
    if (state.scene !== "warmth") return "go_home_warmth";
    if (!windowsDone(state)) return "close_windows";
    return "turn_lights";
  }
  if (focus === 2 && !state.loopFlags.rested) return "tuck_sleep";
  if (focus === 3 && !state.loopFlags.watered) {
    if (flags.rainy) return "rest";
    if (!state.canSelected) return "pick_can";
    return "water_plants";
  }
  if (focus === 4 && !state.loopFlags.solar) {
    if (flags.rainy) return "rest";
    return "collect_solar";
  }
  if (focus === 5 && !state.loopFlags.recycled) {
    if (state.portion !== "right") return "pick_portion";
    return "sort_trash";
  }

  // Seçili gün bittiyse sıradaki açık göreve bak
  if (!state.loopFlags.warmed && flags.cold) {
    if (state.scene !== "warmth") return "go_home_warmth";
    if (!windowsDone(state)) return "close_windows";
    return "turn_lights";
  }
  if (!state.loopFlags.rested) return "tuck_sleep";
  if (!state.loopFlags.watered && !flags.rainy && !gardenDone(state)) {
    if (!state.canSelected) return "pick_can";
    return "water_plants";
  }
  if (!state.loopFlags.solar && !flags.rainy && state.solarCharge < 3) return "collect_solar";
  if (!state.loopFlags.recycled) {
    if (state.portion !== "right") return "pick_portion";
    return "sort_trash";
  }

  if (state.energy < 55) return "tuck_sleep";
  return "rest";
}

export function attention(state: GameState) {
  const step = state.careStep;
  return {
    garden: step === "pick_can" || step === "water_plants",
    warmth: step === "go_home_warmth" || step === "close_windows" || step === "turn_lights" || step === "tuck_sleep",
    city: step === "pick_can" || step === "water_plants",
    waste: step === "pick_portion" || step === "sort_trash",
    solar: step === "collect_solar",
  };
}

export function sceneHint(state: GameState): string {
  const flags = climateFlags(effectiveWeather(state));
  const stage = growthStage(state.growthXp);
  const name = stageLabel(stage);

  if (state.sleeping) {
    return "Şşş… Uyuyorum. Ev kapalı olduğu için sıcaklığımız kaçmadı. Enerjim doluyor.";
  }

  switch (state.careStep) {
    case "go_home_warmth":
      return "Üşüyorum! Önce ev ikonuna dokun. Pencereleri kapatıp ısıyı içeride tutacağız.";
    case "close_windows":
      return "Komut bir: Açık pencerelere dokun. Isı dışarı kaçmasın, enerji boşa gitmesin.";
    case "turn_lights":
      return "Aferin, pencereler kapalı! Komut iki: Yanan lambalara dokun. Gereksiz ışık da enerji harcar.";
    case "tuck_sleep":
      return "Ev kapalı ve sıcacık. Şimdi bana dokun, uyuyayım. Uykuda enerji tasarrufu öğrenirim.";
    case "pick_can":
      return "Görev 3: Fidanlar susamış! Önce sulama kabına dokun, sonra damlacıklı fidanları sula.";
    case "water_plants":
      return "Sulama kabın hazır. Damlacıklı fidanlara dokun — her dokunuşta uzarlar.";
    case "collect_solar":
      return "Görev 4: Güneş paneline 3 kez dokun. Yağmurda panel çalışmaz.";
    case "pick_portion":
      return "Görev 5: Küçük, yeterli tabağı seç — israf olmasın.";
    case "sort_trash":
      return "Görev 5: Kâğıt maviye, plastik sarıya, elma yeşile. Sıfır atık!";
    case "rest":
    default:
      break;
  }

  const day1Ok = !flags.cold || state.loopFlags.warmed;
  const allDays =
    day1Ok &&
    state.loopFlags.rested &&
    state.loopFlags.watered &&
    state.loopFlags.solar &&
    state.loopFlags.recycled;

  if (allDays) {
    return `Seviye ${state.loopLevel} tamam! Ana ekranda “Sonraki seviyeye geç”e bas — yeni 5 gün ve daha büyük dost seni bekliyor.`;
  }

  let next = "Gün 1: evi koru";
  if (!day1Ok) next = "Gün 1: ev ikonuna bas, pencereleri ve lambaları kapat";
  else if (!state.loopFlags.rested) next = "Gün 2: bana dokun, uyuyayım";
  else if (!state.loopFlags.watered) next = "Gün 3: sulama kabı + fidanları sula";
  else if (!state.loopFlags.solar) next = "Gün 4: güneş paneline 3 kez dokun";
  else if (!state.loopFlags.recycled) next = "Gün 5: geri dönüşüm ikonu → tabak ve çöpler";

  if (state.climateYear === 2035) {
    return `2035 ikliminde hava daha zor. Ben ${name}. Sırada: ${next}`;
  }
  if (flags.rainy && state.waterSavingMedal) {
    return "Yağmur suyu toprağa indi. Bu su döngüsü! Madalyan parlıyor.";
  }
  if (flags.rainy) {
    return "Yağmur yağıyor. Bitkiler yağmurla sulanıyor, musluk suyunu boşa harcamıyoruz.";
  }
  return `Ben ${name}. Sırada: ${next}`;
}

export function gainForAction(kind: "window" | "light" | "garden" | "waste" | "sleep" | "medal") {
  if (kind === "sleep") return { xp: 12, energy: 40 };
  if (kind === "medal") return { xp: 10, energy: 8 };
  if (kind === "garden") return { xp: 4, energy: 3 };
  if (kind === "waste") return { xp: 6, energy: 4 };
  if (kind === "window" || kind === "light") return { xp: 5, energy: 2 };
  return { xp: 2, energy: 1 };
}
