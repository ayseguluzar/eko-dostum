import { BackButton, Cop31Toolbar, SpeakButton } from "./components/Chrome";
import { CityScene } from "./components/CityScene";
import { DemoBar } from "./components/DemoBar";
import { HomeScene } from "./components/HomeScene";
import { ImpactPanel } from "./components/ImpactPanel";
import { OnboardingScene } from "./components/OnboardingScene";
import { Precipitation, Sky } from "./components/Sky";
import { RewardBurst } from "./components/RewardBurst";
import { WarmthScene } from "./components/WarmthScene";
import { WasteScene } from "./components/WasteScene";
import { GameProvider, useGame } from "./game/GameProvider";

function Stage() {
  const { state } = useGame();
  const onboarding = state.scene === "onboarding";

  return (
    <div className="relative h-svh w-full overflow-hidden select-none">
      <Sky />
      <Precipitation />
      {!onboarding && <DemoBar />}
      {!onboarding && <Cop31Toolbar />}
      <main className="relative z-10 h-full">
        {state.scene === "onboarding" && <OnboardingScene />}
        {state.scene === "home" && <HomeScene />}
        {state.scene === "warmth" && <WarmthScene />}
        {state.scene === "city" && <CityScene />}
        {state.scene === "waste" && <WasteScene />}
      </main>
      {state.scene !== "home" && state.scene !== "onboarding" && <BackButton />}
      {!onboarding && <SpeakButton />}
      <RewardBurst />
      {!onboarding && <ImpactPanel />}
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Stage />
    </GameProvider>
  );
}
