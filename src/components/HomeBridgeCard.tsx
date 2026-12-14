import { Home, Sparkles, X } from "lucide-react";
import { playPop } from "../lib/feedback";
import { useGame } from "../game/GameProvider";

/** ACE: görsel → evde fiziksel eylem → dijital ödül (akış içi, sabit overlay değil) */
export function HomeBridgeCard({ inline = false }: { inline?: boolean }) {
  const { state, dispatch } = useGame();
  const bridge = state.homeBridge;
  if (!bridge || bridge.claimed) return null;
  if (!inline && state.scene !== "home") return null;

  return (
    <section className="rounded-2xl bg-[#fffef8] p-3 shadow-sm ring-2 ring-[#cfe8a8]">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e8f6d8] text-[#3d5a40]">
            <Home size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-wide text-[#6a8f4e] uppercase">Evde uygula · ACE</p>
            <p className="truncate text-sm font-bold text-[#2f4a32]">{bridge.title}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Kartı kapat"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eef6e4] text-[#5d7a45]"
          onClick={() => {
            playPop();
            dispatch({ type: "dismissHomeBridge" });
          }}
        >
          <X size={14} />
        </button>
      </div>

      <p className="mb-3 text-xs leading-snug font-semibold text-[#3d4f2f]">{bridge.prompt}</p>

      <div className="flex gap-2">
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#62c46a] px-3 py-2.5 text-xs font-bold text-white shadow-[0_3px_0_#3f9a48]"
          onClick={() => {
            playPop();
            dispatch({ type: "claimHomeBridge" });
          }}
        >
          <Sparkles size={14} />
          Evde yaptım (+20)
        </button>
        <button
          type="button"
          className="rounded-2xl bg-white px-3 py-2.5 text-xs font-bold text-[#5d7a45] ring-2 ring-[#d7e8c8]"
          onClick={() => {
            playPop();
            dispatch({ type: "dismissHomeBridge" });
          }}
        >
          Sonra
        </button>
      </div>
    </section>
  );
}
