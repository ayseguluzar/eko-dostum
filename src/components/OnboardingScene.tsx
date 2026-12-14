import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Sparkles } from "lucide-react";
import { CityPicker } from "./CityPicker";
import { FriendArt } from "./FriendArt";
import { playPop, speak } from "../lib/feedback";
import { detectNearestCity } from "../lib/location";
import { COLOR_ORDER, PET_COLORS, PET_SPECIES, SPECIES_ORDER } from "../lib/palette";
import { CITIES } from "../lib/weather";
import { useGame } from "../game/GameProvider";
import type { CityId, PetColor, PetSpecies } from "../types";

export function OnboardingScene() {
  const { state, dispatch } = useGame();
  const [locating, setLocating] = useState(false);
  const [suggested, setSuggested] = useState<CityId | null>(null);
  const pad = state.demoOpen ? "pt-28" : "pt-6";

  useEffect(() => {
    if (state.onboardStep === "welcome") {
      speak("Merhaba! Ben Eko-Dostum. Önce şehrini ve dostunu seçelim.");
    }
  }, [state.onboardStep]);

  async function useMyLocation() {
    setLocating(true);
    playPop();
    const city = await detectNearestCity();
    setLocating(false);
    if (city) {
      setSuggested(city);
      dispatch({ type: "setCity", cityId: city });
      speak(`${CITIES[city].name} seçildi. Canlı hava buradan gelecek.`);
    } else {
      speak("Konum alınamadı. Listeden şehir seçebilirsin.");
    }
  }

  return (
    <div className={`flex h-full items-center justify-center px-3 pb-8 ${pad}`}>
      <div className="flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-[2rem] border-[5px] border-[#5a7d4a] bg-gradient-to-b from-[#fffef8] to-[#eaf6d8] shadow-[0_14px_0_rgba(50,80,40,0.22)] select-text">
        <div className="relative shrink-0 px-4 pt-4 text-center">
          {state.onboarded && (
            <button
              type="button"
              className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#2f4a32] ring-2 ring-[#d7e8c8]"
              onClick={() => {
                playPop();
                dispatch({ type: "completeOnboarding" });
              }}
            >
              <ArrowLeft size={14} />
              Oyuna dön
            </button>
          )}
          <p className="text-[10px] font-bold tracking-[0.16em] text-[#5d7a45] uppercase">Eko-Dostum · Giriş</p>
          <h1 className="mt-1 text-xl font-bold text-[#2f4a32]">Senin iklim dostun</h1>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {state.onboardStep === "welcome" && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="h-40 w-40">
                <FriendArt species={state.petSpecies} color={state.petColor} mood="happy" />
              </div>
              <p className="text-center text-sm font-semibold leading-snug text-[#3d4f2f]">
                Pasif izlemek yok — birlikte seç, oyna, evde uygula. Önce şehrini ve figürünü kişiselleştir.
              </p>
              <button
                type="button"
                className="rounded-2xl bg-[#62c46a] px-6 py-3 text-base font-bold text-white shadow-[0_5px_0_#3f9a48]"
                onClick={() => {
                  playPop();
                  dispatch({ type: "setOnboardStep", step: "city" });
                }}
              >
                Başla
              </button>
              {state.onboarded && (
                <button
                  type="button"
                  className="rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#2f4a32] ring-2 ring-[#d7e8c8]"
                  onClick={() => {
                    playPop();
                    dispatch({ type: "completeOnboarding" });
                  }}
                >
                  Oyuna geri dön
                </button>
              )}
            </div>
          )}

          {state.onboardStep === "city" && (
            <div className="space-y-3">
              <p className="text-center text-sm font-bold text-[#2f4a32]">Hava hangi ilden gelsin?</p>
              <p className="text-center text-xs text-[#5d7a45]">
                Türkiye’nin 81 ili açık. Canlı hava Open-Meteo ile seçtiğin il merkezinden gelir.
              </p>
              <button
                type="button"
                disabled={locating}
                onClick={() => void useMyLocation()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50 px-3 py-3 text-sm font-bold text-sky-800"
              >
                <MapPin size={18} />
                {locating ? "Konum aranıyor…" : "Konumumu kullan (en yakın il)"}
              </button>
              {suggested && (
                <p className="text-center text-xs font-semibold text-sky-700">
                  Öneri: {CITIES[suggested].name}
                </p>
              )}
              <CityPicker
                value={state.cityId}
                onChange={(cityId) => dispatch({ type: "setCity", cityId })}
                variant="panel"
              />
              <p className="text-center text-[11px] font-semibold text-[#5d7a45]">
                Seçili: {CITIES[state.cityId].name}
              </p>
              <button
                type="button"
                className="mt-2 w-full rounded-2xl bg-[#2f4a32] px-4 py-3 text-sm font-bold text-white"
                onClick={() => {
                  playPop();
                  dispatch({ type: "setOnboardStep", step: "species" });
                }}
              >
                Figür seç →
              </button>
            </div>
          )}

          {state.onboardStep === "species" && (
            <div className="space-y-3">
              <p className="text-center text-sm font-bold text-[#2f4a32]">Dostunu seç</p>
              <div className="mx-auto h-36 w-36">
                <FriendArt species={state.petSpecies} color={state.petColor} mood="happy" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SPECIES_ORDER.map((species: PetSpecies) => {
                  const active = state.petSpecies === species;
                  return (
                    <button
                      key={species}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        playPop();
                        dispatch({ type: "setPetSpecies", species });
                      }}
                      className={`rounded-2xl px-3 py-3 text-sm font-bold ${
                        active ? "bg-[#62c46a] text-white ring-4 ring-[#cfe8a8]" : "bg-white text-[#2f4a32] ring-2 ring-[#d7e8c8]"
                      }`}
                    >
                      <span className="mr-1">{PET_SPECIES[species].emojiHint}</span>
                      {PET_SPECIES[species].label}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-2xl bg-white px-3 py-3 text-sm font-bold text-[#2f4a32] ring-2 ring-[#d7e8c8]"
                  onClick={() => dispatch({ type: "setOnboardStep", step: "city" })}
                >
                  ← Geri
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-2xl bg-[#2f4a32] px-3 py-3 text-sm font-bold text-white"
                  onClick={() => {
                    playPop();
                    dispatch({ type: "setOnboardStep", step: "color" });
                  }}
                >
                  Renk →
                </button>
              </div>
            </div>
          )}

          {state.onboardStep === "color" && (
            <div className="space-y-3">
              <p className="text-center text-sm font-bold text-[#2f4a32]">Rengini seç</p>
              <div className="mx-auto h-36 w-36">
                <FriendArt species={state.petSpecies} color={state.petColor} mood="happy" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_ORDER.map((color: PetColor) => {
                  const active = state.petColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      aria-label={PET_COLORS[color].label}
                      aria-pressed={active}
                      onClick={() => {
                        playPop();
                        dispatch({ type: "setPetColor", color });
                      }}
                      className={`grid place-items-center rounded-2xl py-3 ${
                        active ? "ring-4 ring-[#62c46a]" : "ring-2 ring-[#d7e8c8]"
                      }`}
                      style={{ background: PET_COLORS[color].swatch }}
                    >
                      <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-[#2f4a32]">
                        {PET_COLORS[color].label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#5d7a45]">İsmin (isteğe bağlı)</span>
                <input
                  type="text"
                  inputMode="text"
                  autoComplete="nickname"
                  value={state.playerName}
                  maxLength={16}
                  onChange={(event) => dispatch({ type: "setPlayerName", name: event.target.value })}
                  onFocus={(event) => event.currentTarget.select()}
                  className="w-full select-text rounded-2xl border-2 border-[#d7e8c8] bg-white px-3 py-2.5 text-sm font-semibold text-[#2f4a32] outline-none focus:border-[#62c46a]"
                  placeholder="Dostum"
                />
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-2xl bg-white px-3 py-3 text-sm font-bold text-[#2f4a32] ring-2 ring-[#d7e8c8]"
                  onClick={() => dispatch({ type: "setOnboardStep", step: "species" })}
                >
                  ← Geri
                </button>
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center gap-1 rounded-2xl bg-[#62c46a] px-3 py-3 text-sm font-bold text-white shadow-[0_4px_0_#3f9a48]"
                  onClick={() => {
                    playPop();
                    dispatch({ type: "completeOnboarding" });
                    speak(`Harika ${state.playerName}! ${CITIES[state.cityId].name} havasıyla oyuna başlıyoruz.`);
                  }}
                >
                  <Sparkles size={16} />
                  Oyuna gir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
