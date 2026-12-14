import { FriendArt } from "./FriendArt";
import { growthStage, stageScale } from "../lib/logic";
import { useGame } from "../game/GameProvider";

type Mood = "ok" | "happy" | "cold" | "hot";

export function EcoFriend({
  mood,
  shiver,
  sleeping = false,
}: {
  mood: Mood;
  shiver: boolean;
  sweat: boolean;
  sleeping?: boolean;
}) {
  const { state } = useGame();
  const stage = growthStage(state.growthXp);
  const scale = stageScale(stage);
  const motion = sleeping ? "" : shiver ? "animate-shiver" : mood === "happy" ? "animate-hop" : "animate-breathe";

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className={`h-full w-full origin-center ${motion}`} style={{ transform: `scale(${scale})` }}>
        <FriendArt
          species={state.petSpecies}
          color={state.petColor}
          mood={sleeping ? "ok" : mood}
          sleeping={sleeping}
          className="h-full w-full drop-shadow-md"
        />
      </div>
      {sleeping && (
        <div className="zzz pointer-events-none absolute top-1 right-2 text-sm font-bold text-sky-700/80">
          zzz
        </div>
      )}
    </div>
  );
}
