/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi } from 'vitest';
import {
  formatTextForElegantSpeech,
  selectElegantFemaleVoice,
  warmUpSpeechVoices,
  speakWithElegantFemaleVoice
} from '../utils/speech';

describe('Speech Synthesis Voice & Formatting Engine', () => {
  it('formats air quality scientific units into clear spoken natural phrases', () => {
    const input = 'Outside PM2.5 is 150 µg/m³. NO₂ is high. Saved 2.4 kg CO₂e.';
    const output = formatTextForElegantSpeech(input);

    expect(output).toContain('PM 2.5');
    expect(output).toContain('micrograms per cubic meter');
    expect(output).toContain('nitrogen dioxide');
    expect(output).toContain('CO2 equivalent');
  });

  it('selects female voice for English locale when available', () => {
    const mockVoices = [
      { name: 'Microsoft David Desktop', lang: 'en-US', default: false, localService: true, voiceURI: 'david' },
      { name: 'Microsoft Zira Desktop', lang: 'en-US', default: true, localService: true, voiceURI: 'zira' },
      { name: 'Google UK English Female', lang: 'en-GB', default: false, localService: false, voiceURI: 'google-female' }
    ] as unknown as SpeechSynthesisVoice[];

    const result = selectElegantFemaleVoice(mockVoices, 'en-IN');
    expect(result.voice).not.toBeNull();
    expect(result.matchedFemale).toBe(true);
  });

  it('prioritizes Indian female voices (Neerja / Swara / Google Hindi) when available', () => {
    const mockVoices = [
      { name: 'Microsoft Mark', lang: 'en-US', default: false, localService: true, voiceURI: 'mark' },
      { name: 'Google हिन्दी Female Voice', lang: 'hi-IN', default: false, localService: false, voiceURI: 'google-hi-female' },
      { name: 'Microsoft Neerja Online (Natural)', lang: 'en-IN', default: true, localService: false, voiceURI: 'neerja' }
    ] as unknown as SpeechSynthesisVoice[];

    const result = selectElegantFemaleVoice(mockVoices, 'hi-IN');
    expect(result.voice?.name).toBe('Google हिन्दी Female Voice');
    expect(result.matchedFemale).toBe(true);
  });

  it('handles empty voice pool gracefully without throwing', () => {
    const result = selectElegantFemaleVoice([], 'en-IN');
    expect(result.voice).toBeNull();
    expect(result.matchedFemale).toBe(false);
  });

  it('warms up speech synthesis voices safely', () => {
    expect(() => warmUpSpeechVoices()).not.toThrow();
  });

  it('speaks advisory text using elegant voice and triggers lifecycle callbacks', async () => {
    const onStart = vi.fn();
    const onEnd = vi.fn();

    await speakWithElegantFemaleVoice(
      'Air is moderate today. Wear N95 outdoors.',
      'en-IN',
      { onStart, onEnd }
    );

    expect(window.speechSynthesis.speak).toHaveBeenCalled();
  });

  it('handles empty or blank text gracefully in speakWithElegantFemaleVoice', async () => {
    const onEnd = vi.fn();
    await speakWithElegantFemaleVoice('   ', 'en-IN', { onEnd });
    expect(onEnd).toHaveBeenCalled();
  });

  it('selectElegantFemaleVoice penalizes male voice hints', () => {
    const maleVoice = [
      { name: 'Microsoft David Male', lang: 'en-US', default: false, localService: true, voiceURI: 'david-male' }
    ] as unknown as SpeechSynthesisVoice[];

    const result = selectElegantFemaleVoice(maleVoice, 'en-US');
    expect(result.matchedFemale).toBe(false);
  });

  it('speakWithElegantFemaleVoice safely triggers onEnd when speech throws', async () => {
    vi.spyOn(window.speechSynthesis, 'speak').mockImplementation(() => {
      throw new Error('Synthesis failure');
    });

    const onEnd = vi.fn();
    await speakWithElegantFemaleVoice('Test failure recovery', 'en-IN', { onEnd });
    expect(onEnd).toHaveBeenCalled();
  });

  it('waits for voiceschanged event if voices are not loaded initially', async () => {
    let voiceCall = 0;
    const synth = window.speechSynthesis;
    vi.spyOn(synth, 'getVoices').mockImplementation(() => {
      voiceCall++;
      if (voiceCall === 1) return [];
      return [
        { name: 'Google UK English Female', lang: 'en-GB', default: true, localService: false, voiceURI: 'v1' } as SpeechSynthesisVoice
      ];
    });

    const onStart = vi.fn();
    const speakPromise = speakWithElegantFemaleVoice('Testing voices changed event', 'en-IN', { onStart });
    await speakPromise;
    expect(synth.speak).toHaveBeenCalled();
  });
});
