import { playPop } from "../lib/feedback";
import { useGame } from "../game/GameProvider";
import { Companion } from "./Companion";
import { LampArt, WindowArt } from "./art";
import { windowsDone } from "../lib/logic";

function WindowButton({ index }: { index: 0 | 1 }) {
  const { state, dispatch } = useGame();
  const closed = state.windowsClosed[index];
  const focus = state.careStep === "close_windows" && !closed;
  return (
    <button
      type="button"
      aria-label={closed ? "Pencere kapalı" : "Pencereyi kapat"}
      aria-pressed={closed}
      onClick={() => {
        if (closed) return;
        playPop();
        dispatch({ type: "closeWindow", index });
      }}
      className={`h-40 w-32 ${focus ? "guide-tap rounded-2xl" : ""}`}
    >
      <WindowArt closed={closed} className="h-full w-full drop-shadow-md" />
    </button>
  );
}

function LampButton({ index }: { index: 0 | 1 }) {
  const { state, dispatch } = useGame();
  const off = state.lightsOff[index];
  const unlocked = windowsDone(state);
  const focus = state.careStep === "turn_lights" && unlocked && !off;
  return (
    <button
      type="button"
      aria-label={off ? "Lamba kapalı" : "Lambayı kapat"}
      aria-pressed={off}
      onClick={() => {
        if (off) return;
        playPop();
        dispatch({ type: "turnOffLight", index });
      }}
      className={`h-32 w-24 transition-opacity ${unlocked ? "" : "opacity-45"} ${focus ? "guide-tap rounded-2xl" : ""}`}
    >
      <LampArt off={off} className="h-full w-full drop-shadow-md" />
    </button>
  );
}

export function WarmthScene() {
  const { state } = useGame();
  const cozy = state.windowsClosed.every(Boolean) && state.lightsOff.every(Boolean);
  const pad = state.demoOpen ? "pt-28" : "pt-6";
  const stepText =
    state.careStep === "close_windows"
      ? "1. Komut: Pencereleri kapat"
      : state.careStep === "turn_lights"
        ? "2. Komut: Lambaları kapat"
        : cozy
          ? "Ev kapalı — ana sahneye dönüp uyut"
          : "Evi kapat, ısıyı koru";

  return (
    <div className={`flex h-full px-3 pb-28 ${pad}`}>
      <div
        className="relative mx-auto flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-[2.4rem] border-4 border-[#d4a574] shadow-xl"
        style={{
          background: cozy
            ? "linear-gradient(180deg, #ffe9c2 0%, #f6d7a8 45%, #e8b87a 100%)"
            : "linear-gradient(180deg, #f0d2a8 0%, #e8c090 50%, #d9a86e 100%)",
        }}
      >
        <div className="mx-3 mt-3 rounded-2xl bg-[#fffef8]/90 px-3 py-2 text-center text-sm font-bold text-[#5a3d22]">
          {stepText}
        </div>
        <div className="flex items-start justify-around px-4 pt-3">
          <WindowButton index={0} />
          <WindowButton index={1} />
        </div>
        <div className="flex justify-around">
          <LampButton index={0} />
          <LampButton index={1} />
        </div>
        <div
          className="relative mt-auto h-[38%] rounded-t-[46%]"
          style={{
            background: cozy
              ? "radial-gradient(circle at 50% 20%, #ffe08a, #e7b56a 55%)"
              : "#e7b56a",
          }}
        >
          <div className="absolute inset-x-0 bottom-2 flex justify-center">
            <Companion size="room" />
          </div>
        </div>
      </div>
    </div>
  );
}
