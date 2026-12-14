import type { WeatherSnapshot } from "../types";
import type { CityId } from "./cities";
import { CITIES, climateFlags, weatherTitle } from "./weather";

export const JURY_GREETING =
  "Merhaba COP31 jürisi! Ben Eko-Dostum. Şu an bulunduğumuz şehrin canlı iklim verilerini analiz ettim ve görevlerimiz hazır!";

/**
 * AI Dinamik Görev Motoru — şehir + anlık hava verisine göre
 * 3–6 yaş / ACE uyumlu, okuma-yazmasız pedagojiye uygun kısa görev cümlesi.
 */
export function generateClimateMission(weatherData: WeatherSnapshot, city: CityId): string {
  const cityName = CITIES[city].name;
  const flags = climateFlags(weatherData);
  const title = weatherTitle(weatherData);
  const temp = Math.round(weatherData.temperature);
  const wind = weatherData.windSpeed;

  if (flags.cold || weatherData.temperature < 12) {
    return `Bugün ${cityName}'de ${temp}°C ve ${title}. Canlı veriye göre görev: pencereleri kapat, lambaları söndür, ısıyı içeride tut.`;
  }

  if (flags.rainy || weatherData.precipitation > 0) {
    return `Bugün ${cityName}'de ${title}. Yağmur bahçeyi suluyor — musluğu açma, su döngüsünü izle.`;
  }

  if (flags.hot || weatherData.temperature > 28) {
    return `Bugün ${cityName}'de ${temp}°C, ${title}. Güneş paneline dokun, sonra susayan fidanları sula.`;
  }

  if (flags.sunny) {
    return `Bugün ${cityName}'de gökyüzü açık (${temp}°C). Güneş enerjisi toplama zamanı — panele 3 kez dokun.`;
  }

  if (flags.cloudy) {
    return `Bugün ${cityName}'de ${title}, ${temp}°C. Bulutlu havada da panelle enerji toplayabilirsin; sonra geri dönüşüme bak.`;
  }

  if (wind >= 8) {
    return `Bugün ${cityName}'de rüzgar ${wind.toFixed(0)} m/s. Pencereleri kontrol et, ısı ve enerji kaçmasın.`;
  }

  return `Bugün ${cityName}'de ${temp}°C, ${title}. Görev: küçük tabak seç ve çöpleri ayır — sıfır atık!`;
}

export function generateScenarioNote(year: 2026 | 2035, temperature: number): string {
  if (year === 2035) {
    return `2035 projeksiyonu: yaklaşık +2°C sıcaklık anomalisi uygulandı. Ölçülen etkili sıcaklık ${temperature.toFixed(1)}°C. Balon daha hızlı etkileniyor.`;
  }
  return `2026 mevcut iklim: hiper-yerel Open-Meteo verisi. Etkili sıcaklık ${temperature.toFixed(1)}°C.`;
}
