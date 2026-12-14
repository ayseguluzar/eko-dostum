import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, Check, CloudSun, Droplets, Home, Leaf, LogOut, MapPin, Recycle, Settings2, Star, Trophy, Wind, Zap } from "lucide-react";
import { activeFocusDay, activeTask, dayDone, daySkippable, gardenGuide, JOURNEY_DAYS, journeyProgress } from "../lib/days";
import { attention, growthStage, stageLabel } from "../lib/logic";
import { playBonk, playPop, speak } from "../lib/feedback";
import { PET_SPECIES } from "../lib/palette";
import { CITIES, liveWeatherBlurb, weatherTitle } from "../lib/weather";
import { useGame } from "../game/GameProvider";
import { CityPicker } from "./CityPicker";
import { Companion } from "./Companion";
import { HomeBridgeCard } from "./HomeBridgeCard";
import { MedalArt, PlantArt, SolarPanelArt, WateringCanArt } from "./art";
import type { SceneId } from "../types";

function LiveWeatherCard() {
  const { weather, state, dispatch, flags } = useGame();
  const city = CITIES[state.cityId];
  const live = state.weatherMode === "live";
  const loading = live && (state.weatherLoading || !state.liveWeather) && !state.weatherError;
  const failed = live && state.weatherError && !state.liveWeather;

  return (
    <section className="rounded-2xl bg-white p-3 shadow-sm ring-2 ring-[#b7d8f0]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[10px] font-bold tracking-[0.14em] text-[#3d6a80] uppercase">
            <MapPin size={12} />
            {live ? "Canlı şehir havası" : "Demo hava senaryosu"}
          </p>
          <p className="mt-0.5 text-base font-bold text-[#1e3a4a]">
            {loading ? "Hava yükleniyor…" : failed ? "Canlı veri alınamadı" : weatherTitle(weather)}
          </p>
          <div className="mt-2">
            <CityPicker
              value={state.cityId}
              variant="compact"
              onChange={(cityId) => {
                dispatch({ type: "setCity", cityId });
                speak(`${CITIES[cityId].name} seçildi. Canlı hava yükleniyor.`);
              }}
            />
          </div>
        </div>
        <div className="rounded-xl bg-[#e8f6ff] px-2.5 py-1.5 text-center">
          <p className="text-2xl font-bold tabular-nums leading-none text-[#1e3a4a]">
            {loading ? "…" : `${Math.round(weather.temperature)}°`}
          </p>
          <p className="text-[9px] font-bold text-[#3d6a80]">C</p>
        </div>
      </div>

      <p className="mt-2 text-xs leading-snug font-semibold text-[#2f4a5c]">
        {loading
          ? `${city.name} için Open-Meteo canlı verisi geliyor…`
          : liveWeatherBlurb(weather, city.name, {
              demo: !live,
              year: state.climateYear,
            })}
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6ff] px-2 py-1 text-[10px] font-bold text-[#2f4a5c]">
          <Wind size={11} /> {weather.windSpeed.toFixed(1)} m/s
        </span>
        {weather.humidity != null && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6ff] px-2 py-1 text-[10px] font-bold text-[#2f4a5c]">
            <Droplets size={11} /> Nem %{Math.round(weather.humidity)}
          </span>
        )}
        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6e4] px-2 py-1 text-[10px] font-bold text-[#3d5a40]">
          <CloudSun size={11} />{" "}
          {flags.sunny ? "Güneşli gökyüzü" : flags.rainy ? "Yağışlı" : flags.snow ? "Karlı" : flags.cloudy ? "Bulutlu" : "Değişken"}
        </span>
      </div>

      {!live && (
        <button
          type="button"
          className="mt-2 w-full rounded-xl bg-[#2f4a5c] px-3 py-2 text-xs font-bold text-white"
          onClick={() => {
            playPop();
            dispatch({ type: "setWeatherMode", mode: "live" });
          }}
        >
          {city.name} canlı havasına dön
        </button>
      )}
    </section>
  );
}

function SidePortal({
  label,
  scene,
  pulse,
  children,
}: {
  label: string;
  scene: SceneId;
  pulse: boolean;
  children: ReactNode;
}) {
  const { dispatch } = useGame();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        playPop();
        dispatch({ type: "setScene", scene });
      }}
      className={`grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#d7e8c8] bg-white text-[#3d5a40] shadow-[0_4px_0_rgba(90,120,60,0.12)] ${
        pulse ? "guide-tap" : ""
      }`}
    >
      {children}
    </button>
  );
}

function WateringCan({ large = false }: { large?: boolean }) {
  const { state, dispatch } = useGame();
  const onTask = activeFocusDay(state) === 3 && !state.loopFlags.watered;
  const needed = onTask && (state.careStep === "pick_can" || state.careStep === "water_plants");
  const size = large ? "h-16 w-16" : "h-12 w-12";
  return (
    <button
      type="button"
      aria-label="Sulama kabı"
      aria-pressed={state.canSelected}
      onClick={() => {
        if (!onTask) {
          playPop();
          dispatch({ type: "selectDay", day: 3 });
          return;
        }
        if (!needed && !state.canSelected) playBonk();
        else playPop();
        dispatch({ type: "toggleCan" });
      }}
      className={`relative grid place-items-center rounded-2xl border-2 border-[#b8e4f5] bg-[#eaf8ff] ${size} ${
        onTask && needed ? "guide-tap" : ""
      } ${state.canSelected && onTask ? "ring-4 ring-[#5ec8f0]" : ""} ${!onTask ? "opacity-45" : ""}`}
    >
      <WateringCanArt className={large ? "h-12 w-12" : "h-9 w-9"} />
    </button>
  );
}

function SolarButton({ large = false }: { large?: boolean }) {
  const { state, dispatch } = useGame();
  const onTask = activeFocusDay(state) === 4 && !state.loopFlags.solar;
  const size = large ? "h-16 w-16" : "h-12 w-12";
  return (
    <button
      type="button"
      aria-label={`Güneş paneli ${state.solarCharge}/3`}
      onClick={() => {
        if (!onTask) {
          playPop();
          dispatch({ type: "selectDay", day: 4 });
          return;
        }
        if (state.solarCharge < 3) playPop();
        else playBonk();
        dispatch({ type: "collectSolar" });
      }}
      className={`relative grid place-items-center rounded-2xl border-2 border-amber-200 bg-amber-50 ${size} ${
        onTask ? "guide-tap" : "opacity-45"
      } ${state.solarCharge >= 3 ? "ring-4 ring-amber-300" : ""}`}
    >
      <SolarPanelArt charge={state.solarCharge} className={large ? "h-12 w-12" : "h-9 w-9"} />
      <span className="absolute -right-1 -bottom-1 rounded-full bg-amber-400 px-1.5 text-[9px] font-bold text-amber-950">
        {Math.min(3, state.solarCharge)}/3
      </span>
    </button>
  );
}

function TaskTools() {
  const { state, dispatch } = useGame();
  const task = activeTask(state);
  const done = dayDone(task.id, state);
  const focus = attention(state);

  return (
    <section className="rounded-2xl bg-white p-3 shadow-sm ring-2 ring-[#cfe8a8]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold tracking-[0.14em] text-[#5d7a45] uppercase">Aktif araç</p>
        <p className="text-[11px] font-bold text-[#2f4a32]">
          Görev {task.id}/5 · {task.title}
        </p>
      </div>

      {/* Ana araç — güneş / sulama geçişi burada */}
      <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[#eef6e4] p-3">
        {task.tool === "water" && (
          <>
            <WateringCan large />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1e3a2a]">Sulama kabı</p>
              <p className="text-xs font-semibold leading-snug text-[#3d5a40]">
                {state.canSelected
                  ? "Kabın hazır — damlacıklı fidanlara dokun"
                  : "Önce kabı seç, sonra bahçedeki damlalara dokun"}
              </p>
            </div>
          </>
        )}
        {task.tool === "solar" && (
          <>
            <SolarButton large />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1e3a2a]">Güneş paneli</p>
              <p className="text-xs font-semibold leading-snug text-[#3d5a40]">
                Panele 3 kez dokun · şu an {state.solarCharge}/3
                {state.canSelected ? " (sulama bırakıldı)" : ""}
              </p>
            </div>
          </>
        )}
        {task.tool === "home" && (
          <>
            <SidePortal label="Evi kapat" scene="warmth" pulse={!done}>
              <Home size={28} strokeWidth={2.4} />
            </SidePortal>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1e3a2a]">Ev</p>
              <p className="text-xs font-semibold leading-snug text-[#3d5a40]">Pencere kapat → lamba söndür</p>
            </div>
          </>
        )}
        {task.tool === "pet" && (
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#1e3a2a]">Minik dost</p>
            <p className="text-xs font-semibold leading-snug text-[#3d5a40]">
              Yukarıdaki yuvarlak dosta dokun → uyusun (zzz)
            </p>
          </div>
        )}
        {task.tool === "waste" && (
          <>
            <SidePortal label="Sıfır atık" scene="waste" pulse={!done}>
              <Recycle size={28} strokeWidth={2.4} />
            </SidePortal>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1e3a2a]">Geri dönüşüm</p>
              <p className="text-xs font-semibold leading-snug text-[#3d5a40]">Küçük tabak + doğru kutular</p>
            </div>
          </>
        )}
      </div>

      <p className="mb-1.5 text-[10px] font-bold text-[#5d7a45]">Diğer araçlar · göreve geçmek için dokun</p>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <SidePortal
            label="Ev"
            scene="warmth"
            pulse={task.tool === "home" && focus.warmth}
          >
            <Home size={20} strokeWidth={2.4} />
          </SidePortal>
          <SidePortal label="Atık" scene="waste" pulse={task.tool === "waste"}>
            <Recycle size={20} strokeWidth={2.4} />
          </SidePortal>
        </div>
        <div className="flex gap-2">
          <SolarButton />
          <WateringCan />
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          className={`rounded-xl px-2 py-1.5 text-[11px] font-bold ${
            task.tool === "solar" ? "bg-amber-200 text-amber-950" : "bg-amber-50 text-amber-800"
          }`}
          onClick={() => {
            playPop();
            dispatch({ type: "selectDay", day: 4 });
            speak("Görev 4: Güneş paneli. Panele üç kez dokun.");
          }}
        >
          → Güneş görevi
        </button>
        <button
          type="button"
          className={`rounded-xl px-2 py-1.5 text-[11px] font-bold ${
            task.tool === "water" ? "bg-sky-200 text-sky-950" : "bg-sky-50 text-sky-800"
          }`}
          onClick={() => {
            playPop();
            dispatch({ type: "selectDay", day: 3 });
            speak("Görev 3: Sulama. Önce kabı seç, sonra fidanları sula.");
          }}
        >
          → Sulama görevi
        </button>
      </div>
    </section>
  );
}

function DayPlan() {
  const { state, dispatch } = useGame();
  const { current, day, doneCount, total, complete, loopLevel } = journeyProgress(state);
  const stage = growthStage(state.growthXp);
  const canSkip1 = daySkippable(1, state);

  return (
    <section className="rounded-2xl bg-white p-3 shadow-sm ring-2 ring-[#cfe8a8]">
      <div className="mb-2 flex items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-[#5d7a45] uppercase">
            Seviye {loopLevel} · Bugünün 5 görevi
          </p>
          <p className="text-sm font-bold text-[#2f4a32]">
            {complete ? "5 görev tamam!" : `Görev ${current}/5 · ${day.title}`}
          </p>
          <p className="text-[11px] font-semibold text-[#3d5a40]">
            Dostun: {stageLabel(stage)} · XP {state.growthXp}
          </p>
        </div>
        <p className="text-xs font-bold text-[#3d5a40]">
          {doneCount}/{total}
        </p>
      </div>

      <p className="mb-1.5 text-[10px] font-bold text-[#5d7a45]">Göreve dokunarak seç · araçlar otomatik değişir</p>
      <div className="mb-3 flex gap-1.5">
        {JOURNEY_DAYS.map((item) => {
          const done = dayDone(item.id, state);
          const active = !complete && item.id === current;
          return (
            <button
              key={item.id}
              type="button"
              title={item.title}
              aria-pressed={active}
              onClick={() => {
                playPop();
                if (done) {
                  speak(`Görev ${item.id} tamamlandı.`);
                  return;
                }
                dispatch({ type: "selectDay", day: item.id });
                speak(`Görev ${item.id}: ${item.steps[0]}`);
              }}
              className={`flex h-9 flex-1 flex-col items-center justify-center rounded-2xl text-[10px] font-bold transition ${
                done
                  ? "bg-[#62c46a] text-white"
                  : active
                    ? "bg-[#2f4a32] text-white ring-2 ring-[#cfe8a8] guide-tap"
                    : "bg-[#eef6e4] text-[#5d7a45] hover:bg-[#dff0c8]"
              }`}
            >
              {done ? <Check size={14} strokeWidth={3} /> : <span>{item.id}</span>}
            </button>
          );
        })}
      </div>

      {complete ? (
        <div className="rounded-xl bg-[#2f4a32] px-3 py-3 text-[#fffef8]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-[#b7d9a0] uppercase">
            <Trophy size={12} /> Seviye atlama
          </p>
          <p className="mt-1 text-sm font-bold">Bugünün 5 görevi bitti!</p>
          <p className="mt-1 text-xs leading-snug font-medium text-[#d7e8c8]">
            Sonraki seviyede 5 yeni görev açılır; dostun büyümeye devam eder.
          </p>
          <button
            type="button"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#62c46a] px-3 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#3f9a48]"
            onClick={() => {
              playPop();
              dispatch({ type: "advanceLevel" });
              speak(`Seviye ${loopLevel + 1}! Yeni 5 görev başladı.`);
            }}
          >
            Sonraki seviyeye geç
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <div className="space-y-2 rounded-xl bg-[#eef6e4] px-3 py-2.5">
          <p className="text-[10px] font-bold tracking-wide text-[#5d7a45] uppercase">Hedef</p>
          <p className="text-sm font-bold text-[#1e3a2a]">{day.goal}</p>
          <p className="text-xs leading-snug font-semibold text-[#3d5a40]">{day.why}</p>
          <ol className="mt-1 list-decimal space-y-1 pl-4 text-xs font-semibold text-[#2f4a32]">
            {day.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {canSkip1 && current === 1 && (
            <button
              type="button"
              className="mt-1 w-full rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#2f4a32] ring-2 ring-[#cfe8a8]"
              onClick={() => {
                playPop();
                dispatch({ type: "skipDay", day: 1 });
              }}
            >
              Hava soğuk değil → Görev 1’i atla
            </button>
          )}
          {current === 1 && !canSkip1 && (
            <button
              type="button"
              className="w-full rounded-xl bg-[#2f4a32] px-3 py-2 text-xs font-bold text-white"
              onClick={() => {
                playPop();
                dispatch({ type: "setScene", scene: "warmth" });
              }}
            >
              Eve git — görevi başlat
            </button>
          )}
          {current === 5 && (
            <button
              type="button"
              className="w-full rounded-xl bg-[#2f4a32] px-3 py-2 text-xs font-bold text-white"
              onClick={() => {
                playPop();
                dispatch({ type: "setScene", scene: "waste" });
              }}
            >
              Geri dönüşüm sahnesine git
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function MiniGarden() {
  const { state, dispatch } = useGame();
  const focusWater = state.careStep === "water_plants";
  const guide = gardenGuide(state);
  const day3 = activeFocusDay(state) === 3;

  return (
    <section className="rounded-2xl bg-white p-3 shadow-sm ring-2 ring-[#cfe8a8]">
      <div className="mb-2">
        <p className="text-[10px] font-bold tracking-[0.14em] text-[#5d7a45] uppercase">Görev 3 · Sanal bahçe</p>
        <p className="text-sm font-bold text-[#2f4a32]">{guide.headline}</p>
        <p className={`mt-1 text-xs leading-snug font-semibold ${day3 ? "text-[#1e3a2a]" : "text-[#3d5a40]"}`}>
          {guide.tip}
        </p>
      </div>

      <div
        className={`garden-bed relative overflow-hidden rounded-[1.2rem] border-4 border-[#8b5a2b] p-2 ${
          day3 ? "guide-tap" : ""
        }`}
      >
        {state.waterSavingMedal && (
          <div className="absolute top-1 right-1 z-20 scale-75" aria-label="Su Tasarrufu madalyası">
            <MedalArt className="h-12 w-12" />
          </div>
        )}
        <div className="grid grid-cols-3 gap-1.5">
          {state.plots.map((plot, index) => {
            const thirsty = plot === "thirsty";
            return (
              <button
                key={index}
                type="button"
                aria-label={thirsty ? "Susayan bitkiyi sula" : plot === "lush" ? "Büyümüş fidan" : "Fidan"}
                onClick={() => {
                  if (thirsty && state.canSelected) playPop();
                  else if (thirsty) playBonk();
                  dispatch({ type: "touchPlot", index });
                }}
                className={`relative aspect-square rounded-xl bg-[#6b4423] ${
                  thirsty && focusWater && state.canSelected ? "guide-tap" : ""
                }`}
              >
                <PlantArt plot={plot} className="absolute inset-0 h-full w-full" />
                {thirsty && (
                  <span className="need-drop absolute -top-1 left-1/2 z-10 grid h-6 w-6 -translate-x-1/2 place-items-center rounded-full bg-white shadow">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                      <path d="M12 3c4 5 7 8 7 12a7 7 0 1 1-14 0c0-4 3-7 7-12z" fill="#5ec8f0" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold text-[#5d7a45]">Damla = susadı · Yeşil uzun = büyüdü</p>
        <WateringCan />
      </div>
    </section>
  );
}

export function HomeScene() {
  const { state, health, dispatch } = useGame();
  const pad = state.demoOpen ? "pt-[min(52svh,28rem)]" : "pt-14";
  const stage = growthStage(state.growthXp);
  const petName = state.playerName.trim() || "Dostum";
  const species = PET_SPECIES[state.petSpecies].label;

  return (
    <div className={`h-full min-h-0 overflow-y-auto px-3 pb-28 ${pad}`}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-3 py-2">
        {/* Üst şerit */}
        <header className="flex items-start justify-between gap-2">
          <div className="rounded-2xl bg-white/95 px-3 py-2 shadow-sm ring-1 ring-[#cfe8a8]">
            <p className="text-[10px] font-bold tracking-[0.14em] text-[#5d7a45] uppercase">Eko-Dostum</p>
            <p className="text-sm font-bold text-[#2f4a32]">{CITIES[state.cityId].name}</p>
          </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Kişiselleştirmeyi aç"
                  className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#3d5a40] shadow-sm"
                  onClick={() => {
                    playPop();
                    dispatch({ type: "reopenOnboarding" });
                  }}
                >
                  <Settings2 size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Çıkış yap"
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-rose-100 px-2.5 text-[11px] font-bold text-rose-700 shadow-sm"
                  onClick={() => {
                    playPop();
                    dispatch({ type: "exitToWelcome" });
                  }}
                >
                  <LogOut size={14} />
                  Çıkış
                </button>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#8a6d1d] shadow-sm">
                <Star className="fill-[#ffd166] text-[#f0b429]" size={14} />
                {Math.min(100, state.growthXp + state.homeBonusPoints)}
              </div>
            </div>
          </header>

          {/* Bugün burada hava */}
          <LiveWeatherCard />

          {/* Amaç */}
        <section className="rounded-2xl bg-[#2f4a32] px-4 py-3 text-[#fffef8] shadow-md">
          <p className="text-[10px] font-bold tracking-[0.16em] text-[#b7d9a0] uppercase">Oyunun amacı</p>
          <p className="mt-1 text-base font-bold leading-snug">
            Minik dostunu ve iklim balonunu güçlendir
          </p>
          <p className="mt-1 text-xs leading-snug font-medium text-[#d7e8c8]">
            Her seviyede bugünün 5 görevi var: ev, uyku, sulama, güneş, geri dönüşüm. Görevleri bitir →
            seviye atla → dostun büyür.
          </p>
        </section>

        {/* Minik dost — önde, net */}
        <section className="relative z-10 flex flex-col items-center rounded-2xl bg-white px-4 pt-4 pb-3 shadow-sm ring-2 ring-[#cfe8a8]">
          <p className="text-[10px] font-bold tracking-[0.14em] text-[#5d7a45] uppercase">Minik dostun</p>
          <p className="text-lg font-bold text-[#2f4a32]">
            {petName} · {species}
          </p>
          <p className="mb-3 text-xs font-semibold text-[#3d5a40]">{stageLabel(stage)} · iklim balonu</p>

          <Companion size="hero" interactive />

          <div className="mt-3 flex w-full gap-2">
            <div className="min-w-0 flex-1 rounded-xl bg-[#e8f6ff] px-2.5 py-1.5">
              <p className="flex items-center gap-1 text-[10px] font-bold text-[#3d6a80] uppercase">
                <Zap size={11} /> Enerji
              </p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-[#5ec8f0]" style={{ width: `${state.energy}%` }} />
              </div>
            </div>
            <div className="min-w-0 flex-1 rounded-xl bg-[#eef6e4] px-2.5 py-1.5">
              <p className="flex items-center gap-1 text-[10px] font-bold text-[#5d7a45] uppercase">
                <Leaf size={11} /> İklim
              </p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-[#62c46a]" style={{ width: `${health}%` }} />
              </div>
            </div>
          </div>

          {!state.sleeping && (
            <p className="mt-2 text-xs font-bold text-[#2f4a32]">
              {state.focusDay === 2 || !state.loopFlags.rested
                ? "Dostuna dokun → uyusun"
                : "Dostuna dokun → uyut / uyandır"}
            </p>
          )}
          {state.sleeping && (
            <p className="mt-2 animate-pulse text-sm font-bold text-sky-700">zzz Uyuyor… dokunarak uyandır</p>
          )}
        </section>

        {/* Evde uygula — akış içinde, ekranı örtmez */}
        <HomeBridgeCard inline />

        {/* Bugünün 5 görevi */}
        <DayPlan />

        {/* Aktif araç — güneş / sulama net geçiş */}
        <TaskTools />

        {/* Bahçe */}
        <MiniGarden />

        {/* Demo / iklim sorunu */}
        <div className="flex items-center justify-between gap-2 pb-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-full border-2 border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700"
            onClick={() => {
              playPop();
              dispatch({ type: "injectClimateProblem" });
            }}
          >
            <AlertTriangle size={14} />
            İklim sorunu ekle
          </button>
          {state.activeProblem && (
            <p className="text-[11px] font-bold text-rose-700">
              {state.activeProblem === "heat_loss"
                ? "Aktif: ısı kaybı"
                : state.activeProblem === "drought"
                  ? "Aktif: kuraklık — fidanlar susadı"
                  : "Aktif: atık yığını"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
