import type { GameState, LoopFlags } from "../types";
import { climateFlags } from "./weather";
import { effectiveWeather } from "./logic";

export type JourneyDayId = 1 | 2 | 3 | 4 | 5;
export type TaskTool = "home" | "pet" | "water" | "solar" | "waste";

export type JourneyDay = {
  id: JourneyDayId;
  title: string;
  goal: string;
  how: string;
  /** Neden önemli (iklim öğrenmesi) */
  why: string;
  /** Adım adım yönerge */
  steps: string[];
  /** Ana araç */
  tool: TaskTool;
  /** Kısa başarı cümlesi */
  success: string;
  flag: keyof LoopFlags;
};

/** Bir seviye = bir “gün”; içinde 5 iklim görevi */
export const JOURNEY_DAYS: JourneyDay[] = [
  {
    id: 1,
    title: "Evi koru",
    goal: "Isıyı içeride tut, enerjiyi boşa harcama",
    how: "Ev ikonuna bas → açık pencereleri kapat → yanan lambaları söndür",
    why: "Soğuk havada açık pencere ve lamba, hem evi soğutur hem fazladan enerji yakar. İklim için ısıyı içeride tutmak önemlidir.",
    steps: [
      "Aşağıdaki Ev aracına dokun",
      "Açık pencerelere sırayla dokun (kapat)",
      "Yanan lambalara dokun (söndür)",
      "Görev bitince yeşil tik gelir",
    ],
    tool: "home",
    success: "Ev kapalı! Isı içeride kaldı.",
    flag: "warmed",
  },
  {
    id: 2,
    title: "Dostunu dinlendir",
    goal: "Uyku ile enerji tasarrufu öğren",
    how: "Minik dostuna dokun → uyusun (zzz). Tekrar dokununca uyanır",
    why: "Gereksiz ışık ve açık pencere gibi, uykusuz kalan dost da enerji kaybeder. Dinlenmek tasarruf alışkanlığıdır.",
    steps: [
      "Yuvarlak dostuna dokun",
      "zzz görünce uyuduğunu anla",
      "Enerji çubuğunun dolduğunu izle",
      "Tekrar dokunarak uyandır",
    ],
    tool: "pet",
    success: "İyi uyku! Enerji yenilendi.",
    flag: "rested",
  },
  {
    id: 3,
    title: "Fidanları büyüt",
    goal: "Susayan bitkileri sula, bahçeyi yeşert",
    how: "Önce Sulama kabına bas, sonra damlacıklı fidanlara dokun",
    why: "Bitkiler suyu kökle alır, havayı temizler ve gölge yapar. Kuraklıkta sulamak hem dostunu hem iklim balonunu güçlendirir.",
    steps: [
      "Araçlardan Sulama kabını seç (mavi halka)",
      "Bahçede damlacıklı karelere dokun",
      "Her dokunuşta fidan uzar ve yeşerir",
      "Tüm damlalar bitince görev tamam",
    ],
    tool: "water",
    success: "Bahçe yeşerdi! Su döngüsüne yardım ettin.",
    flag: "watered",
  },
  {
    id: 4,
    title: "Güneş topla",
    goal: "Temiz güneş enerjisi biriktir",
    how: "Güneş paneline 3 kez dokun (yağmurda çalışmaz)",
    why: "Güneş enerjisi fosil yakıt yakmadan elektrik üretir. Panel doldukça iklim balonun parlar.",
    steps: [
      "Araçlardan Güneş panelini seç",
      "Panele 1. kez dokun → 1/3",
      "2. ve 3. dokunuşu yap → 3/3",
      "Yağmur varsa önce hava açılmasını bekle veya Demo’dan Canlı seç",
    ],
    tool: "solar",
    success: "Güneş enerjisi dolu! Temiz güç toplandı.",
    flag: "solar",
  },
  {
    id: 5,
    title: "Atığı ayır",
    goal: "Yiyecek israfı yapma, çöpleri doğru kutuya koy",
    how: "Geri dönüşüm aracına bas → küçük tabak → çöpleri sürükle/bırak",
    why: "İsraf ve karışık çöp doğayı kirletir. Ayırmak geri dönüşümü kolaylaştırır — sıfır atığa bir adım.",
    steps: [
      "Araçlardan Geri dönüşüm’e dokun",
      "Küçük (yeterli) tabağı seç",
      "Kâğıdı mavi, plastiği sarı, elmayı yeşil kutuya bırak",
      "Hepsi doğru olunca görev tamam",
    ],
    tool: "waste",
    success: "Sıfır atık! Çöpler doğru yerde.",
    flag: "recycled",
  },
];

export const EMPTY_LOOP_FLAGS: LoopFlags = {
  warmed: false,
  rested: false,
  watered: false,
  solar: false,
  recycled: false,
};

export function dayDone(id: JourneyDayId, state: GameState): boolean {
  const day = JOURNEY_DAYS.find((d) => d.id === id)!;
  return state.loopFlags[day.flag];
}

export function daySkippable(id: JourneyDayId, state: GameState): boolean {
  if (id !== 1) return false;
  if (state.loopFlags.warmed) return false;
  const flags = climateFlags(effectiveWeather(state));
  return !flags.cold;
}

export function journeyComplete(state: GameState): boolean {
  return JOURNEY_DAYS.every((d) => dayDone(d.id, state));
}

export function currentJourneyDay(state: GameState): JourneyDayId {
  for (const day of JOURNEY_DAYS) {
    if (!dayDone(day.id, state)) return day.id;
  }
  return 5;
}

export function activeFocusDay(state: GameState): JourneyDayId {
  const focus = state.focusDay ?? 1;
  if (!dayDone(focus, state)) return focus;
  return currentJourneyDay(state);
}

export function activeTask(state: GameState): JourneyDay {
  const id = activeFocusDay(state);
  return JOURNEY_DAYS.find((d) => d.id === id)!;
}

export function journeyProgress(state: GameState) {
  const doneCount = JOURNEY_DAYS.filter((d) => dayDone(d.id, state)).length;
  const current = activeFocusDay(state);
  const day = JOURNEY_DAYS.find((d) => d.id === current)!;
  const flags = climateFlags(effectiveWeather(state));
  const complete = journeyComplete(state);
  return {
    doneCount,
    current,
    day,
    flags,
    total: JOURNEY_DAYS.length,
    complete,
    loopLevel: state.loopLevel,
    nextPreview: complete
      ? `Seviye ${state.loopLevel + 1}: yeni 5 görev açılacak`
      : `Şimdi Görev ${current}/5 · ${day.title}`,
  };
}

export function nextStepHint(state: GameState): string {
  if (journeyComplete(state)) {
    return `Bugünün 5 görevi bitti! “Sonraki seviyeye geç” ile yeni güne başla.`;
  }
  const day = activeTask(state);
  return `Görev ${day.id}/5 — ${day.title}: ${day.steps[0]}`;
}

export function gardenGuide(state: GameState): { headline: string; tip: string } {
  const thirsty = state.plots.filter((p) => p === "thirsty").length;
  const lush = state.plots.filter((p) => p === "lush").length;
  const onWater = activeFocusDay(state) === 3;

  if (thirsty > 0) {
    return {
      headline: onWater ? `Görev 3 · ${thirsty} fidan susamış` : `${thirsty} fidan susamış`,
      tip: state.canSelected
        ? "Damlacıklı karelere dokun — her dokunuşta fidan uzar."
        : "1) Sulama kabına bas (mavi halka)  2) Damlacıklı fidanlara dokun.",
    };
  }
  if (state.waterSavingMedal) {
    return {
      headline: "Yağmur suladı — fidanlar uzadı",
      tip: "Su döngüsü çalıştı. Madalyanı kazandın.",
    };
  }
  if (lush >= 5) {
    return {
      headline: "Fidanlar güçlü",
      tip: onWater ? "Görev 3 için susayan fidan yok — tik alındı veya yağmur yardımcı oldu." : "Bahçe iyi durumda.",
    };
  }
  return {
    headline: "Sanal bahçe",
    tip: "Susayan fidanlarda mavi damla çıkar. Sula → fidan uzar.",
  };
}
