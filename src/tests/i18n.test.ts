/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect } from 'vitest';
import { I18N, LANG_FULL_NAMES } from '../data/i18n';
import type { LanguageCode } from '../types';

describe('Multilingual i18n Dictionary Integrity (7 Indian Languages)', () => {
  const supportedLanguages: LanguageCode[] = ['en', 'hi', 'kn', 'ta', 'te', 'bn', 'mr'];

  it('supports all 7 designated Indian languages in LANG_FULL_NAMES', () => {
    for (const code of supportedLanguages) {
      expect(LANG_FULL_NAMES[code]).toBeDefined();
      expect(typeof LANG_FULL_NAMES[code]).toBe('string');
      expect(LANG_FULL_NAMES[code].length).toBeGreaterThan(0);
    }
  });

  it('has matching complete keys in every language dictionary compared to English', () => {
    const enKeys = Object.keys(I18N.en).sort();

    for (const code of supportedLanguages) {
      const langDict = I18N[code];
      expect(langDict).toBeDefined();

      const langKeys = Object.keys(langDict).sort();
      expect(langKeys).toEqual(enKeys);

      // Verify no empty string or undefined values
      for (const key of enKeys) {
        const val = langDict[key as keyof typeof langDict];
        expect(val).toBeDefined();
        expect(typeof val).toBe('string');
        expect((val as string).trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('has proper regional BCP-47 locale tags in each language dictionary', () => {
    expect(I18N.en.locale).toBe('en-IN');
    expect(I18N.hi.locale).toBe('hi-IN');
    expect(I18N.kn.locale).toBe('kn-IN');
    expect(I18N.ta.locale).toBe('ta-IN');
    expect(I18N.te.locale).toBe('te-IN');
    expect(I18N.bn.locale).toBe('bn-IN');
    expect(I18N.mr.locale).toBe('mr-IN');
  });
});
