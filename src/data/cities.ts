/** Built with anti gravity By Vishnu Prasad */
import type { CityId, CityPreset, PageRouteMeta, TabId } from '../types';

export const CITIES: Record<CityId, CityPreset> = {
  delhi: { name: 'Delhi NCR', pm25: 163, peakHourFactor: 1.35, middayFactor: 0.68 },
  ghaziabad: { name: 'Ghaziabad', pm25: 172, peakHourFactor: 1.35, middayFactor: 0.70 },
  noida: { name: 'Noida', pm25: 166, peakHourFactor: 1.32, middayFactor: 0.68 },
  kolkata: { name: 'Kolkata', pm25: 78, peakHourFactor: 1.28, middayFactor: 0.72 },
  mumbai: { name: 'Mumbai', pm25: 48, peakHourFactor: 1.20, middayFactor: 0.75 },
  chennai: { name: 'Chennai', pm25: 44, peakHourFactor: 1.18, middayFactor: 0.78 },
  bengaluru: { name: 'Bengaluru', pm25: 39, peakHourFactor: 1.22, middayFactor: 0.75 },
  chamarajanagar: { name: 'Chamarajanagar', pm25: 19, peakHourFactor: 1.12, middayFactor: 0.85 },
  custom: { name: 'Custom Location', pm25: 120, peakHourFactor: 1.30, middayFactor: 0.70 }
};

export const PAGE_ROUTES: Record<TabId, PageRouteMeta> = {
  overview: { hash: '#/home', title: 'Live AQI & Air Timeline', i18nKey: 'tabHome' },
  routine: { hash: '#/routine', title: 'Low-Emission Daily Routine', i18nKey: 'tabRoutine' },
  indoor: { hash: '#/choices', title: 'Clean Indoor Hacks & Direct Impact', i18nKey: 'tabChoices' },
  learn: { hash: '#/learn', title: 'Learn About PM2.5 & Smog', i18nKey: 'tabLearn' },
  community: { hash: '#/community', title: 'NGO Work & Clean-Air Community', i18nKey: 'tabCommunity' },
  about: { hash: '#/about', title: 'About AeroShield AI & Creator', i18nKey: 'tabAbout' }
};
