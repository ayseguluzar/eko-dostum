import confetti from "canvas-confetti";
import { useEffect } from "react";
import { useGame } from "../game/GameProvider";

export function RewardBurst() {
  const { state, dispatch } = useGame();

  useEffect(() => {
    if (!state.reward) return;
    void confetti({
      particleCount: 110,
      spread: 70,
      origin: { y: 0.55 },
      colors: ["#ff8fab", "#ffd166", "#8ce99a", "#74c0fc", "#b197fc", "#ff922b"],
    });
    const timer = window.setTimeout(() => dispatch({ type: "clearReward" }), 3200);
    return () => window.clearTimeout(timer);
  }, [state.reward, dispatch]);

  if (!state.reward) return null;

  const levelUp = state.reward.message.toLocaleLowerCase("tr").includes("seviye");

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-4" aria-live="polite">
      <div className="max-w-sm rounded-[1.5rem] bg-[#fffef8] px-4 py-4 text-center shadow-2xl ring-4 ring-[#cfe8a8]">
        <p className="text-5xl leading-none">{levelUp ? "⭐" : state.reward.message.includes("Su Tasarrufu") ? "🏅" : "💚"}</p>
        <p className="mt-3 text-sm font-bold leading-snug text-[#2f4a32]">{state.reward.message}</p>
      </div>
    </div>
  );
}
