import type {
  CityId,
  ClimateYear,
  GameState,
  GardenPlots,
  HomeBridgeKind,
  OnboardStep,
  PetColor,
  PetSpecies,
  PlotState,
  SceneId,
  TrashId,
  WeatherMode,
  WeatherSnapshot,
} from "../types";
import {
  MEDAL_PRAISE,
  PRAISE,
  gainForAction,
  resolveCareStep,
  thirstyCount,
  warmthDone,
  windowsDone,
  effectiveWeather,
} from "../lib/logic";
import { daySkippable, EMPTY_LOOP_FLAGS, JOURNEY_DAYS, journeyComplete, nextStepHint } from "../lib/days";
import { HOME_BRIDGE_COPY } from "../lib/impact";
import { saveProfile, loadProfile } from "../lib/storage";
import { climateFlags } from "../lib/weather";
import type { LoopFlags } from "../types";

export type Action =
  | { type: "setCity"; cityId: CityId }
  | { type: "setWeatherMode"; mode: WeatherMode }
  | { type: "setClimateYear"; year: ClimateYear }
  | { type: "setOnboardStep"; step: OnboardStep }
  | { type: "setPlayerName"; name: string }
  | { type: "setPetSpecies"; species: PetSpecies }
  | { type: "setPetColor"; color: PetColor }
  | { type: "completeOnboarding" }
  | { type: "reopenOnboarding" }
  | { type: "exitToWelcome" }
  | { type: "liveWeather"; weather: WeatherSnapshot }
  | { type: "weatherError" }
  | { type: "setScene"; scene: SceneId }
  | { type: "closeWindow"; index: 0 | 1 }
  | { type: "turnOffLight"; index: 0 | 1 }
  | { type: "collectRain" }
  | { type: "touchPlot"; index: number }
  | { type: "toggleCan" }
  | { type: "collectSolar" }
  | { type: "syncGardenWeather" }
  | { type: "syncCare" }
  | { type: "petSleep" }
  | { type: "petWake" }
  | { type: "tickEnergy" }
  | { type: "choosePortion"; size: "right" | "big" }
  | { type: "sortTrash"; id: TrashId; bin: TrashId }
  | { type: "clearReward" }
  | { type: "toggleDemo" }
  | { type: "toggleImpactPanel" }
  | { type: "claimHomeBridge" }
  | { type: "dismissHomeBridge" }
  | { type: "markJuryGreeted" }
  | { type: "injectClimateProblem" }
  | { type: "advanceLevel" }
  | { type: "selectDay"; day: 1 | 2 | 3 | 4 | 5 }
  | { type: "skipDay"; day: 1 | 2 | 3 | 4 | 5 };

/** Bazı fidanlar susuz başlar — çocuk Gün 3’te sulayınca uzadığını görür */
const STARTER_PLOTS: GardenPlots = [
  "thirsty",
  "ok",
  "thirsty",
  "ok",
  "thirsty",
  "ok",
  "thirsty",
  "ok",
  "thirsty",
];

function buildInitialState(): GameState {
  const saved = typeof localStorage !== "undefined" ? loadProfile() : null;
  const onboarded = Boolean(saved?.onboarded);
  return {
    onboarded,
    onboardStep: onboarded ? "ready" : "welcome",
    playerName: saved?.playerName || "Dostum",
    petSpecies: saved?.petSpecies || "squirrel",
    petColor: saved?.petColor || "amber",
    cityId: saved?.cityId || "istanbul",
    weatherMode: "live",
    climateYear: 2026,
    liveWeather: null,
    weatherError: false,
    weatherLoading: true,
    scene: onboarded ? "home" : "onboarding",
    windowsClosed: [false, false],
    lightsOff: [false, false],
    rainDrops: 0,
    waterStores: 6,
    plots: STARTER_PLOTS,
    canSelected: false,
    waterSavingMedal: false,
    rainAutoApplied: false,
    portion: "none",
    sorted: { paper: false, plastic: false, apple: false },
    growthXp: 8,
    energy: 62,
    sleeping: false,
    careStep: "rest",
    solarCharge: 0,
    microActions: 0,
    homeBridge: null,
    homeBonusPoints: 0,
    impactPanelOpen: false,
    juryGreeted: false,
    problemPenalty: 0,
    activeProblem: null,
    loopLevel: 1,
    loopFlags: { ...EMPTY_LOOP_FLAGS },
    focusDay: 1,
    reward: null,
    nudge: null,
    demoOpen: false,
    seq: 1,
  };
}

function markLoop(state: GameState, flag: keyof LoopFlags): LoopFlags {
  return { ...state.loopFlags, [flag]: true };
}

function freshChallengePlots(): GardenPlots {
  return [
    "thirsty",
    "ok",
    "thirsty",
    "ok",
    "thirsty",
    "ok",
    "thirsty",
    "ok",
    "thirsty",
  ];
}

function firstOpenDay(flags: LoopFlags): 1 | 2 | 3 | 4 | 5 {
  if (!flags.warmed) return 1;
  if (!flags.rested) return 2;
  if (!flags.watered) return 3;
  if (!flags.solar) return 4;
  return 5;
}

export const initialState: GameState = buildInitialState();

function persist(state: GameState) {
  saveProfile({
    onboarded: state.onboarded,
    playerName: state.playerName,
    petSpecies: state.petSpecies,
    petColor: state.petColor,
    cityId: state.cityId,
  });
}

function withCare(state: GameState, patch: Partial<GameState> = {}): GameState {
  const next = { ...state, ...patch };
  return { ...next, careStep: resolveCareStep(next) };
}

function makeBridge(state: GameState, kind: HomeBridgeKind) {
  const copy = HOME_BRIDGE_COPY[kind];
  return {
    id: state.seq + 1,
    kind,
    title: copy.title,
    prompt: copy.prompt,
    claimed: false,
  };
}

function praise(
  state: GameState,
  message: string,
  patch: Partial<GameState>,
  bridgeKind?: HomeBridgeKind,
): GameState {
  const seq = state.seq + 1;
  const homeBridge =
    bridgeKind && (!state.homeBridge || state.homeBridge.claimed)
      ? makeBridge({ ...state, seq }, bridgeKind)
      : patch.homeBridge ?? state.homeBridge;
  return withCare({
    ...state,
    ...patch,
    seq,
    reward: { id: seq, message },
    nudge: null,
    problemPenalty: Math.max(0, (patch.problemPenalty ?? state.problemPenalty) - 8),
    activeProblem: null,
    homeBridge: bridgeKind ? homeBridge : (patch.homeBridge ?? state.homeBridge),
  });
}

function hint(state: GameState, message: string, patch: Partial<GameState> = {}): GameState {
  const seq = state.seq + 1;
  return withCare({ ...state, ...patch, seq, nudge: { id: seq, message } });
}

function bump(state: GameState, kind: Parameters<typeof gainForAction>[0], patch: Partial<GameState> = {}) {
  const gain = gainForAction(kind);
  return {
    ...patch,
    growthXp: Math.min(120, state.growthXp + gain.xp),
    energy: Math.min(100, state.energy + gain.energy),
  };
}

function setPair(pair: [boolean, boolean], index: 0 | 1): [boolean, boolean] {
  const next: [boolean, boolean] = [pair[0], pair[1]];
  next[index] = true;
  return next;
}

function mapPlots(plots: GardenPlots, next: PlotState): GardenPlots {
  return plots.map(() => next) as GardenPlots;
}

function droughtPlots(plots: GardenPlots): GardenPlots {
  return plots.map((plot) => (plot === "lush" || plot === "ok" ? "thirsty" : plot)) as GardenPlots;
}

function applyWeatherGarden(state: GameState): GameState {
  const flags = climateFlags(effectiveWeather(state));

  if (flags.rainy) {
    if (state.rainAutoApplied) return withCare(state);
    const plots = mapPlots(state.plots, "lush");
    if (!state.waterSavingMedal) {
      return praise(
        state,
        MEDAL_PRAISE,
        {
          ...bump(state, "medal"),
          plots,
          canSelected: false,
          waterSavingMedal: true,
          rainAutoApplied: true,
          rainDrops: Math.max(state.rainDrops, 3),
          waterStores: Math.min(6, state.waterStores + 2),
          // Uykuyu bozma; gün 3'ü otomatik işaretleme (çocuk sulayınca olur)
        },
        "water",
      );
    }
    return withCare(state, {
      plots,
      canSelected: false,
      rainAutoApplied: true,
      rainDrops: Math.max(state.rainDrops, 3),
      waterStores: Math.min(6, state.waterStores + 1),
    });
  }

  if (flags.drought) {
    // Uyuyan dostu uyandırma — sadece toprak kurusun
    if (state.rainAutoApplied || thirstyCount(state.plots) === 0) {
      return withCare(state, {
        plots: droughtPlots(state.plots),
        rainAutoApplied: false,
        canSelected: false,
      });
    }
    return withCare(state);
  }

  if (state.rainAutoApplied) {
    return withCare(state, { rainAutoApplied: false });
  }
  return withCare(state);
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "setCity": {
      const next = withCare({
        ...state,
        cityId: action.cityId,
        weatherMode: "live",
        liveWeather: null,
        weatherError: false,
        weatherLoading: true,
        rainAutoApplied: false,
      });
      if (next.onboarded) persist(next);
      return next;
    }
    case "setWeatherMode":
      return withCare({
        ...state,
        weatherMode: action.mode,
        weatherLoading: action.mode === "live",
        liveWeather: action.mode === "live" ? state.liveWeather : state.liveWeather,
        rainAutoApplied: false,
      });
    case "setClimateYear":
      return withCare({
        ...state,
        climateYear: action.year,
        rainAutoApplied: false,
        sleeping: false,
      });
    case "setOnboardStep":
      return { ...state, onboardStep: action.step, scene: "onboarding" };
    case "setPlayerName":
      // Boş string'e izin ver (yazarken silinebilsin); kayıtta trim edilir
      return { ...state, playerName: action.name.slice(0, 16) };
    case "setPetSpecies":
      return { ...state, petSpecies: action.species };
    case "setPetColor":
      return { ...state, petColor: action.color };
    case "completeOnboarding": {
      const next = withCare({
        ...state,
        playerName: state.playerName.trim() || "Dostum",
        onboarded: true,
        onboardStep: "ready",
        scene: "home",
        juryGreeted: false,
      });
      persist(next);
      return next;
    }
    case "reopenOnboarding":
      return {
        ...state,
        scene: "onboarding",
        onboardStep: "city",
        impactPanelOpen: false,
        demoOpen: false,
      };
    case "selectDay": {
      const day = JOURNEY_DAYS.find((d) => d.id === action.day)!;
      const done = state.loopFlags[day.flag];
      if (done) {
        return hint(state, `Görev ${day.id} zaten tamam. Başka bir göreve dokun.`);
      }
      return hint(state, `Görev ${day.id}/5: ${day.title}. ${day.steps[0]}`, {
        focusDay: action.day,
        scene: "home",
        sleeping: action.day === 2 ? false : state.sleeping,
        // Sulama ↔ güneş geçişinde kabı bırak
        canSelected: action.day === 3 ? state.canSelected : false,
      });
    }
    case "skipDay": {
      if (!daySkippable(action.day, state)) {
        return hint(state, "Bu görev atlanamaz. Adımları tamamlamalısın.");
      }
      const loopFlags = markLoop(state, "warmed");
      return praise(state, "Görev 1 atlandı (hava soğuk değil). Şimdi Görev 2: dostuna dokun, uyusun.", {
        loopFlags,
        focusDay: 2,
        scene: "home",
        canSelected: false,
      });
    }
    case "exitToWelcome": {
      const next: GameState = {
        ...state,
        onboarded: false,
        onboardStep: "welcome",
        scene: "onboarding",
        impactPanelOpen: false,
        demoOpen: false,
        sleeping: false,
        canSelected: false,
        juryGreeted: false,
        reward: null,
        nudge: null,
        homeBridge: null,
      };
      persist(next);
      return next;
    }
    case "liveWeather":
      return withCare({ ...state, liveWeather: action.weather, weatherError: false, weatherLoading: false });
    case "weatherError":
      return withCare({ ...state, weatherError: true, weatherLoading: false });
    case "setScene":
      // Sahne değişince uykuyu bozma (ev/atık gezince dost uyumaya devam edebilsin)
      return withCare({ ...state, scene: action.scene, canSelected: false });
    case "toggleDemo":
      return { ...state, demoOpen: !state.demoOpen };
    case "toggleImpactPanel":
      return { ...state, impactPanelOpen: !state.impactPanelOpen, demoOpen: false };
    case "markJuryGreeted":
      return { ...state, juryGreeted: true };
    case "advanceLevel": {
      if (!journeyComplete(state)) {
        return hint(state, nextStepHint(state));
      }
      const nextLevel = state.loopLevel + 1;
      const seq = state.seq + 1;
      return withCare({
        ...state,
        loopLevel: nextLevel,
        loopFlags: { ...EMPTY_LOOP_FLAGS },
        focusDay: 1,
        windowsClosed: [false, false],
        lightsOff: [false, false],
        plots: freshChallengePlots(),
        canSelected: false,
        rainAutoApplied: false,
        portion: "none",
        sorted: { paper: false, plastic: false, apple: false },
        solarCharge: 0,
        sleeping: false,
        energy: Math.max(55, Math.min(100, state.energy - 15)),
        growthXp: Math.min(120, state.growthXp + 10),
        problemPenalty: 0,
        activeProblem: null,
        homeBridge: null,
        scene: "home",
        seq,
        reward: {
          id: seq,
          message: `Seviye ${nextLevel}! Yeni 5 gün başladı. Dostun büyüyor — sıradaki: Gün 1 veya Gün 3.`,
        },
        nudge: {
          id: seq + 1,
          message: `Seviye ${nextLevel}: Ev, bahçe, güneş ve geri dönüşüm görevleri yenilendi. Yukarıdaki gün şeridine bak!`,
        },
      });
    }
    case "injectClimateProblem": {
      const flags = climateFlags(effectiveWeather(state));
      let kind: "heat_loss" | "drought" | "waste" = "waste";
      if (flags.cold) kind = "heat_loss";
      else if (flags.drought || flags.hot) kind = "drought";
      else if (flags.rainy) kind = Math.random() > 0.45 ? "waste" : "drought";
      else {
        const pool: Array<"heat_loss" | "drought" | "waste"> = ["heat_loss", "drought", "waste"];
        kind = pool[Math.floor(Math.random() * pool.length)] ?? "waste";
      }

      if (kind === "heat_loss") {
        return hint(
          state,
          "İklim sorunu: Isı kaybı! Pencereler ve lambalar yeniden açıldı. Hadi evi koruyalım.",
          {
            windowsClosed: [false, false],
            lightsOff: [false, false],
            sleeping: false,
            problemPenalty: Math.min(40, state.problemPenalty + 14),
            activeProblem: "heat_loss",
            scene: "home",
            canSelected: false,
            loopFlags: { ...state.loopFlags, warmed: false },
          },
        );
      }
      if (kind === "drought") {
        return hint(
          state,
          "İklim sorunu: Kuraklık ve betonlaşma! Bahçe susadı. Sulama zamanı.",
          {
            plots: droughtPlots(state.plots),
            canSelected: false,
            rainAutoApplied: false,
            problemPenalty: Math.min(40, state.problemPenalty + 14),
            activeProblem: "drought",
            scene: "home",
            loopFlags: { ...state.loopFlags, watered: false },
          },
        );
      }
      return hint(
        state,
        "İklim sorunu: Atık yığını! Porsiyon ve çöpler karıştı. Sıfır atık görevine dönelim.",
        {
          portion: "none",
          sorted: { paper: false, plastic: false, apple: false },
          problemPenalty: Math.min(40, state.problemPenalty + 14),
          activeProblem: "waste",
          scene: "home",
          loopFlags: { ...state.loopFlags, recycled: false },
        },
      );
    }
    case "claimHomeBridge": {
      if (!state.homeBridge || state.homeBridge.claimed) return state;
      return withCare({
        ...state,
        homeBonusPoints: state.homeBonusPoints + 20,
        growthXp: Math.min(120, state.growthXp + 8),
        microActions: state.microActions + 1,
        homeBridge: { ...state.homeBridge, claimed: true },
        reward: {
          id: state.seq + 1,
          message: "Fiziksel eylem tamam! Dijital ödül: +20 balon puanı. Mahalle mikro-eylemin kayda geçti!",
        },
        seq: state.seq + 1,
      });
    }
    case "collectSolar": {
      const flags = climateFlags(effectiveWeather(state));
      if (state.sleeping) return hint(state, "Uyuyorum. Uyanınca güneş panelinden enerji toplarız.");
      if (flags.rainy) {
        return hint(state, "Yağmurda panel az üretir. Demo Hava’dan Canlı veya Sıcak seç, ya da yağmur bitsin.");
      }
      if (state.solarCharge >= 3) {
        return hint(state, "Güneş enerjisi dolu! Gün 4 tamam. Sırada geri dönüşüm (Gün 5).");
      }
      const solarCharge = state.solarCharge + 1;
      if (solarCharge >= 3) {
        return praise(
          state,
          "Gün 4 bitti! Güneş enerjisi toplandı. Sırada Gün 5: geri dönüşüm.",
          {
            loopFlags: markLoop(state, "solar"),
            ...bump(state, "garden"),
            solarCharge,
            focusDay: 5,
          },
          "solar",
        );
      }
      return withCare({
        ...state,
        ...bump(state, "garden"),
        solarCharge,
        nudge: {
          id: state.seq + 1,
          message: `Güneş paneli: ${solarCharge}/3 — tekrar dokun, enerji dolsun.`,
        },
        seq: state.seq + 1,
      });
    }
    case "dismissHomeBridge":
      return { ...state, homeBridge: null };
    case "clearReward":
      return { ...state, reward: null };
    case "syncGardenWeather":
      return applyWeatherGarden(state);
    case "syncCare": {
      const careStep = resolveCareStep(state);
      if (careStep === state.careStep) return state;
      return { ...state, careStep };
    }
    case "tickEnergy": {
      if (state.sleeping) {
        // Uykuda enerji yavaş dolar; uyanmak için dokunmak gerekir (anında uyanmasın)
        const energy = Math.min(100, state.energy + 3);
        if (energy === state.energy) return state;
        return { ...state, energy };
      }
      const drain = state.careStep === "rest" ? 1 : 2;
      const energy = Math.max(12, state.energy - drain);
      if (energy === state.energy) return state;
      return withCare({ ...state, energy });
    }
    case "petSleep": {
      if (state.sleeping) return state;
      const flags = climateFlags(effectiveWeather(state));
      const chilly = flags.cold && !warmthDone(state);
      const firstRest = !state.loopFlags.rested;
      const gain = gainForAction("sleep");
      const energy = Math.min(100, state.energy + Math.min(12, gain.energy));
      const loopFlags = markLoop(state, "rested");
      return praise(
        state,
        chilly
          ? "Uyuyorum… zzz. Ev biraz serin; uyanınca pencereleri kapatalım. Tekrar dokunursan uyanırım."
          : firstRest
            ? "Gün 2 bitti! Uyuyorum… zzz. Tekrar dokunursan uyanırım."
            : "Şşş… Uyuyorum. Tekrar dokununca uyanırım.",
        {
          growthXp: Math.min(120, state.growthXp + gain.xp),
          energy,
          sleeping: true,
          scene: "home",
          canSelected: false,
          loopFlags,
          focusDay: firstRest ? firstOpenDay(loopFlags) : state.focusDay,
        },
        firstRest ? "sleep" : undefined,
      );
    }
    case "petWake":
      if (!state.sleeping) return state;
      return withCare({
        ...state,
        sleeping: false,
        nudge: {
          id: state.seq + 1,
          message: "Uyandım! Enerjim yenilendi. Gün şeridine bak, sıradaki göreve geçelim.",
        },
        seq: state.seq + 1,
      });
    case "toggleCan": {
      const flags = climateFlags(effectiveWeather(state));
      if (state.sleeping) return hint(state, "Uyuyorum. Biraz sonra uyanınca bahçeye bakarız.");
      if (flags.rainy) {
        return hint(state, "Yağmur varken sulamaya gerek yok. Su döngüsü bahçeyi suluyor.");
      }
      if (thirstyCount(state.plots) === 0) {
        return hint(state, "Bahçe şu an susamadı. Fidanlarda damla yoksa sulamaya gerek yok.");
      }
      return withCare({ ...state, canSelected: !state.canSelected, nudge: null });
    }
    case "closeWindow": {
      if (state.windowsClosed[action.index]) return state;
      if (state.careStep !== "close_windows" && state.scene === "warmth" && !windowsDone(state)) {
        // still allow but guide
      }
      if (state.scene === "warmth" && state.careStep === "turn_lights") {
        return hint(state, "Pencereler tamam. Şimdi lambalara dokun.");
      }
      const windowsClosed = setPair(state.windowsClosed, action.index);
      const next = withCare({
        ...state,
        ...bump(state, "window"),
        windowsClosed,
        nudge: null,
      });
      if (windowsDone(next) && !next.lightsOff.every(Boolean)) {
        return hint(next, "Aferin! Pencereleri kapattın. Isı içeride kaldı. Şimdi lambaları kapat.");
      }
      if (warmthDone(next)) {
        const loopFlags = markLoop(next, "warmed");
        return praise(next, "Gün 1 bitti! Ev kapalı. Şimdi bana dokun, uyuyayım (Gün 2).", {
          careStep: "tuck_sleep",
          loopFlags,
          focusDay: 2,
          scene: "home",
        });
      }
      return next;
    }
    case "turnOffLight": {
      if (state.lightsOff[action.index]) return state;
      if (!windowsDone(state)) {
        return hint(state, "Önce pencereleri kapat. Komut sırası: önce pencere, sonra lamba.");
      }
      const lightsOff = setPair(state.lightsOff, action.index);
      const next = withCare({
        ...state,
        ...bump(state, "light"),
        lightsOff,
        nudge: null,
      });
      if (warmthDone(next)) {
        const loopFlags = markLoop(next, "warmed");
        return praise(
          next,
          "Gün 1 bitti! Lambalar kapalı. Bana dokunup uyut — Gün 2 başlıyor.",
          {
            careStep: "tuck_sleep",
            scene: "home",
            loopFlags,
            focusDay: 2,
          },
          "energy",
        );
      }
      return hint(next, "Bir lamba daha. Gereksiz ışık enerji harcar, doğayı yorar.");
    }
    case "collectRain": {
      const flags = climateFlags(effectiveWeather(state));
      if (!flags.rainy) {
        return hint(state, "Gökyüzü kuru. Yağmur yağınca su biriktirebiliriz.");
      }
      if (state.rainDrops >= 3) return state;
      const rainDrops = state.rainDrops + 1;
      const waterStores = Math.min(6, state.waterStores + 1);
      if (rainDrops >= 3) return praise(state, PRAISE, { rainDrops, waterStores, ...bump(state, "garden") });
      return withCare({ ...state, rainDrops, waterStores });
    }
    case "touchPlot": {
      const index = action.index;
      if (index < 0 || index > 8) return state;
      if (state.sleeping) return hint(state, "Uyuyorum. Uyanınca birlikte sularız.");
      const plots = [...state.plots] as GardenPlots;
      const current = plots[index];
      const flags = climateFlags(effectiveWeather(state));

      if (flags.rainy) {
        return hint(state, "Yağmur bahçeyi suluyor. Musluk suyunu boşa harcamıyoruz!");
      }
      if (current !== "thirsty") {
        return hint(state, "Bu bitki tok. Damlacıklı olanlara bak.");
      }
      if (!state.canSelected) {
        return hint(state, "Komut: Önce sulama kabına dokun, sonra bitkiyi sula.");
      }

      plots[index] = "lush";
      const done = plots.every((plot) => plot !== "thirsty");
      if (done) {
        const loopFlags = markLoop(state, "watered");
        return praise(
          state,
          "Gün 3 bitti! Fidanlar uzadı. Sırada Gün 4: güneş paneline dokun.",
          {
            ...bump(state, "garden"),
            plots,
            canSelected: false,
            loopFlags,
            focusDay: 4,
          },
          "water",
        );
      }
      return withCare({ ...state, ...bump(state, "garden"), plots, nudge: null });
    }
    case "choosePortion": {
      if (action.size === "big") {
        return hint(state, "Bu kadar çok yemek artar. İsraf olmasın, küçük tabağı seç.", { portion: "big" });
      }
      if (state.portion === "right") return state;
      return praise(state, "Yeterli porsiyon! Yiyecek israfı azalınca doğa da rahatlar.", {
        ...bump(state, "waste"),
        portion: "right",
      });
    }
    case "sortTrash": {
      if (state.sorted[action.id]) return state;
      if (action.bin !== action.id) {
        return hint(state, "Bu kutu ona uygun değil. Aynı resmi taşıyan kutuya bırak.");
      }
      const sorted = { ...state.sorted, [action.id]: true };
      if (Object.values(sorted).every(Boolean) && state.portion === "right") {
        const flags = markLoop(state, "recycled");
        const preview = { ...state, loopFlags: flags };
        const allDone = journeyComplete(preview);
        return praise(
          state,
          allDone
            ? `Gün 5 bitti! Seviye ${state.loopLevel} tamam. Ana ekranda “Sonraki seviyeye geç”e bas — dostun büyümeye devam eder.`
            : "Gün 5 bitti! Geri dönüşüm tamam. Yukarıdaki gün şeridine bak, sıradaki göreve geç.",
          {
            ...bump(state, "waste"),
            sorted,
            loopFlags: flags,
            scene: "home",
          },
          "waste",
        );
      }
      return withCare({ ...state, ...bump(state, "waste"), sorted });
    }
    default:
      return state;
  }
}
