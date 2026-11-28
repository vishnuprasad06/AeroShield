/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect } from 'vitest';
import {
  createDefaultHacks,
  createDefaultAlternatives,
  getTailoredAlternatives,
  createDefaultCommunityPledges,
  createDefaultMyths,
  createDefaultQuiz,
  PLEDGE_OPTIONS,
  NGO_WORKS
} from '../data/content';
import type { AppState } from '../types';

function createMockAppState(): AppState {
  return {
    activeTab: 'overview',
    lang: 'en',
    cityId: 'delhi',
    customCityName: 'Custom Location',
    liveHourlyPm25: null,
    liveHourlyLabels: null,
    outdoorPm25: 163,
    vulnerability: 'asthma',
    commute: 'metro',
    cooking: 'induction',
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
    generatedPledgeCard: null
  };
}

describe('Clean-Air Content, Educational Modules & Science Baseline', () => {
  it('creates default indoor hacks with valid reduction percentages and cost labels', () => {
    const hacks = createDefaultHacks();
    expect(hacks.length).toBeGreaterThan(0);

    for (const hack of hacks) {
      expect(hack.id).toBeTruthy();
      expect(hack.title).toBeTruthy();
      expect(hack.cost).toBeTruthy();
      expect(hack.reductionPct).toBeGreaterThan(0);
      expect(hack.reductionPct).toBeLessThanOrEqual(100);
      expect(typeof hack.active).toBe('boolean');
      expect(hack.impact).toBeTruthy();
    }
  });

  it('creates default sustainable alternatives with quantifiable emission metrics', () => {
    const alts = createDefaultAlternatives();
    expect(alts.length).toBeGreaterThan(0);

    for (const alt of alts) {
      expect(alt.id).toBeTruthy();
      expect(alt.title).toBeTruthy();
      expect(alt.exposureDropPct).toBeGreaterThan(0);
      expect(alt.co2KgPerWeek).toBeGreaterThanOrEqual(0);
      expect(alt.impact).toBeTruthy();
    }
  });

  it('generates tailored alternatives based on user profile setup', () => {
    const state1 = createMockAppState();
    const tailored1 = getTailoredAlternatives(state1);
    expect(tailored1.length).toBeGreaterThan(0);

    // Test different user commute & kitchen setups
    const state2 = {
      ...state1,
      commute: 'twowheeler' as const,
      cooking: 'solid' as const,
      vulnerability: 'kids_elderly' as const
    };
    const tailored2 = getTailoredAlternatives(state2);
    expect(tailored2.length).toBeGreaterThan(0);

    const state3 = {
      ...state1,
      commute: 'car' as const,
      cooking: 'lpg' as const,
      vulnerability: 'general' as const
    };
    const tailored3 = getTailoredAlternatives(state3);
    expect(tailored3.length).toBeGreaterThan(0);

    const state4 = {
      ...state1,
      commute: 'wfh' as const,
      cooking: 'induction' as const
    };
    const tailored4 = getTailoredAlternatives(state4);
    expect(tailored4.length).toBeGreaterThan(0);

    // Test specific city regional transit strings (Mumbai, Bengaluru, Kolkata, Chennai)
    const citiesToTest = ['mumbai', 'bengaluru', 'kolkata', 'chennai'] as const;
    for (const cityId of citiesToTest) {
      const cityState = { ...state1, cityId, commute: 'car' as const };
      const cityTailored = getTailoredAlternatives(cityState);
      const metroAlt = cityTailored.find(a => a.id === 'metro_shift');
      expect(metroAlt?.title).toBeTruthy();
    }
  });

  it('creates community pledges with positive impact descriptions', () => {
    const pledges = createDefaultCommunityPledges();
    expect(pledges.length).toBeGreaterThan(0);

    for (const p of pledges) {
      expect(p.id).toBeTruthy();
      expect(p.title).toBeTruthy();
      expect(p.desc).toBeTruthy();
      expect(p.impact).toBeTruthy();
      expect(typeof p.joined).toBe('boolean');
    }
  });

  it('verifies educational myth busters have evidence-based facts', () => {
    const myths = createDefaultMyths();
    expect(myths.length).toBeGreaterThanOrEqual(4);

    for (const item of myths) {
      expect(item.id).toBeTruthy();
      expect(item.myth).toBeTruthy();
      expect(item.fact).toBeTruthy();
      expect(typeof item.revealed).toBe('boolean');
    }
  });

  it('verifies family clean-air quiz questions have valid answers and explanations', () => {
    const quiz = createDefaultQuiz();
    expect(quiz.length).toBeGreaterThanOrEqual(3);

    for (const q of quiz) {
      expect(q.id).toBeTruthy();
      expect(q.q).toBeTruthy();
      expect(q.opts.length).toBeGreaterThanOrEqual(3);
      expect(q.ans).toBeGreaterThanOrEqual(0);
      expect(q.ans).toBeLessThan(q.opts.length);
      expect(q.explain).toBeTruthy();
    }
  });

  it('verifies NGO initiatives and clean air pledge options integrity', () => {
    expect(NGO_WORKS.length).toBeGreaterThan(0);
    for (const ngo of NGO_WORKS) {
      expect(ngo.id).toBeTruthy();
      expect(ngo.orgName).toBeTruthy();
      expect(ngo.focusArea).toBeTruthy();
      expect(ngo.url).toContain('http');
    }

    expect(PLEDGE_OPTIONS.length).toBeGreaterThan(0);
    for (const opt of PLEDGE_OPTIONS) {
      expect(opt.length).toBeGreaterThan(10);
    }
  });
});
