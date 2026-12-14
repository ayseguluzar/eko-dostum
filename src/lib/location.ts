import { CITIES, CITY_IDS, type CityId } from "./cities";

function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Tarayıcı konumundan en yakın pilot şehri öner (İstanbul / Erzurum / Antalya) */
export function nearestCity(latitude: number, longitude: number): CityId {
  let best: CityId = "istanbul";
  let bestDist = Number.POSITIVE_INFINITY;
  CITY_IDS.forEach((id) => {
    const city = CITIES[id];
    const dist = haversineKm(latitude, longitude, city.latitude, city.longitude);
    if (dist < bestDist) {
      bestDist = dist;
      best = id;
    }
  });
  return best;
}

export function detectNearestCity(timeoutMs = 5000): Promise<CityId | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), timeoutMs);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(timer);
        resolve(nearestCity(pos.coords.latitude, pos.coords.longitude));
      },
      () => {
        window.clearTimeout(timer);
        resolve(null);
      },
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 60_000 },
    );
  });
}
