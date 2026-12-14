import { playPop } from "../lib/feedback";
import { growthStage, stageLabel, treesDone, warmthDone } from "../lib/logic";
import { PET_SPECIES } from "../lib/palette";
import { useGame } from "../game/GameProvider";
import { ClimateBubble } from "./ClimateBubble";
import { EcoFriend } from "./EcoFriend";

export function Companion({
  size = "hero",
  interactive = false,
}: {
  size?: "hero" | "room";
  interactive?: boolean;
  /** @deprecated nameplate is handled by HomeScene */
  showNameplate?: boolean;
}) {
  const { health, flags, state, dispatch } = useGame();
  const houseWarm = warmthDone(state);
  const gardenCool = treesDone(state);
  const shiver = !state.sleeping && flags.cold && !houseWarm && health < 82;
  const sweat = !state.sleeping && flags.hot && !gardenCool && health < 82;
  const mood = state.sleeping
    ? "ok"
    : health >= 74
      ? "happy"
      : shiver
        ? "cold"
        : sweat
          ? "hot"
          : "ok";
  const width = size === "hero" ? "w-[150px]" : "w-[100px]";
  const stage = growthStage(state.growthXp);
  const sleepCue =
    !state.sleeping && (state.careStep === "tuck_sleep" || !state.loopFlags.rested);
  const speciesLabel = PET_SPECIES[state.petSpecies].label;
  const petName = state.playerName.trim() || "Dostum";

  // Tavşan kulakları için üstte biraz daha boşluk bırak
  const artInset = state.petSpecies === "bunny" ? "inset-[6%_10%_10%_10%]" : "inset-[10%]";

  const body = (
    <div
      className={`relative z-10 aspect-square overflow-hidden rounded-full bg-[#dff3c8] shadow-lg ring-4 ring-white ${width} ${
        sleepCue ? "guide-tap" : ""
      }`}
      aria-label={`${petName}, ${speciesLabel}, ${stageLabel(stage)}`}
    >
      <ClimateBubble health={health} />
      <div className={`absolute z-[1] ${artInset}`}>
        <EcoFriend mood={mood} shiver={shiver} sweat={sweat} sleeping={state.sleeping} />
      </div>
    </div>
  );

  if (!interactive) return body;

  return (
    <button
      type="button"
      className="relative z-10 appearance-none border-0 bg-transparent p-0"
      aria-label={
        state.sleeping
          ? `${petName}u uyandır`
          : sleepCue
            ? `${petName}u uyut`
            : `${petName}, minik dostun`
      }
      onClick={() => {
        playPop();
        if (state.sleeping) dispatch({ type: "petWake" });
        else dispatch({ type: "petSleep" });
      }}
    >
      {body}
    </button>
  );
}
