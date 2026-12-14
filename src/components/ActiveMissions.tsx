import { Droplets, Recycle, Sun, Trees } from "lucide-react";
import { playBonk, playPop } from "../lib/feedback";
import { gardenDone, wasteDone, warmthDone } from "../lib/logic";
import { useGame } from "../game/GameProvider";

/** Sunumdaki okuma-yazmasız ikon görev şeridi */
export function ActiveMissions() {
  const { state, dispatch, flags } = useGame();
  const rainDone = flags.rainy ? state.waterSavingMedal || gardenDone(state) : gardenDone(state);
  const solarDone = state.solarCharge >= 3;
  const waste = wasteDone(state);
  const cozy = warmthDone(state);

  return (
    <div className="rounded-2xl border-2 border-[#d7e8c8] bg-[#fffef8]/95 p-2 shadow-sm">
      <p className="mb-1.5 px-1 text-[10px] font-bold tracking-wider text-[#5d7a45] uppercase">
        Aktif görevler · sadece ikon
      </p>
      <div className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          aria-label="Su görevi"
          onClick={() => {
            if (flags.rainy) playPop();
            else if (flags.drought) {
              playPop();
              dispatch({ type: "toggleCan" });
            } else playBonk();
          }}
          className={`grid aspect-square place-items-center rounded-2xl ${
            rainDone ? "bg-sky-100 ring-2 ring-sky-300" : flags.rainy || flags.drought ? "guide-tap bg-sky-50" : "bg-slate-50 opacity-60"
          }`}
        >
          <Droplets className={rainDone ? "text-sky-600" : "text-sky-400"} size={26} />
        </button>
        <button
          type="button"
          aria-label="Güneş enerjisi"
          onClick={() => {
            if (!flags.rainy && state.solarCharge < 3) {
              playPop();
              dispatch({ type: "collectSolar" });
            } else if (state.solarCharge >= 3) playBonk();
            else {
              playBonk();
              dispatch({ type: "collectSolar" });
            }
          }}
          className={`grid aspect-square place-items-center rounded-2xl ${
            solarDone ? "bg-amber-100 ring-2 ring-amber-300" : state.careStep === "collect_solar" ? "guide-tap bg-amber-50" : "bg-slate-50 opacity-60"
          }`}
        >
          <Sun className={solarDone ? "text-amber-500" : "text-amber-400"} size={26} />
        </button>
        <button
          type="button"
          aria-label="Sıfır atık"
          onClick={() => {
            playPop();
            dispatch({ type: "setScene", scene: "waste" });
          }}
          className={`grid aspect-square place-items-center rounded-2xl ${
            waste ? "bg-emerald-100 ring-2 ring-emerald-300" : "bg-emerald-50"
          }`}
        >
          <Recycle className="text-emerald-600" size={26} />
        </button>
        <button
          type="button"
          aria-label="Ev ve yeşil alan"
          onClick={() => {
            playPop();
            if (flags.cold && !cozy) dispatch({ type: "setScene", scene: "warmth" });
            else dispatch({ type: "setScene", scene: "home" });
          }}
          className={`grid aspect-square place-items-center rounded-2xl ${
            cozy || gardenDone(state) ? "bg-lime-100 ring-2 ring-lime-300" : flags.cold ? "guide-tap bg-lime-50" : "bg-slate-50"
          }`}
        >
          <Trees className="text-lime-700" size={26} />
        </button>
      </div>
    </div>
  );
}
