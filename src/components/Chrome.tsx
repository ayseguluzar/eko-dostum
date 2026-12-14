import { BarChart3, ChevronLeft, Mic2, Volume2 } from "lucide-react";
import { useGame } from "../game/GameProvider";
import { speak } from "../lib/feedback";
import { JURY_GREETING } from "../lib/mission";

export function SpeakButton() {
  const { hint } = useGame();
  return (
    <button
      type="button"
      className="animate-speaker fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 grid h-14 w-14 place-items-center rounded-full border-2 border-[#f0c24d] bg-[#ffd166] text-[#3d4f2f] shadow-[0_6px_0_#e0a100] active:translate-y-1 active:shadow-[0_3px_0_#e0a100]"
      aria-label="Sesli yönlendirmeyi tekrar dinle"
      onClick={() => speak(hint)}
    >
      <Volume2 size={28} strokeWidth={2.4} />
    </button>
  );
}

export function BackButton() {
  const { dispatch } = useGame();
  return (
    <button
      type="button"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-30 grid h-14 w-14 place-items-center rounded-full bg-white text-slate-800 shadow-[0_6px_0_#d7e2ea] active:translate-y-1 active:shadow-[0_3px_0_#d7e2ea]"
      aria-label="Ana sahneye dön"
      onClick={() => dispatch({ type: "setScene", scene: "home" })}
    >
      <ChevronLeft size={32} strokeWidth={2.6} />
    </button>
  );
}

/** Jüri araçları — sağ altta kompakt, ana içeriğin üstüne binmesin */
export function Cop31Toolbar() {
  const { state, dispatch, mission } = useGame();

  return (
    <div className="fixed bottom-[5.5rem] left-3 z-30 flex flex-col gap-1.5">
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-[#0f766e] uppercase shadow-md ring-1 ring-[#9ad9d0]"
        aria-label="COP31 Veri ve Etki Panelini aç"
        onClick={() => dispatch({ type: "toggleImpactPanel" })}
      >
        <BarChart3 size={12} />
        COP31
      </button>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-[#fffef8] uppercase shadow-md"
        aria-label="Jüriyi selamla"
        onClick={() => {
          if (!state.juryGreeted) dispatch({ type: "markJuryGreeted" });
          speak(`${JURY_GREETING} ${mission}`);
        }}
      >
        <Mic2 size={12} />
        Jüri
      </button>
    </div>
  );
}
