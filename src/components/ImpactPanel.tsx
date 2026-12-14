import { BarChart3, Droplets, Leaf, Mic2, X, Zap } from "lucide-react";
import { useGame } from "../game/GameProvider";
import { speak } from "../lib/feedback";
import { cityImpactLabel } from "../lib/impact";
import { generateScenarioNote, JURY_GREETING } from "../lib/mission";
import { CITIES } from "../lib/weather";

function BalloonMeter({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-2xl bg-[#eef6e4] p-3 ring-1 ring-[#cfe8a8]">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#2f4a32]">
        <span>{label}</span>
        <span className="tabular-nums font-bold text-[#1e3a2a]">{value}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${value}%`, background: tone }} />
      </div>
    </div>
  );
}

function RiskChip({ title, detail, severity }: { title: string; detail: string; severity: string }) {
  const color =
    severity === "high"
      ? "border-rose-300 bg-rose-50 text-rose-900"
      : severity === "medium"
        ? "border-amber-300 bg-amber-50 text-amber-950"
        : "border-emerald-300 bg-emerald-50 text-emerald-950";
  return (
    <div className={`rounded-2xl border px-3 py-2 ${color}`}>
      <p className="text-xs font-bold tracking-wide uppercase">{title}</p>
      <p className="mt-1 text-xs leading-snug opacity-90">{detail}</p>
    </div>
  );
}

export function ImpactPanel() {
  const { state, dispatch, weather, risks, impact, mission } = useGame();
  if (!state.impactPanelOpen) return null;

  function greetJury() {
    if (!state.juryGreeted) dispatch({ type: "markJuryGreeted" });
    speak(`${JURY_GREETING} ${mission}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e3a2a]/45 p-3 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-label="COP31 Veri ve Etki Paneli"
        className="max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] bg-[#fffef8] p-4 text-[#2f4a32] shadow-2xl ring-2 ring-[#cfe8a8]"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#0f766e] uppercase">
              COP31 Antalya · UNFCCC ACE
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#1e3a2a]">Veri & Etki Paneli</h2>
            <p className="mt-1 text-xs font-semibold text-[#5d7a45]">
              {CITIES[state.cityId].name} · hiper-yerel Open-Meteo · {state.climateYear}
            </p>
          </div>
          <button
            type="button"
            aria-label="Paneli kapat"
            className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f0dc] text-[#2f4a32]"
            onClick={() => dispatch({ type: "toggleImpactPanel" })}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-3 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-[#eef6e4] p-3 ring-1 ring-[#cfe8a8]">
            <Leaf className="mb-1 text-emerald-700" size={16} />
            <p className="text-[10px] font-bold text-[#5d7a45] uppercase">Önlenen CO₂</p>
            <p className="text-lg font-bold tabular-nums text-[#1e3a2a]">{impact.co2Grams}g</p>
          </div>
          <div className="rounded-2xl bg-[#e8f6ff] p-3 ring-1 ring-[#b7d8f0]">
            <Droplets className="mb-1 text-sky-700" size={16} />
            <p className="text-[10px] font-bold text-[#3d6a80] uppercase">Su tasarrufu</p>
            <p className="text-lg font-bold tabular-nums text-[#1e3a4a]">{impact.waterLiters}L</p>
          </div>
          <div className="rounded-2xl bg-[#fff6e0] p-3 ring-1 ring-[#f0d48a]">
            <Zap className="mb-1 text-amber-700" size={16} />
            <p className="text-[10px] font-bold text-[#8a6d1d] uppercase">Enerji</p>
            <p className="text-lg font-bold tabular-nums text-[#5a4208]">{impact.energyKwh} kWh</p>
          </div>
        </div>

        <div className="mb-3 rounded-2xl bg-[#e0f7f4] p-3 ring-1 ring-[#9ad9d0]">
          <p className="mb-1 flex items-center gap-1 text-[10px] font-bold tracking-wide text-[#0f766e] uppercase">
            <BarChart3 size={12} /> Canlı iklim okuması
          </p>
          <p className="text-sm font-semibold text-[#1e3a2a]">
            {weather.temperature.toFixed(1)}°C · yağış {weather.precipitation.toFixed(1)} mm · rüzgar{" "}
            {weather.windSpeed.toFixed(1)} m/s
          </p>
          <p className="mt-1 text-xs font-medium text-[#3d5a40]">
            {generateScenarioNote(state.climateYear, weather.temperature)}
          </p>
          <p className="mt-2 text-xs leading-snug font-medium text-[#2f4a32]">
            <span className="font-bold">AI görev: </span>
            {mission}
          </p>
        </div>

        <p className="mb-2 text-[10px] font-bold tracking-wide text-[#5d7a45] uppercase">İklim risk analizi</p>
        <div className="mb-3 space-y-2">
          {risks.map((risk) => (
            <RiskChip key={risk.id} title={risk.title} detail={risk.detail} severity={risk.severity} />
          ))}
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-[#eef6e4] p-3 ring-1 ring-[#cfe8a8]">
            <p className="text-[10px] font-bold text-[#5d7a45] uppercase">Eko-Skor (PEB)</p>
            <p className="text-xl font-bold tabular-nums text-emerald-800">{impact.ecoScore}</p>
          </div>
          <div className="rounded-2xl bg-[#e8f6ff] p-3 ring-1 ring-[#b7d8f0]">
            <p className="text-[10px] font-bold text-[#3d6a80] uppercase">Mahalle mikro-eylem</p>
            <p className="text-xl font-bold tabular-nums text-sky-800">{impact.microActions}</p>
          </div>
        </div>

        <p className="mb-2 text-[10px] font-bold tracking-wide text-[#5d7a45] uppercase">
          E3G · Engage · Empower · Educate
        </p>
        <div className="mb-3 grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold">
          <div className="rounded-xl bg-[#e8f6d8] px-2 py-2 text-[#2f4a32]">
            Engage
            <br />
            Sanal bahçe
          </div>
          <div className="rounded-xl bg-[#fff0d0] px-2 py-2 text-[#5a4208]">
            Empower
            <br />
            Ev içi eylem
          </div>
          <div className="rounded-xl bg-[#e0f0ff] px-2 py-2 text-[#1e3a4a]">
            Educate
            <br />
            İklim balonu
          </div>
        </div>

        <p className="mb-2 text-[10px] font-bold tracking-wide text-[#5d7a45] uppercase">
          Kolektif balon · Erzurum → İstanbul ölçek
        </p>
        <div className="space-y-2">
          <BalloonMeter label="Bireysel İklim Balonu" value={impact.individualBalloon} tone="#14b8a6" />
          <BalloonMeter label="Sınıf Balonu (24 çocuk / kreş)" value={impact.classBalloon} tone="#3b82f6" />
          <BalloonMeter label={cityImpactLabel(state.cityId)} value={impact.cityBalloon} tone="#eab308" />
        </div>

        <button
          type="button"
          onClick={greetJury}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#62c46a] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_#3f9a48]"
        >
          <Mic2 size={18} />
          Jüriyi Sesli Selamla
        </button>

        <p className="mt-3 text-[11px] leading-relaxed font-medium text-[#5d7a45]">
          COP31 Edition: önlenen CO₂, su ve enerji tasarrufu tamamlanan görevlerden hesaplanır. Sınıf ve
          şehir balonları ölçeklenebilirlik simülasyonudur.
        </p>
      </div>
    </div>
  );
}
