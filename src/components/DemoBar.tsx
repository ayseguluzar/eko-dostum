import type { ReactNode } from "react";
import { CloudRain, FlaskConical, MapPin, Snowflake, Sun, SunMedium, X } from "lucide-react";
import { CityPicker } from "./CityPicker";
import { useGame } from "../game/GameProvider";
import { CITIES, weatherTitle } from "../lib/weather";
import type { ClimateYear, WeatherMode } from "../types";

const MODES: { id: WeatherMode; label: string; short: string; icon: typeof SunMedium }[] = [
  { id: "live", label: "Canlı Hava", short: "API", icon: SunMedium },
  { id: "cold", label: "Soğuk Ayaz", short: "-10°", icon: Snowflake },
  { id: "rain", label: "Sağanak Yağmur", short: "Yağmur", icon: CloudRain },
  { id: "heat", label: "Sıcak Dalgası", short: "38°", icon: Sun },
];

const YEARS: { id: ClimateYear; label: string; hint: string }[] = [
  { id: 2026, label: "2026", hint: "Mevcut iklim" },
  { id: 2035, label: "2035", hint: "+2°C projeksiyon" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#eef6e4] p-2.5 ring-1 ring-[#cfe8a8]">
      <p className="mb-2 px-0.5 text-[10px] font-bold tracking-[0.14em] text-[#5d7a45] uppercase">{title}</p>
      {children}
    </div>
  );
}

export function DemoBar() {
  const { state, dispatch, weather, health } = useGame();

  if (!state.demoOpen) {
    return (
      <button
        type="button"
        className="fixed top-3 right-3 z-40 inline-flex items-center gap-2 rounded-full bg-[#2f4a32] px-3 py-2.5 text-xs font-bold text-[#fffef8] shadow-lg"
        aria-label="Demo hava senaryosunu aç"
        onClick={() => dispatch({ type: "toggleDemo" })}
      >
        <FlaskConical size={18} />
        Demo Hava
      </button>
    );
  }

  const liveBusy = state.weatherMode === "live" && state.weatherLoading;
  const liveFail = state.weatherMode === "live" && state.weatherError;
  const modeLabel = MODES.find((m) => m.id === state.weatherMode)?.label ?? "Hava";

  return (
    <div className="fixed inset-x-2 top-2 z-40 max-h-[70svh] overflow-y-auto rounded-[1.5rem] bg-[#fffef8] p-3 text-[#2f4a32] shadow-2xl ring-2 ring-[#cfe8a8]">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-[#5d7a45] uppercase">Jüri Demo · Hava Senaryosu</p>
          <p className="mt-0.5 text-sm font-bold text-[#2f4a32]">
            {CITIES[state.cityId].name} · {modeLabel} · {state.climateYear}
          </p>
        </div>
        <button
          type="button"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f0dc] text-[#2f4a32]"
          aria-label="Demo panelini kapat"
          onClick={() => dispatch({ type: "toggleDemo" })}
        >
          <X size={16} />
        </button>
      </div>

      <div className="space-y-2.5">
        <Section title="1 · Şehir">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3d5a40]">
              <MapPin size={14} /> Canlı veri ili
            </span>
            <CityPicker
              value={state.cityId}
              onChange={(cityId) => dispatch({ type: "setCity", cityId })}
              variant="compact"
            />
          </div>
        </Section>

        <Section title="2 · Hava durumu (simülasyon)">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MODES.map((mode) => {
              const Icon = mode.icon;
              const active = state.weatherMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch({ type: "setWeatherMode", mode: mode.id })}
                  className={`flex flex-col items-start gap-1 rounded-2xl px-3 py-2.5 text-left transition ${
                    active
                      ? "bg-[#62c46a] text-white shadow-[0_0_0_2px_#cfe8a8]"
                      : "bg-white text-[#2f4a32] ring-1 ring-[#d7e8c8] hover:bg-[#f4faec]"
                  }`}
                >
                  <Icon size={18} className={active ? "text-white" : "text-[#3d5a40]"} />
                  <span className="text-xs font-bold leading-tight">{mode.label}</span>
                  <span className={`text-[10px] font-semibold ${active ? "text-white/90" : "text-[#5d7a45]"}`}>
                    {mode.short}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="3 · Zaman projeksiyonu">
          <div className="grid grid-cols-2 gap-2">
            {YEARS.map((year) => {
              const active = state.climateYear === year.id;
              return (
                <button
                  key={year.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch({ type: "setClimateYear", year: year.id })}
                  className={`rounded-2xl px-3 py-3 text-left ${
                    active
                      ? "bg-[#2f4a32] text-white"
                      : "bg-white text-[#2f4a32] ring-1 ring-[#d7e8c8] hover:bg-[#f4faec]"
                  }`}
                >
                  <p className="text-base font-bold">{year.label}</p>
                  <p className={`text-[11px] font-semibold ${active ? "text-white/85" : "text-[#5d7a45]"}`}>
                    {year.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </Section>

        <div className="rounded-2xl bg-[#e8f6ff] px-3 py-2.5 text-xs font-semibold text-[#2f4a5c] ring-1 ring-[#b7d8f0]">
          {liveBusy && "Canlı Open-Meteo verisi yükleniyor…"}
          {liveFail && "Canlı veri alınamadı. Başka bir senaryo seçebilirsin."}
          {!liveBusy && !liveFail && (
            <>
              Şu an: <span className="font-bold text-[#1e3a4a]">{weather.temperature.toFixed(1)}°C</span> ·{" "}
              {weatherTitle(weather)} · rüzgar {weather.windSpeed.toFixed(1)} m/s · iklim balonu {health}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
