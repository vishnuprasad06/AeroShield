/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  generatePledgeCertificateCanvas,
  buildPledgeFileName,
  triggerPledgeDownload,
  sharePledgeCertificate
} from '../services/pledgeCanvas';
import type { AppState, PledgeCardAsset } from '../types';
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

describe('Clean-Air Pledge Certificate Canvas Generator (1080x1080)', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="toastBanner" class="hidden"></div>
    `;
    vi.restoreAllMocks();
  });

  it('formats clean file name from user name', () => {
    expect(buildPledgeFileName('Vishnu Prasad')).toBe('AeroShield_Pledge_Vishnu_Prasad.png');
    expect(buildPledgeFileName('Special?<>Name*')).toBe('AeroShield_Pledge_SpecialName.png');
    expect(buildPledgeFileName('')).toBe('AeroShield_Pledge_Citizen.png');
  });

  it('generates high-resolution 1080x1080 certificate canvas successfully', async () => {
    const state = createMockAppState({
      cityId: 'bengaluru',
      outdoorPm25: 85,
      selectedPledgeText: 'I pledge to use public transit and maintain HEPA filters.'
    });

    const card = await generatePledgeCertificateCanvas(
      state,
      'Vishnu Prasad',
      'I pledge to use public transit and maintain HEPA filters.'
    );

    expect(card.dataUrl).toContain('data:image/png');
    expect(card.fullName).toBe('Vishnu Prasad');
    expect(card.fileName).toContain('AeroShield_Pledge_Vishnu_Prasad.png');
  });

  it('renders certificate card with custom user photo data URL', async () => {
    const state = createMockAppState({
      cityId: 'bengaluru',
      pledgePhotoDataUrl: 'data:image/png;base64,mockUserPhotoBase64'
    });

    const card = await generatePledgeCertificateCanvas(
      state,
      'Vishnu Prasad',
      'I pledge to ride bicycle and maintain indoor plants.'
    );

    expect(card.dataUrl).toBeTruthy();
  });

  it('renders certificate with multi-line pledge text and wraps lines properly', async () => {
    const state = createMockAppState();
    const longPledge = 'This is an extensive multi-sentence clean-air pledge committing our family to maintain True HEPA H13 filtration, use electric induction stoves, switch peak commute to public transit, eliminate waste burning, and plant native trees every year.';
    const card = await generatePledgeCertificateCanvas(state, 'Rajesh Kumar', longPledge);
    expect(card.dataUrl).toBeTruthy();
    expect(card.pledgeText).toBe(longPledge);
  });

  it('triggers download for generated certificate card', () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    triggerPledgeDownload('data:image/png;base64,mockPngData', 'test_pledge.png');
    expect(clickSpy).toHaveBeenCalled();
  });

  it('shares certificate card via Web Share API when supported', async () => {
    const shareSpy = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      share: shareSpy,
      canShare: () => true
    });

    const state = createMockAppState();
    const card: PledgeCardAsset = {
      dataUrl: 'data:image/png;base64,mockPngData',
      blob: new Blob(['fake_png'], { type: 'image/png' }),
      fileName: 'AeroShield_Pledge_Test.png',
      fullName: 'Test User',
      pledgeText: 'I pledge to keep indoor air clean.'
    };

    await sharePledgeCertificate(state, card);
    expect(shareSpy).toHaveBeenCalled();
  });

  it('sharePledgeCertificate triggers direct download when card.blob is null', async () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const state = createMockAppState();
    const card: PledgeCardAsset = {
      dataUrl: 'data:image/png;base64,mockPngData',
      blob: null,
      fileName: 'AeroShield_Pledge_NoBlob.png',
      fullName: 'Citizen',
      pledgeText: 'Pledge text'
    };

    await sharePledgeCertificate(state, card);
    expect(clickSpy).toHaveBeenCalled();
  });

  it('sharePledgeCertificate falls back to download when Web Share throws', async () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    Object.assign(navigator, {
      share: vi.fn().mockRejectedValue(new Error('Share error')),
      canShare: () => true
    });

    const state = createMockAppState();
    const card: PledgeCardAsset = {
      dataUrl: 'data:image/png;base64,mockPngData',
      blob: new Blob(['fake_png'], { type: 'image/png' }),
      fileName: 'AeroShield_Pledge_Fallback.png',
      fullName: 'Citizen',
      pledgeText: 'Pledge text'
    };

    await sharePledgeCertificate(state, card);
    expect(clickSpy).toHaveBeenCalled();
  });

  it('renders certificate card with portrait photo data URL', async () => {
    const state = createMockAppState({
      cityId: 'bengaluru',
      pledgePhotoDataUrl: 'data:image/png;base64,portrait_photo'
    });
    const card = await generatePledgeCertificateCanvas(state, 'Priya S', 'Clean air pledge');
    expect(card.dataUrl).toBeTruthy();
  });

  it('renders certificate card smoothly even when user photo fails to load', async () => {
    const state = createMockAppState({
      cityId: 'bengaluru',
      pledgePhotoDataUrl: 'data:image/png;base64,error-fail'
    });
    const card = await generatePledgeCertificateCanvas(state, 'Priya S', 'Clean air pledge');
    expect(card.dataUrl).toBeTruthy();
  });
});
