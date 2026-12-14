import { useRef, useState } from "react";
import { playBonk, playPop } from "../lib/feedback";
import { useGame } from "../game/GameProvider";
import { Companion } from "./Companion";
import { BinArt, PlateArt, TrashArt } from "./art";
import type { TrashId } from "../types";

const TRASH: TrashId[] = ["paper", "plastic", "apple"];

export function WasteScene() {
  const { state, dispatch } = useGame();
  const [held, setHeld] = useState<TrashId | null>(null);
  const [ghost, setGhost] = useState<{ id: TrashId; x: number; y: number } | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const pad = state.demoOpen ? "pt-28" : "pt-6";

  function place(id: TrashId, bin: TrashId | null) {
    if (!bin) {
      setHeld(id);
      return;
    }
    if (bin === id) {
      playPop();
      setHeld(null);
    } else {
      playBonk();
      setHeld(id);
    }
    dispatch({ type: "sortTrash", id, bin });
  }

  function binAt(x: number, y: number): TrashId | null {
    const element = document.elementFromPoint(x, y);
    const value = element?.closest("[data-bin]")?.getAttribute("data-bin");
    if (value === "paper" || value === "plastic" || value === "apple") return value;
    return null;
  }

  const stepText =
    state.careStep === "pick_portion"
      ? "Komut: Küçük, yeterli tabağı seç (israf olmasın)"
      : state.careStep === "sort_trash"
        ? "Komut: Çöpleri doğru kutuya ayır (geri dönüşüm)"
        : "Yiyecek ve çöp ile doğayı koru";

  return (
    <div className={`flex h-full flex-col px-3 pb-28 ${pad}`}>
      <div className="mb-2 rounded-2xl border-2 border-[#d7e8c8] bg-[#fffef8] px-3 py-2 text-center text-sm font-bold text-[#2f4a32]">
        {stepText}
      </div>
      <div className="flex items-end justify-center gap-2">
        <button
          type="button"
          aria-label="Çok dolu tabak"
          onClick={() => {
            playBonk();
            dispatch({ type: "choosePortion", size: "big" });
          }}
          className={`h-36 w-36 ${state.portion === "right" ? "opacity-40" : "guide-tap rounded-full"}`}
        >
          <PlateArt big className="h-full w-full drop-shadow-md" />
        </button>
        <Companion size="room" />
        <button
          type="button"
          aria-label="Yeterli küçük tabak"
          onClick={() => {
            if (state.portion === "right") return;
            playPop();
            dispatch({ type: "choosePortion", size: "right" });
          }}
          className={`h-32 w-32 rounded-full ${state.portion === "right" ? "ring-8 ring-emerald-300" : ""}`}
        >
          <PlateArt big={false} className="h-full w-full drop-shadow-md" />
        </button>
      </div>

      <div className="mt-3 flex justify-center gap-4">
        {TRASH.map((id) => {
          if (state.sorted[id]) return <div key={id} className="h-20 w-20" />;
          return (
            <button
              key={id}
              type="button"
              aria-label={id === "paper" ? "Kâğıt" : id === "plastic" ? "Plastik şişe" : "Elma koçanı"}
              aria-pressed={held === id}
              className={`grid h-20 w-20 place-items-center touch-none rounded-2xl border-2 border-[#d7e8c8] bg-[#fffef8]/90 ${
                held === id ? "scale-110" : ""
              }`}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                start.current = { x: event.clientX, y: event.clientY };
                setGhost({ id, x: event.clientX, y: event.clientY });
              }}
              onPointerMove={(event) => {
                if (ghost?.id === id) setGhost({ id, x: event.clientX, y: event.clientY });
              }}
              onPointerUp={(event) => {
                const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 12;
                const bin = binAt(event.clientX, event.clientY);
                if (moved) place(id, bin);
                else setHeld(id);
                setGhost(null);
              }}
            >
              <TrashArt id={id} />
            </button>
          );
        })}
      </div>

      <div className="mt-auto grid grid-cols-3 gap-3">
        {TRASH.map((id) => (
          <button
            key={id}
            type="button"
            data-bin={id}
            aria-label={id === "paper" ? "Kâğıt kutusu" : id === "plastic" ? "Plastik kutusu" : "Elma kutusu"}
            onClick={() => {
              if (!held) return;
              place(held, id);
            }}
            className="relative grid h-36 place-items-center"
          >
            <BinArt id={id} className="pointer-events-none h-full w-full drop-shadow-md" />
            {state.sorted[id] && (
              <TrashArt id={id} className="pointer-events-none absolute top-1 h-12 w-12" />
            )}
          </button>
        ))}
      </div>

      {ghost && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
          style={{ left: ghost.x, top: ghost.y }}
        >
          <TrashArt id={ghost.id} />
        </div>
      )}
    </div>
  );
}
