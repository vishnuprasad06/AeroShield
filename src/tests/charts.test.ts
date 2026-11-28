/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderCharts, getTimelineSeries } from '../components/charts';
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

describe('Chart.js Visualizations & Timeline Generator', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="chartContainer" style="width: 600px; height: 400px;">
        <canvas id="benchmarkChart"></canvas>
        <canvas id="diurnalChart"></canvas>
      </div>
    `;
    vi.restoreAllMocks();
  });

  it('renders benchmark bar chart and diurnal line chart smoothly on initial mount', () => {
    const state = createMockAppState({ outdoorPm25: 140 });
    const summary = renderCharts(state);

    expect(summary).toBeDefined();
    expect(summary.safestPm).toBeGreaterThan(0);
    expect(summary.peakPm).toBeGreaterThanOrEqual(summary.safestPm);
    expect(summary.safestLabel).toBeTruthy();
    expect(summary.peakLabel).toBeTruthy();
  });

  it('calculates custom live diurnal timeline series accurately', () => {
    const mockHourly = [150, 160, 180, 210, 190, 140, 95, 110];
    const mockLabels = ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
    const state = createMockAppState({
      liveHourlyPm25: mockHourly,
      liveHourlyLabels: mockLabels
    });

    const series = getTimelineSeries(state);
    expect(series.labels).toEqual(mockLabels);
    expect(series.outdoorSeries).toEqual(mockHourly);
    expect(series.summary.peakPm).toBe(210);
    expect(series.summary.peakLabel).toBe('9 AM');
    expect(series.summary.safestPm).toBe(95);
    expect(series.summary.safestLabel).toBe('6 PM');
  });

  it('updates existing charts when called consecutively without re-initialization failure', () => {
    const state1 = createMockAppState({ outdoorPm25: 140 });
    renderCharts(state1);

    const state2 = createMockAppState({ outdoorPm25: 240 });
    const summary2 = renderCharts(state2);
    expect(summary2).toBeDefined();
    expect(summary2.peakPm).toBeGreaterThanOrEqual(summary2.safestPm);
  });
});
