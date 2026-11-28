/** Built with anti gravity By Vishnu Prasad */
import { LANG_FULL_NAMES } from '../data/i18n';
import type { AppState, ChatMessage, GeminiSystemContext, LanguageCode } from '../types';
import { computeMetrics, getCityDisplayName, getSetupLabels } from './airQuality';

const GEMINI_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.7-flash',
  'gemini-3.8-flash'
] as const;

const MODEL_TIMEOUT_MS = 8500;
const RETRYABLE_HTTP_STATUSES = new Set([404, 429, 500, 502, 503, 504]);

class NonRetryableGeminiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NonRetryableGeminiError';
  }
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiContent {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiPart[];
  };
}

interface GeminiGenerateResponse {
  candidates?: GeminiCandidate[];
}

export interface AdvisorReply {
  readonly text: string;
  readonly impactTag: string;
}

export function getConfiguredApiKey(): string {
  try {
    const localKey = localStorage.getItem('aeroshield_gemini_key');
    if (typeof localKey === 'string' && localKey.trim()) {
      return localKey.trim();
    }
  } catch {}

  const raw = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getApiKeySource(): 'env' | 'local' | 'none' {
  try {
    const localKey = localStorage.getItem('aeroshield_gemini_key');
    if (typeof localKey === 'string' && localKey.trim()) {
      return 'local';
    }
  } catch {}

  const raw = import.meta.env.VITE_GEMINI_API_KEY;
  if (typeof raw === 'string' && raw.trim()) {
    return 'env';
  }

  return 'none';
}

export function setLocalApiKey(key: string): void {
  try {
    const clean = key.trim();
    if (clean) {
      localStorage.setItem('aeroshield_gemini_key', clean);
    } else {
      localStorage.removeItem('aeroshield_gemini_key');
    }
  } catch {}
}

export function clearLocalApiKey(): void {
  try {
    localStorage.removeItem('aeroshield_gemini_key');
  } catch {}
}

export function buildGeminiSystemInstruction(state: AppState): string {
  const metrics = computeMetrics(state);
  const cityName = getCityDisplayName(state);
  const { vulnLabel, commuteLabel, cookingLabel } = getSetupLabels(state);
  const langName = LANG_FULL_NAMES[state.lang] || 'English';

  const contextPayload: GeminiSystemContext = {
    city: cityName,
    outdoor_pm25_ug_m3: metrics.outdoorPm,
    cpcb_aqi: metrics.outdoorAqi,
    cpcb_aqi_category: metrics.outdoorMeta.label,
    indoor_pm25_ug_m3: metrics.indoorPm,
    exposure_cut_percent: metrics.totalExposureDrop,
    co2e_avoided_kg_per_week: parseFloat(metrics.co2Saved),
    household_priority: vulnLabel,
    primary_commute: commuteLabel,
    cooking_and_home_setup: cookingLabel,
    active_indoor_protections: state.hacks.filter(h => h.active).map(h => h.title),
    active_sustainable_habits: state.alternatives.filter(a => a.active).map(a => a.title),
    selected_ui_language: langName
  };

  return [
    'You are AeroShield AI, a warm, practical everyday clean-air helper for Indian households.',
    `CRITICAL LANGUAGE RULE: Respond strictly in ${langName}.`,
    'Follow these strict rules:',
    '- If the user sends a simple greeting (like "hi" or "hello"), reply warmly in 1–2 sentences mentioning their current city AQI briefly and inviting them to ask about walks, home air, masks, or PM2.5.',
    '- If the user asks what PM2.5, AQI, or smog is, explain it simply in plain everyday language (tiny invisible soot/smoke bits 20–30x thinner than a human hair that reach deep into lungs) and relate it briefly to their live city number.',
    '- For advice questions, keep responses concise: under 90 words or 3–4 short actionable bullet points.',
    '- Tailor advice to their current AQI category: if AQI is Good (<=50) or Satisfactory (<=100), reassure them outdoor air is fine instead of telling them to stay sealed indoors.',
    '- Ground guidance in CPCB NAQI (24-hr PM2.5 NAAQS: 60 µg/m³) and WHO 2021 guidelines (24-hr PM2.5: 15 µg/m³).',
    '- Never diagnose medical conditions; advise consulting a doctor if breathing difficulty occurs.',
    '',
    'Current Household & Air-Quality Context (JSON):',
    JSON.stringify(contextPayload, null, 2)
  ].join('\n');
}

export function buildGeminiContents(
  promptText: string,
  includeRecentHistory: boolean,
  historySource: readonly ChatMessage[]
): GeminiContent[] {
  const contents: GeminiContent[] = [];

  if (includeRecentHistory) {
    const recent = historySource.filter(m => !m.isLoading && m.text).slice(-6);
    let startedWithUser = false;

    for (const msg of recent) {
      const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';
      if (!startedWithUser) {
        if (role !== 'user') continue;
        startedWithUser = true;
      }
      const prev = contents[contents.length - 1];
      if (prev && prev.role === role) continue;
      contents.push({ role, parts: [{ text: msg.text }] });
    }

    while (contents.length > 0 && contents[contents.length - 1]?.role === 'user') {
      contents.pop();
    }
  }

  contents.push({ role: 'user', parts: [{ text: promptText }] });
  return contents;
}

function extractReplyText(data: GeminiGenerateResponse): string {
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter(p => !p.thought && typeof p.text === 'string')
    .map(p => p.text ?? '')
    .join('')
    .trim();
}

async function requestSingleModel(
  model: string,
  apiKey: string,
  requestBody: string,
  callerSignal: AbortSignal
): Promise<string> {
  const attemptController = new AbortController();
  const onCallerAbort = () => attemptController.abort(callerSignal.reason);
  callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  const timeoutId = window.setTimeout(
    () => attemptController.abort(new DOMException(`Timed out on ${model}`, 'TimeoutError')),
    MODEL_TIMEOUT_MS
  );

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: attemptController.signal,
      body: requestBody
    });

    if (!response.ok) {
      const msg = `Gemini API HTTP ${response.status} (${model})`;
      if (RETRYABLE_HTTP_STATUSES.has(response.status)) {
        throw new Error(msg);
      }
      throw new NonRetryableGeminiError(msg);
    }

    const data = (await response.json()) as GeminiGenerateResponse;
    const replyText = extractReplyText(data);
    if (!replyText) {
      throw new Error(`Empty response from ${model}`);
    }
    return replyText;
  } finally {
    window.clearTimeout(timeoutId);
    callerSignal.removeEventListener('abort', onCallerAbort);
  }
}

export async function fetchGeminiAdvice(
  state: AppState,
  promptText: string,
  includeRecentHistory: boolean,
  historySource: readonly ChatMessage[]
): Promise<string> {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    throw new Error('No Gemini API key configured');
  }

  if (state.activeAiAbortController) {
    state.activeAiAbortController.abort();
  }
  const callerController = new AbortController();
  state.activeAiAbortController = callerController;

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: buildGeminiSystemInstruction(state) }]
    },
    contents: buildGeminiContents(promptText, includeRecentHistory, historySource),
    generationConfig: {
      temperature: 0.45,
      maxOutputTokens: 1024
    }
  });

  try {
    let lastError: Error | null = null;

    for (const model of GEMINI_MODELS) {
      if (callerController.signal.aborted) {
        throw new DOMException('Request superseded', 'AbortError');
      }
      try {
        return await requestSingleModel(model, apiKey, requestBody, callerController.signal);
      } catch (err) {
        if (callerController.signal.aborted || err instanceof NonRetryableGeminiError) {
          throw err;
        }
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    throw lastError ?? new Error('All Gemini models failed');
  } finally {
    if (state.activeAiAbortController === callerController) {
      state.activeAiAbortController = null;
    }
  }
}

export function generateOfflineReply(state: AppState, query: string): AdvisorReply {
  const m = computeMetrics(state);
  const cityName = getCityDisplayName(state);
  const q = query.trim().toLowerCase();
  const vulnText =
    state.vulnerability === 'asthma'
      ? 'asthma/respiratory care'
      : state.vulnerability === 'kids_elderly'
        ? 'children and elderly family members'
        : 'healthy adults';

  if (/^(hi|hello|hey|namaste|hii+|hola|good\s*(morning|afternoon|evening))\b[!.?]*$/i.test(q)) {
    const statusNote =
      m.outdoorAqi <= 100
        ? `Air outside is ${m.outdoorMeta.label.toLowerCase()} right now—great for normal outdoor walks and opening windows!`
        : `Air outside is ${m.outdoorMeta.label}, so keeping home air clean (~${m.indoorPm} µg/m³) will help protect your family.`;
    return {
      text: `Hi! In ${cityName}, outside air is currently ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi} — ${m.outdoorMeta.label}). ${statusNote} Ask me anything about safe walk times, masks, purifiers, or commuting!`,
      impactTag: `Offline Helper • AQI ${m.outdoorAqi} (${m.outdoorMeta.label})`
    };
  }

  if (q.includes('hack') || q.includes('indoor') || q.includes('cost') || q.includes('purifier') || q.includes('jugaad')) {
    return {
      text: `In ${cityName} (${m.outdoorPm} µg/m³ outside PM2.5), your active indoor protections bring home air down to ~${m.indoorPm} µg/m³ (${m.indoorMeta.label}). Use a certified True HEPA H13 purifier with a sealed housing rather than DIY fans or wet cloths, and combine with damp mopping and kitchen exhaust.`,
      impactTag: `Offline Helper • Home ${m.indoorPm} µg/m³`
    };
  }

  if (q.includes('commute') || q.includes('metro') || q.includes('car') || q.includes('mask') || q.includes('switch')) {
    const commuteTip =
      state.commute === 'car' || state.commute === 'twowheeler'
        ? `Switching your ${state.commute === 'car' ? 'car' : 'two-wheeler'} trips to Metro/bus + wearing a sealed N95 on busy roads cuts inhaled smoke and avoids ~12.6 kg CO₂e/week.`
        : `Since you already use ${state.commute === 'metro' ? 'Metro/Bus' : 'WFH'}, carrying a snug N95 for dusty traffic junctions cuts roadside exposure by ~32%.`;
    return {
      text: `${commuteTip} Overall, your active choices cut daily PM2.5 exposure by ${m.totalExposureDrop}% and save ${m.co2Saved} kg CO₂e/week.`,
      impactTag: `Offline Helper • -${m.totalExposureDrop}% dose`
    };
  }

  if (q.includes('ventilat') || q.includes('window') || q.includes('open') || q.includes('when')) {
    if (m.outdoorAqi <= 100) {
      return {
        text: `Outside air in ${cityName} is ${m.outdoorMeta.label} (AQI ${m.outdoorAqi}, ${m.outdoorPm} µg/m³), so cross-ventilating your home is comfortable right now—just avoid peak rush-hour road dust if you live beside a busy street.`,
        impactTag: `Offline Helper • Safe to ventilate`
      };
    }
    return {
      text: `In high-smog hours (${cityName}: AQI ${m.outdoorAqi}), avoid opening windows before 10:30 AM or after 5:30 PM when cold inversions trap exhaust near ground level. Your safest cross-ventilation window is 1:00 PM – 3:30 PM for 15–20 minutes.`,
      impactTag: 'Offline Helper • Best window: 1:00–3:30 PM'
    };
  }

  if (q.includes('schedule') || q.includes('routine') || q.includes('plan') || q.includes('family')) {
    if (m.outdoorAqi <= 100) {
      return {
        text: `Today's plan for ${vulnText} in ${cityName} (AQI ${m.outdoorAqi} — ${m.outdoorMeta.label}): Air quality is safe for normal outdoor walks and park time. Keep kitchen exhaust on while frying, damp-mop dust, and prefer Metro or carpooling for busy road errands.`,
        impactTag: `Offline Helper • AQI ${m.outdoorAqi} (${m.outdoorMeta.label})`
      };
    }
    return {
      text: `Today's plan for ${vulnText} in ${cityName} (AQI ${m.outdoorAqi} — ${m.outdoorMeta.label}): Keep morning exercise indoors, wear an N95 or use Metro during 8–10 AM traffic, air out rooms briefly at 1:30 PM, run kitchen exhaust at dinner, and keep bedroom HEPA on overnight (~${m.indoorPm} µg/m³).`,
      impactTag: `Offline Helper • -${m.totalExposureDrop}% dose`
    };
  }

  if (
    q.includes('pm2.5') ||
    q.includes('pm 2.5') ||
    q.includes('particulate') ||
    /\baqi\b/.test(q) ||
    /\bwhat(?:'s| is)\s+(?:smog|air pollution)\b/.test(q) ||
    /\bwt\s+is\b/.test(q)
  ) {
    return {
      text: `PM2.5 means tiny invisible dust and smoke particles (20–30x thinner than a human hair) from traffic, burning, and cooking smoke that can reach deep into the lungs. Right now in ${cityName}, outdoor PM2.5 is ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi} — ${m.outdoorMeta.label}; India 24-hr safe limit is 60 µg/m³, WHO goal is 15 µg/m³).`,
      impactTag: 'Offline Helper • Learn PM2.5'
    };
  }

  if (m.outdoorAqi <= 100) {
    return {
      text: `For ${vulnText} in ${cityName}, air is currently ${m.outdoorMeta.label} (${m.outdoorPm} µg/m³ PM2.5, AQI ${m.outdoorAqi}) and within India's 60 µg/m³ safe limit. Enjoy outdoor time normally, use kitchen exhaust while cooking, and keep indoor air fresh (~${m.indoorPm} µg/m³).`,
      impactTag: `Offline Helper • Home ${m.indoorPm} µg/m³`
    };
  }

  return {
    text: `For ${vulnText} in ${cityName} (${m.outdoorPm} µg/m³ PM2.5, AQI ${m.outdoorAqi}), outdoor air is ${Math.round((m.outdoorPm / 15) * 10) / 10}x the WHO 24-hr guideline (15 µg/m³). Keep your home air sealed (~${m.indoorPm} µg/m³ with current protections), step out around 1–4 PM, and use N95 + clean transit to cut your daily dose by ${m.totalExposureDrop}%.`,
    impactTag: `Offline Helper • Home ${m.indoorPm} µg/m³`
  };
}

export function getWelcomeGreeting(state: AppState): ChatMessage {
  const m = computeMetrics(state);
  const cityName = getCityDisplayName(state);

  const greetings: Record<LanguageCode, string> = {
    en: `Welcome to AeroShield AI. ${cityName} is currently at ${m.outdoorPm} µg/m³ PM2.5 (CPCB AQI ${m.outdoorAqi} — ${m.outdoorMeta.label}). With your active indoor protections and transit choices, indoor exposure drops to ~${m.indoorPm} µg/m³ (${m.totalExposureDrop}% overall dose reduction).`,
    hi: `AeroShield AI में स्वागत है। ${cityName} में अभी PM2.5 ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi}) है। आपके सक्रिय उपायों से घर के अंदर प्रदूषण ~${m.indoorPm} µg/m³ तक कम हो जाता है (${m.totalExposureDrop}% कम जोखिम)।`,
    kn: `AeroShield AI ಗೆ ಸ್ವಾಗತ. ${cityName} ನಲ್ಲಿ ಪ್ರಸ್ತುತ PM2.5 ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi}) ಇದೆ. ನಿಮ್ಮ ಒಳಾಂಗಣ ಕ್ರಮಗಳಿಂದ ಒಳಗಿನ ಗಾಳಿ ~${m.indoorPm} µg/m³ ಗೆ ಇಳಿಯುತ್ತದೆ (${m.totalExposureDrop}% ಕಡಿಮೆ ಅಪಾಯ).`,
    ta: `AeroShield AI-க்கு வரவேற்கிறோம். ${cityName}-ல் தற்போது PM2.5 ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi}) உள்ளது. உங்கள் உள்ளரங்க நடவடிக்கைகளால் வீட்டுக்குள் மாசு ~${m.indoorPm} µg/m³ ஆக குறைகிறது (${m.totalExposureDrop}% குறைந்த பாதிப்பு).`,
    te: `AeroShield AI కు స్వాగతం. ${cityName} లో ప్రస్తుతం PM2.5 ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi}) ఉంది. మీ ఇండోర్ చర్యలతో లోపలి గాలి ~${m.indoorPm} µg/m³ కు తగ్గుతుంది (${m.totalExposureDrop}% తక్కువ ముప్పు).`,
    bn: `AeroShield AI-তে স্বাগতম। ${cityName}-এ এখন PM2.5 ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi})। আপনার সক্রিয় পদক্ষেপে ঘরের ভেতরের দূষণ ~${m.indoorPm} µg/m³-এ নেমে আসে (${m.totalExposureDrop}% কম ঝুঁকি)।`,
    mr: `AeroShield AI मध्ये स्वागत आहे. ${cityName} मध्ये सध्या PM2.5 ${m.outdoorPm} µg/m³ (CPCB AQI ${m.outdoorAqi}) आहे. तुमच्या उपायांमुळे घरातील प्रदूषण ~${m.indoorPm} µg/m³ पर्यंत कमी होते (${m.totalExposureDrop}% कमी धोका).`
  };

  return {
    role: 'ai',
    text: greetings[state.lang],
    impactTag: `Home ${m.indoorPm} µg/m³ • -${m.totalExposureDrop}% dose`
  };
}
