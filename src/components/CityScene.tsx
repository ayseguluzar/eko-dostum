import { playPop } from "../lib/feedback";
import { useGame } from "../game/GameProvider";
import { Companion } from "./Companion";

/** Eski mahalle sahnesi — bahçe ana sahneye taşındı; burası yedek kısayol. */
export function CityScene() {
  const { dispatch, state } = useGame();
  const pad = state.demoOpen ? "pt-28" : "pt-6";
  return (
    <div className={`flex h-full flex-col items-center justify-center gap-4 px-4 pb-28 ${pad}`}>
      <Companion size="room" />
      <p className="max-w-sm text-center text-base font-semibold text-slate-800">
        Fideler artık Sanal Bahçe’de. Ana sahneye dönüp yağmur ve güneşle bahçeyi dene.
      </p>
      <button
        type="button"
        className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-md"
        onClick={() => {
          playPop();
          dispatch({ type: "setScene", scene: "home" });
        }}
      >
        Sanal Bahçe’ye git
      </button>
    </div>
  );
}
