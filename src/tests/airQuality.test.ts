/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  pm25ToCpcbAqi,
  getAqiMeta,
  computeMetrics,
  getCityDisplayName,
  getSetupLabels,
  autoDetectLiveCityAqi,
  fetchLiveCityAqi
} from '../services/airQuality';
import { getTimelineSeries } from '../components/charts';
import type { AppState } from '../types';
import {
  createDefaultAlternatives,
  createDefaultCommunityPledges,
  createDefaultHacks,
  PLEDGE_OPTIONS
} from '../data/content';

function createMockAppState(overrides: Partial<AppState> = {}): AppState {
  return {
    activeTab: 'overview',
    lang: 'en',
    cityId: 'delhi',
    customCityName: 'Custom Location',
    liveHourlyPm25: null,
    liveHourlyLabels: null,
    outdoorPm25: 163,
    vulnerability: 'kids_elderly',
    commute: 'car',
    cooking: 'lpg',
    hacks: createDefaultHacks(),
    alternatives: createDefaultAlternatives(),
    pledges: createDefaultCommunityPledges(),
    selectedNgoPlatform: 'all',
    communityHouseholds: 120,
    profileOpenMobile: false,
    chatHistory: [],
    aiRequestCounter: 0,
    activeAiAbortController: null,
    selectedPledgeText: PLEDGE_OPTIONS[0] ?? '',
    pledgePhotoDataUrl: null,
    generatedPledgeCard: null,
    ...overrides
  };
}

describe('CPCB NAQI Calculation Engine', () => {
  it('correctly calculates Good category (0–50) boundary points', () => {
    expect(pm25ToCpcbAqi(0)).toBe(0);
    expect(pm25ToCpcbAqi(15)).toBe(25);
    expect(pm25ToCpcbAqi(30)).toBe(50);
  });

  it('correctly calculates Satisfactory category (51–100) boundary points', () => {
    expect(pm25ToCpcbAqi(31)).toBe(51);
    expect(pm25ToCpcbAqi(60)).toBe(100);
  });

  it('correctly calculates Moderate category (101–200) boundary points', () => {
    expect(pm25ToCpcbAqi(61)).toBe(101);
    expect(pm25ToCpcbAqi(90)).toBe(200);
  });

  it('correctly calculates Poor category (201–300) boundary points', () => {
    expect(pm25ToCpcbAqi(91)).toBe(201);
    expect(pm25ToCpcbAqi(120)).toBe(300);
  });

  it('correctly calculates Very Poor category (301–400) boundary points', () => {
    expect(pm25ToCpcbAqi(121)).toBe(301);
    expect(pm25ToCpcbAqi(250)).toBe(400);
  });

  it('correctly calculates Severe category (401–500+) boundary points', () => {
    expect(pm25ToCpcbAqi(251)).toBe(401);
    expect(pm25ToCpcbAqi(350)).toBe(466);
    expect(pm25ToCpcbAqi(401)).toBe(500);
    expect(pm25ToCpcbAqi(500)).toBe(500);
  });

  it('maps correct AqiMeta categories and badge classes', () => {
    expect(getAqiMeta(25).label).toBe('Good');
    expect(getAqiMeta(75).label).toBe('Satisfactory');
    expect(getAqiMeta(150).label).toBe('Moderate');
    expect(getAqiMeta(250).label).toBe('Poor');
    expect(getAqiMeta(350).label).toBe('Very Poor');
    expect(getAqiMeta(450).label).toBe('Severe');
    expect(getAqiMeta(550).label).toBe('Severe');
  });
});

describe('Diurnal 24-Hour Timeline Modeling', () => {
  it('generates 8-hour diurnal series from city preset factors', () => {
    const state = createMockAppState({ cityId: 'delhi', liveHourlyPm25: null });
    const timeline = getTimelineSeries(state);

    expect(timeline.labels).toHaveLength(8);
    expect(timeline.outdoorSeries).toHaveLength(8);
    expect(timeline.indoorSeries).toHaveLength(8);
    expect(timeline.summary.safestPm).toBeLessThanOrEqual(timeline.summary.peakPm);
  });

  it('identifies safest fresh-air window and peak smog hour correctly from live data', () => {
    const mockHourly = [100, 90, 80, 70, 85, 120, 200, 40];
    const mockLabels = ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
    const state = createMockAppState({
      liveHourlyPm25: mockHourly,
      liveHourlyLabels: mockLabels
    });
    const timeline = getTimelineSeries(state);

    expect(timeline.summary.safestPm).toBe(40);
    expect(timeline.summary.safestLabel).toBe('9 PM');
    expect(timeline.summary.peakPm).toBe(200);
    expect(timeline.summary.peakLabel).toBe('6 PM');
  });
});

describe('Household Exposure & Metrics Computation', () => {
  it('computes realistic indoor PM2.5 attenuation when HEPA filter is active', () => {
    const state = createMockAppState({ outdoorPm25: 150 });
    const metrics = computeMetrics(state);

    expect(metrics.indoorPm).toBeLessThan(metrics.outdoorPm);
    expect(metrics.totalExposureDrop).toBeGreaterThan(0);
    expect(parseFloat(metrics.co2Saved)).toBeGreaterThan(0);
  });

  it('reflects higher indoor pollution if cooking with solid fuel', () => {
    const cleanState = createMockAppState({ cooking: 'induction', outdoorPm25: 100 });
    const solidState = createMockAppState({ cooking: 'solid', outdoorPm25: 100 });

    const cleanMetrics = computeMetrics(cleanState);
    const solidMetrics = computeMetrics(solidState);

    expect(solidMetrics.indoorPm).toBeGreaterThan(cleanMetrics.indoorPm);
  });

  it('correctly formats city display name and setup labels', () => {
    const state = createMockAppState({
      cityId: 'bengaluru',
      vulnerability: 'asthma',
      commute: 'metro',
      cooking: 'induction'
    });

    expect(getCityDisplayName(state)).toBe('Bengaluru');
    const labels = getSetupLabels(state);
    expect(labels.vulnLabel).toBe('Asthma / Breathing Care');
    expect(labels.commuteLabel).toBe('Metro / Electric Bus');
    expect(labels.cookingLabel).toBe('Electric / Induction');
  });

  it('formats custom city name correctly', () => {
    const state = createMockAppState({
      cityId: 'custom',
      customCityName: 'Mysuru City'
    });
    expect(getCityDisplayName(state)).toBe('Mysuru City');
  });
});

describe('Live Telemetry & Geocoding Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches live city AQI using Open-Meteo successfully', async () => {
    const mockGeocoding = {
      results: [
        { name: 'Bengaluru', admin1: 'Karnataka', latitude: 12.9716, longitude: 77.5946 }
      ]
    };
    const mockAirQuality = {
      hourly: {
        time: Array.from({ length: 24 }, (_, i) => `2026-11-29T${String(i).padStart(2, '0')}:00`),
        pm2_5: [35, 34, 32, 30, 32, 40, 50, 48, 42, 35, 28, 24, 22, 20, 21, 23, 28, 33, 38, 42, 45, 44, 40, 37]
      }
    };

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes('geocoding-api.open-meteo.com')) {
        return { ok: true, json: async () => mockGeocoding } as Response;
      }
      if (u.includes('air-quality-api.open-meteo.com')) {
        return { ok: true, json: async () => mockAirQuality } as Response;
      }
      return { ok: false, status: 404 } as Response;
    });

    const result = await fetchLiveCityAqi('Bengaluru');
    expect(result.ok).toBe(true);
    expect(result.pm25).toBeGreaterThan(0);
    expect(result.cityLabel).toContain('Bengaluru');
    expect(result.hourlyPm25).toHaveLength(24);
    expect(fetchSpy).toHaveBeenCalled();
  });

  it('handles city not found error properly', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      return { ok: true, json: async () => ({ results: [] }) } as unknown as Response;
    });

    const result = await fetchLiveCityAqi('NonExistentCityXYZ123');
    expect(result.ok).toBe(false);
    expect(result.errorReason).toBe('not_found');
  });

  it('autoDetectLiveCityAqi falls back smoothly when GeoIP fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      throw new Error('Network offline');
    });

    const result = await autoDetectLiveCityAqi();
    expect(result.ok).toBe(false);
    expect(result.errorReason).toBe('network');
  });

  it('autoDetectLiveCityAqi successfully resolves browser GPS location', async () => {
    const mockCoords = { latitude: 28.6139, longitude: 77.209 };
    Object.assign(navigator, {
      geolocation: {
        getCurrentPosition: (success: (pos: any) => void) => {
          success({ coords: mockCoords });
        }
      }
    });

    const mockAirQuality = {
      hourly: {
        time: Array.from({ length: 24 }, (_, i) => `2026-11-29T${String(i).padStart(2, '0')}:00`),
        pm2_5: [120, 130, 140, 160, 180, 200, 210, 190, 170, 150, 130, 120, 110, 100, 110, 120, 140, 160, 170, 180, 190, 180, 170, 150]
      }
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes('reverse-geocode-client')) {
        return {
          ok: true,
          json: async () => ({ city: 'New Delhi', principalSubdivision: 'Delhi' })
        } as Response;
      }
      if (u.includes('air-quality-api.open-meteo.com')) {
        return {
          ok: true,
          json: async () => mockAirQuality
        } as Response;
      }
      return { ok: false, status: 404 } as Response;
    });

    const result = await autoDetectLiveCityAqi();
    expect(result.ok).toBe(true);
    expect(result.cityLabel).toContain('New Delhi');
    expect(result.pm25).toBeGreaterThan(0);
  });

  it('fetchLiveCityAqi handles network fetch failure gracefully', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Fetch failed'));
    const result = await fetchLiveCityAqi('Pune');
    expect(result.ok).toBe(false);
    expect(result.errorReason).toBe('network');
  });

  it('autoDetectLiveCityAqi falls back to GeoIP when geolocation is unsupported', async () => {
    // Delete geolocation to simulate unsupported browser
    const origGeo = navigator.geolocation;
    delete (navigator as any).geolocation;

    const mockGeoIp = {
      city: 'Pune',
      region: 'Maharashtra',
      latitude: '18.5204',
      longitude: '73.8567'
    };

    const mockAirQuality = {
      hourly: {
        time: Array.from({ length: 24 }, (_, i) => `2026-11-29T${String(i).padStart(2, '0')}:00`),
        pm2_5: Array(24).fill(65)
      }
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes('geo.json')) {
        return { ok: true, json: async () => mockGeoIp } as Response;
      }
      if (u.includes('air-quality-api')) {
        return { ok: true, json: async () => mockAirQuality } as Response;
      }
      return { ok: false, status: 404 } as Response;
    });

    const result = await autoDetectLiveCityAqi();
    expect(result.ok).toBe(true);
    expect(result.cityLabel).toContain('Pune');

    // Restore
    Object.assign(navigator, { geolocation: origGeo });
  });

  it('handles custom location with fallback when customCityName is empty', () => {
    const state = createMockAppState({ cityId: 'custom', customCityName: '' });
    expect(getCityDisplayName(state)).toBe('Custom Location');
  });

  it('handles geocoding result without admin1 region', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes('geocoding-api')) {
        return {
          ok: true,
          json: async () => ({
            results: [{ name: 'Singapore', latitude: 1.3521, longitude: 103.8198 }]
          })
        } as Response;
      }
      if (u.includes('air-quality-api')) {
        return {
          ok: true,
          json: async () => ({
            hourly: {
              time: Array.from({ length: 24 }, (_, i) => `2026-11-29T${String(i).padStart(2, '0')}:00`),
              pm2_5: Array(24).fill(25)
            }
          })
        } as Response;
      }
      return { ok: false } as Response;
    });

    const result = await fetchLiveCityAqi('Singapore');
    expect(result.ok).toBe(true);
    expect(result.cityLabel).toBe('Singapore');
  });

  it('handles air quality API failure response in fetchLiveCityAqi', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes('geocoding-api')) {
        return {
          ok: true,
          json: async () => ({
            results: [{ name: 'TestCity', latitude: 10, longitude: 20 }]
          })
        } as Response;
      }
      return { ok: false, status: 500 } as Response;
    });

    const result = await fetchLiveCityAqi('TestCity');
    expect(result.ok).toBe(false);
    expect(result.errorReason).toBe('network');
  });
});
