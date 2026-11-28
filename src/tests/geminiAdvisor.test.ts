/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getConfiguredApiKey,
  getApiKeySource,
  setLocalApiKey,
  clearLocalApiKey,
  buildGeminiSystemInstruction,
  buildGeminiContents,
  generateOfflineReply,
  fetchGeminiAdvice,
  getWelcomeGreeting
} from '../services/geminiAdvisor';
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

describe('Gemini Advisor Service & API Key Security', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('prioritizes localStorage API key over environment variable', () => {
    localStorage.setItem('aeroshield_gemini_key', 'local-test-key-12345');
    expect(getConfiguredApiKey()).toBe('local-test-key-12345');
    expect(getApiKeySource()).toBe('local');
  });

  it('correctly sets and clears local API key', () => {
    setLocalApiKey('  my-gemini-key-xyz  ');
    expect(localStorage.getItem('aeroshield_gemini_key')).toBe('my-gemini-key-xyz');
    expect(getApiKeySource()).toBe('local');

    clearLocalApiKey();
    expect(localStorage.getItem('aeroshield_gemini_key')).toBeNull();
  });

  it('builds rich context system instruction containing live metrics and user profile', () => {
    const state = createMockAppState({
      cityId: 'delhi',
      outdoorPm25: 180,
      vulnerability: 'asthma',
      cooking: 'induction',
      lang: 'hi'
    });

    const instruction = buildGeminiSystemInstruction(state);
    expect(instruction).toContain('Delhi');
    expect(instruction).toContain('180');
    expect(instruction).toContain('Asthma / Breathing Care');
    expect(instruction).toContain('Electric / Induction');
    expect(instruction).toContain('Hindi');
    expect(instruction).toContain('AeroShield AI');
  });

  it('builds Gemini contents history structure properly', () => {
    const contents = buildGeminiContents('How to protect against smog?', false, []);
    expect(contents).toHaveLength(1);
    expect(contents[0]?.role).toBe('user');
    expect(contents[0]?.parts[0]?.text).toBe('How to protect against smog?');
  });

  it('returns high-quality offline rule-based advisory for window ventilation query', () => {
    const state = createMockAppState({ outdoorPm25: 220 });

    const reply = generateOfflineReply(state, 'Should I open windows today?');
    expect(reply.text).toBeTruthy();
    expect(reply.impactTag).toContain('Offline Helper');
    expect(reply.text.toLowerCase()).toContain('window');
  });

  it('returns offline advice for commute, indoor hacks, and routine planning', () => {
    const state = createMockAppState({ outdoorPm25: 180, commute: 'car' });

    const commuteReply = generateOfflineReply(state, 'How should I commute to work?');
    expect(commuteReply.text.toLowerCase()).toContain('metro');

    const hackReply = generateOfflineReply(state, 'What indoor air purifier hack works?');
    expect(hackReply.text.toLowerCase()).toContain('hepa');

    const scheduleReply = generateOfflineReply(state, 'Give me a daily routine schedule');
    expect(scheduleReply.text.toLowerCase()).toContain('exercise');

    const pmReply = generateOfflineReply(state, 'What is PM2.5?');
    expect(pmReply.text.toLowerCase()).toContain('pm2.5');
  });

  it('reassures families when outdoor AQI is clean (Satisfactory or Good)', () => {
    const cleanState = createMockAppState({ outdoorPm25: 35 }); // AQI ~58

    const ventReply = generateOfflineReply(cleanState, 'Can I ventilate the room?');
    expect(ventReply.text.toLowerCase()).toContain('comfortable');

    const generalReply = generateOfflineReply(cleanState, 'Is the air safe today?');
    expect(generalReply.text.toLowerCase()).toContain('safe limit');
  });

  it('handles casual greetings with warm, supportive clean-air orientation', () => {
    const state = createMockAppState();

    const reply = generateOfflineReply(state, 'Hello!');
    expect(reply.text.toLowerCase()).toContain('delhi');
    expect(reply.impactTag).toContain('Offline Helper');
  });

  it('provides welcome greeting in selected Indian languages', () => {
    const stateEn = createMockAppState({ lang: 'en' });
    const greetingEn = getWelcomeGreeting(stateEn);
    expect(greetingEn.text).toContain('Welcome to AeroShield AI');

    const stateHi = createMockAppState({ lang: 'hi' });
    const greetingHi = getWelcomeGreeting(stateHi);
    expect(greetingHi.text).toContain('AeroShield AI में स्वागत है');
  });

  it('parses live Gemini API candidate response and strips thinking tags correctly', async () => {
    localStorage.setItem('aeroshield_gemini_key', 'mock-valid-gemini-key');
    const mockApiResponse = {
      candidates: [
        {
          content: {
            parts: [
              { thought: true, text: 'Internal chain of thought' },
              { text: 'Keep windows closed during early morning rush hour.' }
            ]
          }
        }
      ]
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      return {
        ok: true,
        status: 200,
        json: async () => mockApiResponse
      } as Response;
    });

    const state = createMockAppState();
    const reply = await fetchGeminiAdvice(state, 'Is air safe today?', false, []);

    expect(reply).toBe('Keep windows closed during early morning rush hour.');
    expect(reply).not.toContain('Internal chain of thought');
  });

  it('throws descriptive error when no Gemini API key is configured', async () => {
    localStorage.clear();
    vi.stubEnv('VITE_GEMINI_API_KEY', '');
    const state = createMockAppState();

    await expect(fetchGeminiAdvice(state, 'What mask should I wear?', false, [])).rejects.toThrow(
      'No Gemini API key configured'
    );
    vi.unstubAllEnvs();
  });

  it('builds multi-turn chat contents history with alternating user and model turns', () => {
    const history = [
      { role: 'user' as const, text: 'Hello', isLoading: false },
      { role: 'ai' as const, text: 'Hi! How can I help?', isLoading: false },
      { role: 'user' as const, text: 'Is it safe to jog?', isLoading: false },
      { role: 'ai' as const, text: 'Air is moderate right now.', isLoading: false }
    ];

    const contents = buildGeminiContents('What about afternoon?', true, history);
    expect(contents.length).toBeGreaterThan(1);
    expect(contents[contents.length - 1]?.parts[0]?.text).toBe('What about afternoon?');
  });

  it('fails over to secondary model when primary model returns 503 service unavailable', async () => {
    localStorage.setItem('aeroshield_gemini_key', 'mock-valid-gemini-key');
    let callCount = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      callCount++;
      if (callCount === 1) {
        return { ok: false, status: 503 } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: 'Response from secondary model' }] } }]
        })
      } as Response;
    });

    const state = createMockAppState();
    const reply = await fetchGeminiAdvice(state, 'Test failover', false, []);
    expect(reply).toBe('Response from secondary model');
    expect(callCount).toBe(2);
  });

  it('throws immediately on non-retryable 400 bad request without cycling models', async () => {
    localStorage.setItem('aeroshield_gemini_key', 'mock-valid-gemini-key');
    let callCount = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      callCount++;
      return { ok: false, status: 400 } as Response;
    });

    const state = createMockAppState();
    await expect(fetchGeminiAdvice(state, 'Bad request test', false, [])).rejects.toThrow();
    expect(callCount).toBe(1);
  });

  it('handles clearing local API key by passing empty string', () => {
    setLocalApiKey('temporary-key');
    expect(getConfiguredApiKey()).toBe('temporary-key');
    setLocalApiKey('   ');
    expect(localStorage.getItem('aeroshield_gemini_key')).toBeNull();
  });

  it('reports source as none when no key is set', () => {
    localStorage.clear();
    const origEnv = import.meta.env.VITE_GEMINI_API_KEY;
    (import.meta.env as any).VITE_GEMINI_API_KEY = '';
    expect(getApiKeySource()).toBe('none');
    (import.meta.env as any).VITE_GEMINI_API_KEY = origEnv;
  });

  it('aborts active request when a new advice request is initiated', async () => {
    const state = createMockAppState();
    const mockAbort = vi.fn();
    state.activeAiAbortController = { abort: mockAbort } as unknown as AbortController;
    localStorage.setItem('aeroshield_gemini_key', 'test-key');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Here is fresh clean air advice.' }] } }]
      })
    } as Response);

    const advice = await fetchGeminiAdvice(state, 'What are tips for Delhi?', false, []);
    expect(mockAbort).toHaveBeenCalled();
    expect(advice).toContain('fresh clean air advice');
  });
});
