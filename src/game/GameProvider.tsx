import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import type { ReactNode } from "react";
import { playSuccess, speak, warmUpAudio, warmUpSpeech } from "../lib/feedback";
import { computeImpactMetrics } from "../lib/impact";
import { bubbleHealth, effectiveWeather, sceneHint } from "../lib/logic";
import { generateClimateMission, JURY_GREETING } from "../lib/mission";
import { analyzeClimateRisks, climateFlags, fetchWeather } from "../lib/weather";
import type { GameState, WeatherSnapshot } from "../types";
import { initialState, reducer } from "./reducer";
import type { Action } from "./reducer";

type GameContextValue = {
  state: GameState;
  dispatch: (action: Action) => void;
  weather: WeatherSnapshot;
  flags: ReturnType<typeof climateFlags>;
  health: number;
  hint: string;
  mission: string;
  risks: ReturnType<typeof analyzeClimateRisks>;
  impact: ReturnType<typeof computeImpactMetrics>;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const weather = useMemo(() => effectiveWeather(state), [state]);
  const flags = useMemo(() => climateFlags(weather), [weather]);
  const health = useMemo(() => bubbleHealth(state), [state]);
  const mission = useMemo(() => generateClimateMission(weather, state.cityId), [weather, state.cityId]);
  const hint = useMemo(() => {
    const base = sceneHint(state);
    if (state.careStep === "rest" && !state.sleeping) return mission;
    return base;
  }, [state, mission]);
  const risks = useMemo(() => analyzeClimateRisks(weather), [weather]);
  const impact = useMemo(() => computeImpactMetrics(state), [state]);
  const voiceReady = state.weatherMode !== "live" || Boolean(state.liveWeather) || state.weatherError;
  const suppressHintUntil = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = () => {
      fetchWeather(state.cityId, controller.signal)
        .then((snapshot) => dispatch({ type: "liveWeather", weather: snapshot }))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          dispatch({ type: "weatherError" });
        });
    };
    load();
    // Şehir havasını periyodik yenile (Open-Meteo canlı)
    const timer = window.setInterval(load, 10 * 60 * 1000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [state.cityId]);

  useEffect(() => {
    warmUpSpeech();
    const unlock = () => {
      warmUpAudio();
      warmUpSpeech();
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  useEffect(() => {
    if (!state.onboarded || state.scene === "onboarding") return;
    if (!voiceReady || state.juryGreeted) return;
    const timer = window.setTimeout(() => {
      suppressHintUntil.current = Date.now() + 6500;
      dispatch({ type: "markJuryGreeted" });
      speak(`${JURY_GREETING} ${mission}`);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [voiceReady, state.juryGreeted, state.onboarded, state.scene, mission]);

  useEffect(() => {
    if (!state.onboarded || state.scene === "onboarding") return;
    if (!voiceReady || !state.juryGreeted) return;
    if (Date.now() < suppressHintUntil.current) return;
    speak(hint);
  }, [hint, voiceReady, state.juryGreeted, state.onboarded, state.scene]);

  useEffect(() => {
    if (!state.nudge) return;
    speak(state.nudge.message);
  }, [state.nudge]);

  useEffect(() => {
    if (!state.reward) return;
    playSuccess();
    speak(state.reward.message);
  }, [state.reward]);

  useEffect(() => {
    if (state.weatherMode === "live" && state.weatherLoading) return;
    dispatch({ type: "syncGardenWeather" });
  }, [
    state.weatherMode,
    state.weatherLoading,
    state.climateYear,
    state.liveWeather?.temperature,
    state.liveWeather?.precipitation,
    state.liveWeather?.weatherCode,
    state.liveWeather?.windSpeed,
  ]);

  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: "tickEnergy" }), 5000);
    return () => window.clearInterval(id);
  }, []);

  const value = useMemo(
    () => ({ state, dispatch, weather, flags, health, hint, mission, risks, impact }),
    [state, weather, flags, health, hint, mission, risks, impact],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame oyun sahnesinin içinde kullanılmalı");
  return context;
}
