import { useGame } from "../game/GameProvider";
import { skyMood } from "../lib/weather";

export function Sky() {
  const { flags, weather } = useGame();
  const mood = skyMood(weather);
  const isNight = weather.isDay === false;
  const wind = Math.max(0.6, Math.min(2.4, weather.windSpeed / 5));

  const tone =
    mood === "storm"
      ? "sky-storm"
      : mood === "rain"
        ? "sky-rain"
        : mood === "snow" || (flags.cold && mood !== "clear")
          ? "sky-cold"
          : flags.hot && (mood === "clear" || mood === "partly")
            ? "sky-heat"
            : mood === "fog"
              ? "sky-fog"
              : mood === "overcast" || mood === "cloudy"
                ? "sky-overcast"
                : isNight
                  ? "sky-night"
                  : "sky-day";

  const showSun = !isNight && (mood === "clear" || mood === "partly");

  const cloudCount =
    mood === "clear" ? 0 : mood === "partly" ? 1 : mood === "fog" ? 2 : mood === "overcast" || mood === "storm" ? 4 : 3;

  return (
    <div className={`absolute inset-0 ${tone}`}>
      {showSun && <div className={flags.hot ? "sun sun-hot" : "sun"} />}
      {isNight && mood === "clear" && <div className="moon" aria-hidden="true" />}
      {Array.from({ length: cloudCount }, (_, i) => (
        <div
          key={i}
          className={`cloud cloud-${i + 1}${mood === "overcast" || mood === "fog" ? " cloud-heavy" : ""}`}
          style={{
            animationDuration: `${(16 + i * 4) / wind}s`,
            opacity: mood === "partly" ? 0.75 : mood === "fog" ? 0.55 : 0.9,
          }}
        />
      ))}
      {mood === "fog" && <div className="fog-veil" aria-hidden="true" />}
      <div className="ground" />
    </div>
  );
}

export function Precipitation() {
  const { flags, weather } = useGame();
  const mood = skyMood(weather);
  if (mood !== "rain" && mood !== "snow" && mood !== "storm" && !flags.rainy && !flags.snow) return null;

  const snow = mood === "snow" || (flags.snow && mood !== "rain" && mood !== "storm");
  const storm = mood === "storm";
  const count = snow ? 28 : storm ? 42 : 34;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {storm && <div className="lightning" />}
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={snow ? "snowflake" : "raindrop"}
          style={{
            left: `${(index * 47) % 100}%`,
            animationDuration: `${(snow ? 4.2 : storm ? 0.55 : 0.85) + (index % 5) * 0.28}s`,
            animationDelay: `${-(index % 9) * 0.25}s`,
          }}
        />
      ))}
    </div>
  );
}
