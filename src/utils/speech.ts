/** Built with anti gravity By Vishnu Prasad */
import { stripMarkdownForSpeech } from './dom';

const FEMALE_VOICE_HINTS = [
  'neerja',
  'swara',
  'sapna',
  'pallavi',
  'shruti',
  'tanishaa',
  'aarohi',
  'veena',
  'lekha',
  'heera',
  'kalpana',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'natasha',
  'samantha',
  'serena',
  'ava',
  'allison',
  'zoe',
  'karen',
  'moira',
  'tessa',
  'fiona',
  'zira',
  'hazel',
  'susan',
  'catherine',
  'google uk english female',
  'google हिन्दी',
  'female',
  'woman'
];

const MALE_VOICE_HINTS = [
  'david',
  'mark',
  'ravi',
  'hemant',
  'madhur',
  'prabhat',
  'valluvar',
  'mohan',
  'bashkar',
  'manohar',
  'gagan',
  'rishi',
  'daniel',
  'george',
  'alex',
  'fred',
  'prakash',
  'male'
];

const QUALITY_HINTS = ['natural', 'online', 'neural', 'google', 'premium', 'enhanced'];

function hasAnyHint(text: string, hints: readonly string[]): boolean {
  const lower = text.toLowerCase();
  return hints.some(h => {
    if (h === 'male') {
      return /(?:^|[^a-z])male(?:[^a-z]|$)/.test(lower);
    }
    return lower.includes(h);
  });
}

export function formatTextForElegantSpeech(rawText: string): string {
  return stripMarkdownForSpeech(rawText)
    .replace(/µg\/m³/g, 'micrograms per cubic meter')
    .replace(/CO₂e/g, 'CO2 equivalent')
    .replace(/NO₂/g, 'nitrogen dioxide')
    .replace(/PM2\.5/g, 'PM 2.5')
    .replace(/\s*[•|—]\s*/g, ', ')
    .replace(/\s*:\s*/g, ': ')
    .replace(/\n+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function selectElegantFemaleVoice(
  voices: readonly SpeechSynthesisVoice[],
  targetLocale: string
): { voice: SpeechSynthesisVoice | null; matchedFemale: boolean } {
  if (!voices.length) {
    return { voice: null, matchedFemale: false };
  }

  const targetLower = targetLocale.toLowerCase();
  const baseLang = targetLower.split('-')[0] ?? 'en';

  const sameLangVoices = voices.filter(v => v.lang.toLowerCase().startsWith(baseLang));
  const pool =
    sameLangVoices.length > 0
      ? sameLangVoices
      : baseLang === 'en'
        ? voices.filter(v => v.lang.toLowerCase().startsWith('en'))
        : voices;

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  let bestIsFemale = false;

  for (const voice of pool) {
    const name = `${voice.name} ${voice.voiceURI}`.toLowerCase();
    const lang = voice.lang.toLowerCase();
    let score = 0;

    if (lang === targetLower) score += 45;
    else if (lang.startsWith(baseLang)) score += 25;
    else if (lang === 'en-in' || lang === 'en-gb') score += 10;

    const isFemale = hasAnyHint(name, FEMALE_VOICE_HINTS);
    const isMale = hasAnyHint(name, MALE_VOICE_HINTS);
    const isHighQuality = hasAnyHint(name, QUALITY_HINTS);

    if (isFemale) score += 70;
    if (isMale) score -= 120;
    if (isHighQuality) score += 35;
    if (voice.localService === false && isHighQuality) score += 10;

    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
      bestIsFemale = isFemale && !isMale;
    }
  }

  return { voice: bestVoice, matchedFemale: bestIsFemale };
}

async function getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const current = synth.getVoices();
  if (current.length > 0) return current;

  return new Promise(resolve => {
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      synth.removeEventListener('voiceschanged', finish);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', finish);
    window.setTimeout(finish, 180);
  });
}

export function warmUpSpeechVoices(): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.getVoices();
}

export async function speakWithElegantFemaleVoice(
  rawText: string,
  locale: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): Promise<void> {
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const voices = await getAvailableVoices();
    const { voice, matchedFemale } = selectElegantFemaleVoice(voices, locale);
    const spokenText = formatTextForElegantSpeech(rawText);
    if (!spokenText) {
      callbacks?.onEnd?.();
      return;
    }

    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.lang = voice?.lang || locale;
    if (voice) {
      try {
        utter.voice = voice;
      } catch {
        // Fallback to lang matching if voice assignment is rejected by the browser
      }
    }
    utter.rate = 0.94;
    utter.pitch = matchedFemale ? 1.05 : 1.12;
    utter.volume = 1;

    utter.onstart = () => callbacks?.onStart?.();
    utter.onend = () => callbacks?.onEnd?.();
    utter.onerror = () => callbacks?.onEnd?.();

    synth.speak(utter);
  } catch {
    callbacks?.onEnd?.();
  }
}
