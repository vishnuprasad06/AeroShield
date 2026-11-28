/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { computeMetrics, getSetupLabels } from '../services/airQuality';
import { getTimelineSeries } from '../components/charts';
import { generateOfflineReply } from '../services/geminiAdvisor';
import { generatePledgeCertificateCanvas } from '../services/pledgeCanvas';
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

describe('End-to-End User Journey Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = `
      <div id="toastBanner" class="hidden"></div>
    `;
    vi.restoreAllMocks();
  });

  it('completes the full user lifecycle: profile setup -> metrics -> AI assistance -> certificate pledge', async () => {
    // 1. User configures profile: Delhi resident with asthma, metro commuter, induction cooking
    let state = createMockAppState({
      cityId: 'delhi',
      outdoorPm25: 195,
      vulnerability: 'asthma',
      commute: 'metro',
      cooking: 'induction'
    });

    // 2. Metrics calculation reflects lower indoor infiltration and commute emissions
    const metrics = computeMetrics(state);
    expect(metrics.outdoorAqi).toBeGreaterThan(200);
    expect(metrics.indoorPm).toBeLessThan(metrics.outdoorPm);
    expect(metrics.totalExposureDrop).toBeGreaterThan(30);

    const labels = getSetupLabels(state);
    expect(labels.vulnLabel).toBe('Asthma / Breathing Care');
    expect(labels.cookingLabel).toBe('Electric / Induction');

    // 3. User checks 24-hr diurnal AQI timeline to plan outdoor exercise
    const timeline = getTimelineSeries(state);
    expect(timeline.summary.safestPm).toBeLessThanOrEqual(timeline.summary.peakPm);
    expect(timeline.summary.safestLabel).toBeTruthy();

    // 4. User queries AI Clean-Air Helper about air quality precautions
    const aiResponse = generateOfflineReply(state, 'Is it safe for an asthma patient to jog right now?');
    expect(aiResponse.text).toBeTruthy();
    expect(aiResponse.impactTag).toBeTruthy();

    // 5. User signs and creates 1080x1080 clean air pledge certificate
    state.selectedPledgeText = 'I pledge to keep indoor air clean and advocate for local emission controls.';
    const pledgeCard = await generatePledgeCertificateCanvas(
      state,
      'Ananya Sharma',
      state.selectedPledgeText
    );

    expect(pledgeCard.dataUrl).toContain('data:image/png');
    expect(pledgeCard.fullName).toBe('Ananya Sharma');
    expect(pledgeCard.fileName).toContain('Ananya_Sharma');
  });

  it('handles state transition when user switches to clean-choice hacks', () => {
    const initialState = createMockAppState({ outdoorPm25: 180 });
    const baselineMetrics = computeMetrics(initialState);

    // Turn off all hacks
    const noHacksState = {
      ...initialState,
      hacks: initialState.hacks.map(h => ({ ...h, active: false }))
    };
    const worseMetrics = computeMetrics(noHacksState);
    expect(worseMetrics.indoorPm).toBeGreaterThan(baselineMetrics.indoorPm);

    // Turn on all hacks
    const allHacksState = {
      ...initialState,
      hacks: initialState.hacks.map(h => ({ ...h, active: true }))
    };
    const bestMetrics = computeMetrics(allHacksState);
    expect(bestMetrics.indoorPm).toBeLessThan(baselineMetrics.indoorPm);
  });
});
