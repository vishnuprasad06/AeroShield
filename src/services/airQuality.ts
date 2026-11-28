/** Built with anti gravity By Vishnu Prasad */
import { CITIES } from '../data/cities';
import type { AirQualityMetrics, AppState, AqiMeta } from '../types';

interface GeocodingResult {
  name: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface ReverseGeocodeResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
}

interface GeoIpResponse {
  city?: string;
  region?: string;
  latitude?: string;
  longitude?: string;
}

interface AirQualityResponse {
  hourly?: {
    time?: string[];
    pm2_5?: Array<number | null>;
  };
}

export interface LiveCityFetchOutcome {
  ok: boolean;
  cityLabel?: string;
  pm25?: number;
  hourlyPm25?: number[];
  hourlyLabels?: string[];
  sourceLabel?: string;
  errorReason?: 'not_found' | 'network';
}

export function getCityDisplayName(state: AppState): string {
  if (state.cityId === 'custom') return state.customCityName || 'Custom Location';
  return CITIES[state.cityId].name || 'your area';
}

export function pm25ToCpcbAqi(pm: number): number {
  if (pm <= 30) return Math.round((pm / 30) * 50);
  if (pm <= 60) return Math.round(51 + ((pm - 31) / 29) * 49);
  if (pm <= 90) return Math.round(101 + ((pm - 61) / 29) * 99);
  if (pm <= 120) return Math.round(201 + ((pm - 91) / 29) * 99);
  if (pm <= 250) return Math.round(301 + ((pm - 121) / 129) * 99);
  return Math.min(500, Math.round(401 + ((pm - 251) / 150) * 99));
}

export function getAqiMeta(aqi: number): AqiMeta {
  if (aqi <= 50) return { label: 'Good', badge: 'bg-emerald-100 text-emerald-800', color: '#059669' };
  if (aqi <= 100) return { label: 'Satisfactory', badge: 'bg-lime-100 text-lime-800', color: '#65a30d' };
  if (aqi <= 200) return { label: 'Moderate', badge: 'bg-amber-100 text-amber-800', color: '#d97706' };
  if (aqi <= 300) return { label: 'Poor', badge: 'bg-orange-100 text-orange-800', color: '#ea580c' };
  if (aqi <= 400) return { label: 'Very Poor', badge: 'bg-rose-100 text-rose-800', color: '#e11d48' };
  return { label: 'Severe', badge: 'bg-red-900 text-white', color: '#991b1b' };
}

export function getSetupLabels(state: AppState): {
  vulnLabel: string;
  commuteLabel: string;
  cookingLabel: string;
} {
  const vulnMap: Record<AppState['vulnerability'], string> = {
    kids_elderly: 'Kids & Elderly Parents',
    asthma: 'Asthma / Breathing Care',
    general: 'Healthy Adults'
  };
  const commuteMap: Record<AppState['commute'], string> = {
    car: 'Petrol / Diesel Car',
    twowheeler: 'Two-Wheeler / Scooter',
    metro: 'Metro / Electric Bus',
    wfh: 'Work / Study From Home'
  };
  const cookingMap: Record<AppState['cooking'], string> = {
    lpg: 'LPG Gas Stove',
    induction: 'Electric / Induction',
    solid: 'Solid Fuel / Open Vent'
  };
  return {
    vulnLabel: vulnMap[state.vulnerability],
    commuteLabel: commuteMap[state.commute],
    cookingLabel: cookingMap[state.cooking]
  };
}

export function computeMetrics(state: AppState): AirQualityMetrics {
  const outdoorPm = state.outdoorPm25;
  const outdoorAqi = pm25ToCpcbAqi(outdoorPm);

  const infiltration = state.cooking === 'solid' ? 1.05 : state.cooking === 'lpg' ? 0.72 : 0.62;
  let indoorPm = outdoorPm * infiltration;

  for (const hack of state.hacks) {
    if (hack.active) {
      indoorPm *= 1 - hack.reductionPct / 100;
    }
  }
  indoorPm = Math.max(6, Math.round(indoorPm));
  const indoorAqi = pm25ToCpcbAqi(indoorPm);

  let altExposureBonus = 0;
  let co2Saved = 0;
  for (const alt of state.alternatives) {
    if (alt.active) {
      altExposureBonus += alt.exposureDropPct * 0.45;
      co2Saved += alt.co2KgPerWeek;
    }
  }

  const indoorReductionShare = Math.max(0, ((outdoorPm - indoorPm) / outdoorPm) * 70);
  const totalExposureDrop = Math.min(88, Math.round(indoorReductionShare + altExposureBonus));

  return {
    outdoorPm,
    outdoorAqi,
    outdoorMeta: getAqiMeta(outdoorAqi),
    indoorPm,
    indoorAqi,
    indoorMeta: getAqiMeta(indoorAqi),
    totalExposureDrop,
    co2Saved: co2Saved.toFixed(1)
  };
}

async function fetchAirQualityByCoords(
  latitude: number,
  longitude: number,
  cityLabel: string,
  sourceLabel: string
): Promise<LiveCityFetchOutcome> {
  const aqRes = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&hourly=pm2_5,pm10,nitrogen_dioxide&forecast_days=1&timezone=auto`
  );
  if (!aqRes.ok) throw new Error('Air quality fetch failed');

  const aqData = (await aqRes.json()) as AirQualityResponse;
  const rawSeries = aqData.hourly?.pm2_5 ?? [];
  const nonNullSeries = rawSeries.filter((v): v is number => v !== null);
  if (!nonNullSeries.length) throw new Error('No PM2.5 readings');

  const currentHour = new Date().getHours();
  const fallbackReading = nonNullSeries[0] ?? 50;
  const hourReading = rawSeries[currentHour] ?? fallbackReading;
  const currentPm = Math.max(5, Math.round(hourReading));

  return {
    ok: true,
    cityLabel,
    pm25: currentPm,
    hourlyPm25: rawSeries.slice(0, 24).map(v => Math.round(v ?? currentPm)),
    hourlyLabels: (aqData.hourly?.time ?? []).slice(0, 24).map(t => t.slice(11, 16)),
    sourceLabel
  };
}

export async function fetchLiveCityAqi(cityQuery: string): Promise<LiveCityFetchOutcome> {
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityQuery)}&count=1&language=en&format=json`
    );
    if (!geoRes.ok) throw new Error('Geocoding failed');
    const geoData = (await geoRes.json()) as GeocodingResponse;
    const loc = geoData.results?.[0];
    if (!loc) {
      return { ok: false, errorReason: 'not_found' };
    }

    const cityLabel = `${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ''}`;
    return await fetchAirQualityByCoords(loc.latitude, loc.longitude, cityLabel, `Live: ${loc.name}`);
  } catch {
    return { ok: false, errorReason: 'network' };
  }
}

function getBrowserPosition(timeoutMs = 5000): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: timeoutMs,
      maximumAge: 300000
    });
  });
}

export async function autoDetectLiveCityAqi(): Promise<LiveCityFetchOutcome> {
  // 1. Try precise browser GPS/network geolocation
  try {
    const pos = await getBrowserPosition(4500);
    const { latitude, longitude } = pos.coords;
    let cityLabel = 'Your Location';
    try {
      const revRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
      );
      if (revRes.ok) {
        const rev = (await revRes.json()) as ReverseGeocodeResponse;
        const city = rev.city || rev.locality || '';
        const region = rev.principalSubdivision || '';
        if (city) {
          cityLabel = region ? `${city}, ${region}` : city;
        }
      }
    } catch {
      // Keep default label if reverse geocoder is unavailable
    }
    const shortName = cityLabel.split(',')[0] ?? 'Your Location';
    return await fetchAirQualityByCoords(latitude, longitude, cityLabel, `Auto GPS: ${shortName}`);
  } catch {
    // Fall through to IP-based approximate location
  }

  // 2. Try lightweight IP geolocation fallback (no permission popup required)
  try {
    const ipRes = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (!ipRes.ok) throw new Error('GeoIP unavailable');
    const ipData = (await ipRes.json()) as GeoIpResponse;
    const lat = parseFloat(ipData.latitude ?? '');
    const lon = parseFloat(ipData.longitude ?? '');
    if (Number.isNaN(lat) || Number.isNaN(lon)) throw new Error('Invalid GeoIP coords');

    const city = ipData.city || 'Your City';
    const region = ipData.region || '';
    const cityLabel = region && region !== city ? `${city}, ${region}` : city;
    return await fetchAirQualityByCoords(lat, lon, cityLabel, `Auto Live: ${city}`);
  } catch {
    return { ok: false, errorReason: 'network' };
  }
}
