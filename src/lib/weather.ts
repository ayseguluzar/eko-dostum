import type { ClimateRisk, SkyMood, WeatherSnapshot } from "../types";
import { CITIES, type CityId } from "./cities";

export { CITIES, CITY_LIST, CITY_IDS, PILOT_CITIES, isCityId, normalizeCityId } from "./cities";
export type { CityId } from "./cities";

const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
const FOG_CODES = new Set([45, 48]);
const STORM_CODES = new Set([95, 96, 99]);

type OpenMeteoResponse = {
  current?: {
    temperature_2m?: number;
    precipitation?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    relative_humidity_2m?: number;
    is_day?: number;
  };
};

export async function fetchWeather(cityId: CityId, signal?: AbortSignal): Promise<WeatherSnapshot> {
  const city = CITIES[cityId];
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: "temperature_2m,precipitation,weather_code,wind_speed_10m,relative_humidity_2m,is_day",
    timezone: "auto",
    wind_speed_unit: "ms",
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });
  if (!response.ok) throw new Error("weather");
  const data = (await response.json()) as OpenMeteoResponse;
  const temperature = data.current?.temperature_2m;
  const weatherCode = data.current?.weather_code;
  if (typeof temperature !== "number" || typeof weatherCode !== "number") {
    throw new Error("weather-shape");
  }
  return {
    temperature,
    precipitation: data.current?.precipitation ?? 0,
    weatherCode,
    windSpeed: data.current?.wind_speed_10m ?? 0,
    humidity: data.current?.relative_humidity_2m,
    isDay: data.current?.is_day === 1,
  };
}

/** WMO hava kodu → çocuk dostu Türkçe açıklama */
export function weatherCodeLabel(code: number): string {
  if (code === 0) return "Açık ve güneşli";
  if (code === 1) return "Çoğunlukla açık";
  if (code === 2) return "Parçalı bulutlu";
  if (code === 3) return "Kapalı / bulutlu";
  if (FOG_CODES.has(code)) return "Sisli";
  if (code >= 51 && code <= 57) return "Çiseleyen yağmur";
  if (code >= 61 && code <= 67) return "Yağmurlu";
  if (code >= 71 && code <= 77) return "Karlı";
  if (code >= 80 && code <= 82) return "Sağanak yağış";
  if (code >= 85 && code <= 86) return "Kar sağanağı";
  if (STORM_CODES.has(code)) return "Gök gürültülü fırtına";
  return "Değişken";
}

export function skyMood(weather: WeatherSnapshot): SkyMood {
  const code = weather.weatherCode;
  if (STORM_CODES.has(code)) return "storm";
  if (SNOW_CODES.has(code) || (weather.temperature <= 0 && RAIN_CODES.has(code))) return "snow";
  if (RAIN_CODES.has(code) || weather.precipitation >= 0.2) return "rain";
  if (FOG_CODES.has(code)) return "fog";
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "overcast";
  return "cloudy";
}

export function climateFlags(weather: WeatherSnapshot) {
  const mood = skyMood(weather);
  const snow = mood === "snow" || weather.temperature <= 0;
  const rainy = mood === "rain" || mood === "storm";
  const cold = weather.temperature <= 8;
  const hot = weather.temperature >= 30;
  const sunny = mood === "clear" || (mood === "partly" && !rainy && !snow);
  const cloudy = mood === "partly" || mood === "cloudy" || mood === "overcast" || mood === "fog";
  const drought = !rainy && (hot || sunny);
  return { snow, rainy, cold, hot, sunny, cloudy, drought, mood };
}

export function weatherTitle(weather: WeatherSnapshot) {
  return weatherCodeLabel(weather.weatherCode);
}

/** Ana ekran için kısa özet cümlesi */
export function liveWeatherBlurb(weather: WeatherSnapshot, cityName: string, opts?: { demo?: boolean; year?: 2026 | 2035 }) {
  const temp = weather.temperature.toFixed(1);
  const title = weatherTitle(weather);
  const wind = weather.windSpeed.toFixed(1);
  const humidity = weather.humidity != null ? ` · nem %${Math.round(weather.humidity)}` : "";
  const dayNight = weather.isDay === false ? "Gece" : "Bugün";
  const demo = opts?.demo ? " (demo senaryo)" : " · Open-Meteo canlı";
  const year = opts?.year === 2035 ? " · 2035 +2°C" : "";
  return `${dayNight} ${cityName}'de ${temp}°C, ${title}. Rüzgar ${wind} m/s${humidity}${demo}${year}`;
}

/** İklim Risk Analiz Algoritması — Open-Meteo verisinden jüri katmanı */
export function analyzeClimateRisks(weather: WeatherSnapshot): ClimateRisk[] {
  const risks: ClimateRisk[] = [];
  const title = weatherTitle(weather);

  if (weather.temperature < 12) {
    risks.push({
      id: "heat_loss",
      title: "Isı Kaybı Riski",
      detail: `${weather.temperature.toFixed(1)}°C, ${title} — pencere ve lamba ile enerji kaçışını azalt.`,
      severity: weather.temperature <= 5 ? "high" : "medium",
    });
  }

  if (weather.precipitation > 0 || RAIN_CODES.has(weather.weatherCode)) {
    risks.push({
      id: "water_harvest",
      title: "Su Hasadı Fırsatı",
      detail: `Yağış ${weather.precipitation.toFixed(1)} mm (${title}) — yağmur suyuyla bahçe sulanabilir.`,
      severity: "low",
    });
  }

  if (weather.temperature > 28) {
    risks.push({
      id: "urban_heat",
      title: "Kentsel Isı Adası Riski",
      detail: `${weather.temperature.toFixed(1)}°C — yeşil alan ve sulama serinletir.`,
      severity: weather.temperature >= 35 ? "high" : "medium",
    });
  }

  if (weather.windSpeed >= 8) {
    risks.push({
      id: "wind_stress",
      title: "Rüzgar Stresi",
      detail: `Rüzgar ${weather.windSpeed.toFixed(1)} m/s — açık pencerelerde ısı kaybı artar.`,
      severity: weather.windSpeed >= 12 ? "high" : "medium",
    });
  }

  if (risks.length === 0) {
    risks.push({
      id: "stable",
      title: "Dengeli İklim Penceresi",
      detail: `${title}, ${weather.temperature.toFixed(1)}°C — tasarruf alışkanlıklarını pekiştirmeye uygun.`,
      severity: "low",
    });
  }

  return risks;
}
