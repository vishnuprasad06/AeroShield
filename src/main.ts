/** Built with anti gravity By Vishnu Prasad */
import './style.css';
import {
  ArrowLeft,
  Award,
  Bot,
  BookOpen,
  Camera,
  Check,
  Clock,
  CloudFog,
  Download,
  ExternalLink,
  Home,
  ImagePlus,
  Leaf,
  LocateFixed,
  MapPin,
  Mic,
  Microscope,
  Radio,
  RotateCcw,
  Send,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  TrendingDown,
  Users,
  Volume2,
  createIcons
} from 'lucide';
import { renderCharts } from './components/charts';
import { CITIES, PAGE_ROUTES } from './data/cities';
import {
  NGO_WORKS,
  PLEDGE_OPTIONS,
  createDefaultAlternatives,
  createDefaultCommunityPledges,
  createDefaultHacks,
  createDefaultMyths,
  createDefaultQuiz,
  getTailoredAlternatives
} from './data/content';
import { I18N } from './data/i18n';
import {
  autoDetectLiveCityAqi,
  computeMetrics,
  fetchLiveCityAqi,
  getCityDisplayName,
  type LiveCityFetchOutcome
} from './services/airQuality';
import {
  clearLocalApiKey,
  fetchGeminiAdvice,
  generateOfflineReply,
  getApiKeySource,
  getConfiguredApiKey,
  getWelcomeGreeting,
  setLocalApiKey
} from './services/geminiAdvisor';
import {
  generatePledgeCertificateCanvas,
  sharePledgeCertificate,
  triggerPledgeDownload
} from './services/pledgeCanvas';
import type {
  AppState,
  CityId,
  CommuteType,
  CookingSetup,
  LanguageCode,
  MythItem,
  QuizQuestion,
  SocialPlatform,
  TabId,
  VulnerabilityLevel
} from './types';
import {
  escapeHtml,
  formatAiMessageHtml,
  getRequiredElement,
  showToast
} from './utils/dom';
import { speakWithElegantFemaleVoice, warmUpSpeechVoices } from './utils/speech';

const LUCIDE_ICONS = {
  ArrowLeft,
  Award,
  Bot,
  BookOpen,
  Camera,
  Check,
  Clock,
  CloudFog,
  Download,
  ExternalLink,
  Home,
  ImagePlus,
  Leaf,
  LocateFixed,
  MapPin,
  Mic,
  Microscope,
  Radio,
  RotateCcw,
  Send,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  TrendingDown,
  Users,
  Volume2
};

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly results: { readonly [index: number]: SpeechRecognitionResultLike };
}

interface SpeechRecognitionInstance {
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const myths: MythItem[] = createDefaultMyths();
const quizQuestions: QuizQuestion[] = createDefaultQuiz();

const state: AppState = {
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
  generatedPledgeCard: null
};

function renderLucideIcons(): void {
  createIcons({ icons: LUCIDE_ICONS });
}

function cancelPendingAiRequest(): void {
  if (state.activeAiAbortController) {
    state.activeAiAbortController.abort();
    state.activeAiAbortController = null;
  }
  state.aiRequestCounter++;
}

function initWelcomeChat(): void {
  state.chatHistory = [getWelcomeGreeting(state)];
}

function applyLiveOutcome(outcome: LiveCityFetchOutcome, showNotification: boolean): boolean {
  const pill = getRequiredElement('liveStatusPill');
  if (outcome.ok && outcome.pm25 !== undefined) {
    state.cityId = 'custom';
    state.customCityName = outcome.cityLabel ?? 'Your Location';
    state.outdoorPm25 = outcome.pm25;
    state.liveHourlyPm25 = outcome.hourlyPm25 ?? null;
    state.liveHourlyLabels = outcome.hourlyLabels ?? null;

    getRequiredElement<HTMLSelectElement>('citySelect').value = 'custom';
    getRequiredElement<HTMLInputElement>('pmSlider').value = String(Math.min(400, outcome.pm25));
    pill.textContent = outcome.sourceLabel ?? `Live: ${state.customCityName.split(',')[0]}`;
    pill.className = 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 sm:text-[11px]';

    if (state.chatHistory.length <= 1 && !state.activeAiAbortController) {
      initWelcomeChat();
    }
    updateAll();
    if (showNotification) {
      showToast(`Live air quality loaded for ${state.customCityName}: ${outcome.pm25} µg/m³`);
    }
    return true;
  }

  if (outcome.errorReason === 'not_found') {
    if (showNotification) showToast('City not found. Try a larger nearby city.');
    return false;
  }

  pill.textContent = 'Default preset (Delhi NCR)';
  pill.className = 'rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 sm:text-[11px]';
  if (showNotification) {
    showToast('Could not detect live location; using local preset.');
  }
  return false;
}

async function runAutoLocationFetch(showNotification = false): Promise<void> {
  const pill = getRequiredElement('liveStatusPill');
  pill.textContent = 'Detecting location...';
  pill.className = 'rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:text-[11px]';
  const outcome = await autoDetectLiveCityAqi();
  applyLiveOutcome(outcome, showNotification);
}

function applyTranslations(): void {
  const dict = I18N[state.lang];
  getRequiredElement('appSubtitle').textContent = dict.appSubtitle;

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n as keyof typeof dict | undefined;
    if (key && dict[key]) {
      el.textContent = dict[key];
    }
  });
}

function renderChat(): void {
  const el = getRequiredElement('chatMessages');
  el.innerHTML = state.chatHistory
    .map(msg => {
      if (msg.role === 'user') {
        return `<div class="flex justify-end"><div class="max-w-[85%] rounded-2xl rounded-br-sm bg-slate-900 px-3.5 py-2 text-xs text-white sm:px-4 sm:py-2.5 sm:text-sm">${escapeHtml(msg.text)}</div></div>`;
      }
      if (msg.isLoading) {
        return `
          <div class="flex justify-start" aria-live="polite">
            <div class="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900 sm:px-4 sm:py-3 sm:text-sm">
              <span class="flex items-center gap-1" aria-hidden="true">
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600" style="animation-delay:0ms"></span>
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600" style="animation-delay:150ms"></span>
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600" style="animation-delay:300ms"></span>
              </span>
              <span>Getting tailored advice...</span>
            </div>
          </div>`;
      }
      return `
        <div class="flex justify-start">
          <div class="max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 sm:px-4 sm:py-3 sm:text-sm">
            <div class="space-y-1">${formatAiMessageHtml(msg.text)}</div>
            ${
              msg.impactTag
                ? `<div class="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 sm:text-[11px]">${escapeHtml(msg.impactTag)}</div>`
                : ''
            }
          </div>
        </div>`;
    })
    .join('');

  el.scrollTop = el.scrollHeight;
}

function renderKpis(): void {
  const m = computeMetrics(state);
  const cityName = getCityDisplayName(state);
  const vulnText =
    state.vulnerability === 'asthma'
      ? 'Asthma Care'
      : state.vulnerability === 'kids_elderly'
        ? 'Kids & Elderly'
        : 'Adults';

  getRequiredElement('mobileProfileSummary').textContent = `${cityName} • ${m.outdoorPm} µg/m³ • ${vulnText}`;
  getRequiredElement('pmSliderValue').textContent = `${m.outdoorPm} µg/m³`;
  getRequiredElement('outdoorAqiNum').textContent = String(m.outdoorAqi);
  getRequiredElement('outdoorPmLabel').textContent = `${m.outdoorPm} µg/m³`;

  const badge = getRequiredElement('aqiBadge');
  badge.textContent = m.outdoorMeta.label;
  badge.className = `shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold sm:text-xs ${m.outdoorMeta.badge}`;

  const ratioNaaqs = (m.outdoorPm / 60).toFixed(1);
  getRequiredElement('outdoorHealthNote').textContent =
    m.outdoorPm > 60 ? `${ratioNaaqs}x above India safe limit` : 'Within India safe limit (60)';

  getRequiredElement('indoorPmNum').textContent = String(m.indoorPm);
  const pctCut = Math.round(((m.outdoorPm - m.indoorPm) / m.outdoorPm) * 100);
  getRequiredElement('indoorCategoryNote').textContent = `${m.indoorMeta.label} • -${pctCut}% cleaner`;
  getRequiredElement('exposureDropNum').textContent = `${m.totalExposureDrop}%`;
  getRequiredElement('co2SavedNum').textContent = m.co2Saved;
}

function renderTopMoves(): void {
  const m = computeMetrics(state);
  const hepaHack = state.hacks.find(h => h.id === 'hepa');
  const moves: Array<{ title: string; impact: string; actionTab: TabId }> = [];

  if (!hepaHack?.active) {
    moves.push({
      title: 'Turn On True HEPA Air Purifier in Bedroom',
      impact: 'Drops sleeping PM2.5 by ~55% (no DIY tricks)',
      actionTab: 'indoor'
    });
  } else {
    moves.push({
      title: 'Keep Bedroom HEPA Running Overnight',
      impact: `Holds home air near ${m.indoorPm} µg/m³ while outside is ${m.outdoorPm}`,
      actionTab: 'indoor'
    });
  }

  if (state.commute === 'car' || state.commute === 'twowheeler') {
    moves.push({
      title: 'Take Metro / Carpool + Wear a Snug N95',
      impact: 'Cuts traffic smoke inhaled & saves 12.6 kg CO₂e/wk',
      actionTab: 'indoor'
    });
  } else {
    moves.push({
      title: 'Follow Today’s Low-Emission Schedule',
      impact: 'Step out during 1–4 PM cleaner air window',
      actionTab: 'routine'
    });
  }

  moves.push({
    title: 'Join Indian Clean-Air NGOs & Tree Drives',
    impact: 'Follow NGO updates on X, Reddit & YouTube',
    actionTab: 'community'
  });

  getRequiredElement('topMovesList').innerHTML = moves
    .map(
      mv => `
      <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5">
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-slate-900">${escapeHtml(mv.title)}</p>
          <p class="text-[11px] text-slate-600">${escapeHtml(mv.impact)}</p>
        </div>
        <button type="button" data-jump="${mv.actionTab}" class="jump-btn shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-slate-200 hover:bg-emerald-50">View</button>
      </div>`
    )
    .join('');

  document.querySelectorAll<HTMLButtonElement>('.jump-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab((btn.dataset.jump ?? 'overview') as TabId);
    });
  });
}

function renderRoutine(): void {
  const m = computeMetrics(state);
  const cityName = getCityDisplayName(state);
  const vulnLabel =
    state.vulnerability === 'asthma'
      ? 'Asthma / Breathing Care'
      : state.vulnerability === 'kids_elderly'
        ? 'Kids & Elderly Parents'
        : 'Healthy Adults';

  getRequiredElement('routineSubtitle').textContent = `Tailored for ${vulnLabel} in ${cityName} (Outside AQI ${m.outdoorAqi} — ${m.outdoorMeta.label})`;

  const highSmog = m.outdoorAqi > 200;
  const moderateSmog = m.outdoorAqi > 100 && m.outdoorAqi <= 200;

  const slots = [
    {
      time: '06:30 – 09:30 AM',
      title: highSmog ? 'Morning Peak Smog — Exercise Indoors' : 'Morning Air Check — Gentle Start',
      badge: highSmog ? 'Stay Indoors' : moderateSmog ? 'Light Caution' : 'Normal Activity',
      badgeClass: highSmog
        ? 'bg-rose-100 text-rose-800'
        : moderateSmog
          ? 'bg-amber-100 text-amber-800'
          : 'bg-emerald-100 text-emerald-800',
      desc: highSmog
        ? 'Keep morning walks, yoga, or kids’ play inside with windows closed. Cold morning air traps overnight traffic and wood smoke near the ground.'
        : 'Keep heavy jogging away from main roads; prefer shaded neighborhood parks or indoor stretching.',
      impact: 'Skips the heaviest morning exhaust and soot spike of the day.'
    },
    {
      time: '09:30 – 11:30 AM',
      title: state.commute === 'wfh' ? 'Clean Work-From-Home Focus Block' : 'Low-Emission Travel Routine',
      badge: 'Lower Exhaust',
      badgeClass: 'bg-sky-100 text-sky-800',
      desc:
        state.commute === 'car'
          ? 'Switch car AC to Recirculate (keeps outside traffic fumes out), turn off engine at red lights >15s, or take the Metro/carpool 3 days a week.'
          : state.commute === 'twowheeler'
            ? 'Wear a snug N95 mask under your helmet, avoid waiting right behind diesel buses, and consider Metro on Poor+ AQI days.'
            : 'Take Metro/electric bus with a fitted N95 mask at busy junctions, or combine errands to skip extra road trips.',
      impact: 'Cuts roadside soot inhaled and avoids ~12.6 kg CO₂e per week when shifting solo car/bike rides.'
    },
    {
      time: '01:00 – 03:30 PM',
      title: 'Afternoon Sunlight Window — Air Out Your Home',
      badge: 'Best Outdoor Slot',
      badgeClass: 'bg-emerald-100 text-emerald-800',
      desc: 'Warm midday air lifts trapped smog. Open opposite windows for 15–20 minutes to bring in fresh oxygen, and run outdoor errands or kids’ outdoor play now.',
      impact: 'Flushes stale indoor CO₂ when outdoor PM2.5 dips to its daily low.'
    },
    {
      time: '06:00 – 09:30 PM',
      title: 'Clean Evening Kitchen & Door Sealing',
      badge: 'Stop Indoor Smoke',
      badgeClass: 'bg-amber-100 text-amber-800',
      desc:
        state.cooking === 'induction'
          ? 'Cook with lids on and exhaust fan running; skip agarbatti or candles so your clean electric kitchen stays spotless.'
          : 'Turn on the kitchen exhaust fan before lighting the stove, cover pots with lids, use an electric kettle for tea/water, and shut doors before night smog builds.',
      impact: 'Prevents indoor frying smoke and stove fumes from piling onto night-time outdoor smog.'
    },
    {
      time: '10:00 PM – 06:00 AM',
      title: 'Clean-Air Sleep Recovery',
      badge: '8-Hr Lung Rest',
      badgeClass: 'bg-emerald-100 text-emerald-800',
      desc: `Close bedroom doors/windows with rubber gap seals and run a certified True HEPA purifier on quiet mode to hold room air around ~${m.indoorPm} µg/m³.`,
      impact: 'Gives kids, seniors, and your whole family 8 uninterrupted hours of clean breathing.'
    }
  ];

  getRequiredElement('routineTimeline').innerHTML = slots
    .map(
      s => `
      <div class="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-500">${s.time}</span>
            <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.badgeClass}">${s.badge}</span>
          </div>
          <h4 class="mt-1.5 text-sm font-bold text-slate-900">${escapeHtml(s.title)}</h4>
          <p class="mt-1 text-xs leading-relaxed text-slate-600">${escapeHtml(s.desc)}</p>
        </div>
        <p class="mt-2.5 border-t border-slate-200/80 pt-2 text-[11px] font-semibold text-emerald-700">Why it helps: ${escapeHtml(s.impact)}</p>
      </div>`
    )
    .join('');
}

function renderHacksAndAlts(): void {
  const activeHacks = state.hacks.filter(h => h.active).length;
  getRequiredElement('activeHacksCount').textContent = `${activeHacks} active`;

  getRequiredElement('hacksContainer').innerHTML = state.hacks
    .map(
      h => `
      <label class="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${h.active ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white hover:bg-slate-50'}">
        <input type="checkbox" data-hack="${h.id}" ${h.active ? 'checked' : ''} class="hack-toggle mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center justify-between gap-1.5">
            <span class="text-sm font-bold text-slate-900">${escapeHtml(h.title)}</span>
            <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">-${h.reductionPct}% PM2.5 • ${escapeHtml(h.cost)}</span>
          </div>
          <p class="mt-1 text-xs text-slate-600">${escapeHtml(h.impact)}</p>
        </div>
      </label>`
    )
    .join('');

  document.querySelectorAll<HTMLInputElement>('.hack-toggle').forEach(cb => {
    cb.addEventListener('change', () => {
      const item = state.hacks.find(x => x.id === cb.dataset.hack);
      if (item) item.active = cb.checked;
      updateAll();
    });
  });

  const tailoredAlts = getTailoredAlternatives(state);
  const activeAlts = tailoredAlts.filter(a => a.active).length;
  const cityName = getCityDisplayName(state);

  getRequiredElement('activeAltsCount').textContent = `${activeAlts} active`;
  getRequiredElement('tailoredAltsSub').textContent = `Personalized for ${cityName} and your daily commute/kitchen choices`;

  getRequiredElement('altsContainer').innerHTML = tailoredAlts
    .map(
      a => `
      <label class="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${a.active ? 'border-sky-300 bg-sky-50/50' : 'border-slate-200 bg-white hover:bg-slate-50'}">
        <input type="checkbox" data-alt="${a.id}" ${a.active ? 'checked' : ''} class="alt-toggle mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center justify-between gap-1.5">
            <span class="text-sm font-bold text-slate-900">${escapeHtml(a.title)}</span>
            <span class="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">${a.co2KgPerWeek > 0 ? `${a.co2KgPerWeek} kg CO₂e/wk` : `-${a.exposureDropPct}% inhaled`}</span>
          </div>
          ${a.tailoredReason ? `<p class="mt-1 text-[11px] font-semibold text-sky-800">${escapeHtml(a.tailoredReason)}</p>` : ''}
          <p class="mt-0.5 text-xs text-slate-600">${escapeHtml(a.impact)}</p>
        </div>
      </label>`
    )
    .join('');

  document.querySelectorAll<HTMLInputElement>('.alt-toggle').forEach(cb => {
    cb.addEventListener('change', () => {
      const item = state.alternatives.find(x => x.id === cb.dataset.alt);
      if (item) item.active = cb.checked;
      updateAll();
    });
  });

  const m = computeMetrics(state);
  const homeDropPct = Math.max(0, Math.round(((m.outdoorPm - m.indoorPm) / m.outdoorPm) * 100));
  const annualCo2 = Math.round(parseFloat(m.co2Saved) * 52);

  getRequiredElement('impactCityBadge').textContent = `${cityName} • Outside ${m.outdoorPm} µg/m³`;

  getRequiredElement('impactSummaryBox').innerHTML = `
    <div class="rounded-xl bg-slate-800 p-3.5">
      <p class="text-[11px] font-semibold text-slate-400">Home Air Transformation</p>
      <p class="mt-1 text-lg font-extrabold text-white">${m.outdoorPm} → ${m.indoorPm} µg/m³</p>
      <p class="mt-0.5 text-[11px] text-emerald-400">${homeDropPct}% cleaner indoors (${m.indoorMeta.label})</p>
    </div>
    <div class="rounded-xl bg-slate-800 p-3.5">
      <p class="text-[11px] font-semibold text-slate-400">Daily Lung Protection</p>
      <p class="mt-1 text-lg font-extrabold text-sky-400">-${m.totalExposureDrop}% PM2.5</p>
      <p class="mt-0.5 text-[11px] text-slate-300">Less fine smoke inhaled across home &amp; travel</p>
    </div>
    <div class="rounded-xl bg-slate-800 p-3.5">
      <p class="text-[11px] font-semibold text-slate-400">Weekly Street Smoke Saved</p>
      <p class="mt-1 text-lg font-extrabold text-emerald-400">${m.co2Saved} kg CO₂e</p>
      <p class="mt-0.5 text-[11px] text-slate-300">~${annualCo2.toLocaleString()} kg/year kept out of local air</p>
    </div>
    <div class="rounded-xl bg-slate-800 p-3.5">
      <p class="text-[11px] font-semibold text-slate-400">WHO Safe Comparison</p>
      <p class="mt-1 text-lg font-extrabold text-white">${m.indoorPm <= 15 ? 'Meets WHO Goal' : m.indoorPm <= 60 ? 'Safe India Zone' : 'Needs HEPA + Seal'}</p>
      <p class="mt-0.5 text-[11px] text-slate-300">WHO 24-hr target: 15 µg/m³ • India: 60 µg/m³</p>
    </div>
  `;

  const activeReasons = [
    ...state.hacks.filter(h => h.active).map(h => ({ name: h.title, detail: h.impact })),
    ...tailoredAlts.filter(a => a.active).map(a => ({ name: a.title, detail: a.impact }))
  ];

  getRequiredElement('impactChoiceReasons').innerHTML = activeReasons.length
    ? activeReasons
        .map(
          item => `
        <li class="flex items-start gap-2 rounded-lg bg-slate-900/60 p-2.5">
          <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"></span>
          <span><strong class="text-white">${escapeHtml(item.name)}:</strong> ${escapeHtml(item.detail)}</span>
        </li>`
        )
        .join('')
    : '<li class="text-slate-400">Toggle any indoor protection or sustainable habit above to see its direct health and emissions benefit.</li>';
}

function renderLearnTab(): void {
  getRequiredElement('mythGrid').innerHTML = myths
    .map(
      item => `
      <button type="button" data-myth="${item.id}" class="myth-card text-left rounded-xl border p-3.5 transition ${item.revealed ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}">
        <div class="flex items-center justify-between gap-2">
          <span class="rounded-full px-2 py-0.5 text-[10px] font-bold ${item.revealed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${item.revealed ? 'REALITY' : 'TAP TO CHECK MYTH'}</span>
        </div>
        <p class="mt-2 text-xs font-bold text-slate-900">${escapeHtml(item.myth)}</p>
        ${item.revealed ? `<p class="mt-2 text-xs leading-relaxed text-emerald-900">${escapeHtml(item.fact)}</p>` : ''}
      </button>`
    )
    .join('');

  document.querySelectorAll<HTMLButtonElement>('.myth-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const mItem = myths.find(x => x.id === btn.dataset.myth);
      if (mItem) mItem.revealed = !mItem.revealed;
      renderLearnTab();
    });
  });

  const score = quizQuestions.filter(q => q.picked === q.ans).length;
  getRequiredElement('quizScoreBadge').textContent = `Score: ${score} / ${quizQuestions.length}`;

  getRequiredElement('quizContainer').innerHTML = quizQuestions
    .map(
      (item, idx) => `
      <div class="rounded-xl border border-slate-200 p-3.5">
        <p class="text-xs font-bold text-slate-900">${idx + 1}. ${escapeHtml(item.q)}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          ${item.opts
            .map((opt, oIdx) => {
              let cls = 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100';
              if (item.picked !== null) {
                if (oIdx === item.ans) cls = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold';
                else if (oIdx === item.picked) cls = 'border-rose-400 bg-rose-100 text-rose-900';
              }
              return `<button type="button" data-q="${item.id}" data-opt="${oIdx}" class="quiz-opt rounded-lg border px-3 py-1.5 text-xs font-medium transition ${cls}">${escapeHtml(opt)}</button>`;
            })
            .join('')}
        </div>
        ${item.picked !== null ? `<p class="mt-2 text-[11px] font-medium text-slate-700">${escapeHtml(item.explain)}</p>` : ''}
      </div>`
    )
    .join('');

  document.querySelectorAll<HTMLButtonElement>('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const qItem = quizQuestions.find(x => x.id === btn.dataset.q);
      if (qItem && btn.dataset.opt !== undefined) {
        qItem.picked = parseInt(btn.dataset.opt, 10);
      }
      renderLearnTab();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.learn-jump-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab((btn.dataset.jump ?? 'overview') as TabId);
    });
  });
}

function renderPledgeChips(): void {
  const listEl = getRequiredElement('pledgeChipList');
  listEl.innerHTML = PLEDGE_OPTIONS.map(option => {
    const isSelected = state.selectedPledgeText === option;
    return `
      <button type="button" data-pledge-choice="${escapeHtml(option)}" class="pledge-choice-chip flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
        isSelected
          ? 'border-emerald-500 bg-emerald-50/70 font-semibold text-emerald-950'
          : 'border-slate-200 bg-slate-50 font-medium text-slate-700 hover:border-emerald-300 hover:bg-white'
      }">
        <span class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
          isSelected ? 'bg-emerald-600 text-white' : 'border border-slate-300 bg-white text-transparent'
        }"><i data-lucide="check" class="h-3 w-3"></i></span>
        <span>${escapeHtml(option)}</span>
      </button>`;
  }).join('');

  listEl.querySelectorAll<HTMLButtonElement>('.pledge-choice-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedPledgeText = btn.dataset.pledgeChoice ?? PLEDGE_OPTIONS[0] ?? '';
      renderPledgeChips();
      renderLucideIcons();
    });
  });
}

function renderNgoFeed(): void {
  const cityName = getCityDisplayName(state);
  const shortCity = cityName.split(',')[0] || 'India';
  getRequiredElement('ngoCityNameLabel').textContent = cityName;

  const q = encodeURIComponent(`${shortCity} clean air AQI`);
  getRequiredElement('ngoCitySearchLinks').innerHTML = `
    <a href="https://x.com/search?q=${q}&f=live" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-100">
      <span>X Posts</span><i data-lucide="external-link" class="h-3 w-3"></i>
    </a>
    <a href="https://www.reddit.com/search/?q=${q}&sort=new" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-bold text-orange-800 hover:bg-orange-50">
      <span>Reddit Threads</span><i data-lucide="external-link" class="h-3 w-3"></i>
    </a>
    <a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-800 hover:bg-rose-50">
      <span>YouTube Reports</span><i data-lucide="external-link" class="h-3 w-3"></i>
    </a>
  `;

  document.querySelectorAll<HTMLButtonElement>('.ngo-filter-btn').forEach(btn => {
    const active = btn.dataset.platform === state.selectedNgoPlatform;
    btn.className = `ngo-filter-btn rounded-full px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-slate-900 text-white'
        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
    }`;
  });

  const filtered =
    state.selectedNgoPlatform === 'all'
      ? NGO_WORKS
      : NGO_WORKS.filter(item => item.platform === state.selectedNgoPlatform);

  const platformMeta: Record<
    Exclude<SocialPlatform, 'all'>,
    { label: string; badgeClass: string; cta: string }
  > = {
    x: { label: 'X (Twitter)', badgeClass: 'bg-slate-900 text-white', cta: 'View on X' },
    reddit: { label: 'Reddit', badgeClass: 'bg-orange-100 text-orange-800', cta: 'Read on Reddit' },
    youtube: { label: 'YouTube', badgeClass: 'bg-rose-100 text-rose-800', cta: 'Watch on YouTube' }
  };

  getRequiredElement('ngoFeedGrid').innerHTML = filtered
    .map(item => {
      const meta = platformMeta[item.platform];
      return `
        <article class="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-emerald-300 hover:bg-white">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.badgeClass}">${meta.label}</span>
              <span class="truncate text-[11px] font-mono font-semibold text-slate-500">${escapeHtml(item.handleOrSpace)}</span>
            </div>
            <h4 class="mt-2 text-sm font-bold text-slate-900">${escapeHtml(item.orgName)}</h4>
            <p class="mt-0.5 text-[11px] font-semibold text-emerald-700">${escapeHtml(item.focusArea)}</p>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-600">${escapeHtml(item.summary)}</p>
          </div>
          <div class="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5">
            <span class="truncate text-[10px] font-semibold text-slate-500">${escapeHtml(item.highlightTag)}</span>
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-slate-200 transition hover:bg-emerald-50">
              <span>${meta.cta}</span>
              <i data-lucide="external-link" class="h-3 w-3"></i>
            </a>
          </div>
        </article>`;
    })
    .join('');

  renderLucideIcons();
}

function renderCommunity(): void {
  const m = computeMetrics(state);
  const homes = state.communityHouseholds;

  getRequiredElement('communityCountVal').textContent = `${homes} homes`;
  getRequiredElement('commCo2Total').textContent = `${Math.round(parseFloat(m.co2Saved) * homes).toLocaleString()} kg`;
  getRequiredElement('commPeopleProtected').textContent = `${(homes * 4).toLocaleString()} people`;
  getRequiredElement('commWasteDiverted').textContent = `${(homes * 5).toLocaleString()} kg/wk`;
  getRequiredElement('pledgeTelemetryPreview').textContent = `${getCityDisplayName(state)} • -${m.totalExposureDrop}% Exposure • ${m.co2Saved} kg CO₂e/wk`;

  renderNgoFeed();

  getRequiredElement('communityPledgesGrid').innerHTML = state.pledges
    .map(
      p => `
      <div class="flex flex-col justify-between rounded-2xl border p-4 shadow-sm transition sm:p-5 ${p.joined ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white'}">
        <div>
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-sm font-bold text-slate-900">${escapeHtml(p.title)}</h4>
            <span class="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.joined ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}">${p.joined ? 'Pledged' : 'Open'}</span>
          </div>
          <p class="mt-1.5 text-xs text-slate-600">${escapeHtml(p.desc)}</p>
          <p class="mt-2 text-xs font-semibold text-emerald-700">${escapeHtml(p.impact)}</p>
        </div>
        <button type="button" data-pledge="${p.id}" class="pledge-btn mt-4 w-full rounded-xl px-3 py-2.5 text-xs font-bold transition ${p.joined ? 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50' : 'bg-slate-900 text-white hover:bg-slate-800'}">
          ${p.joined ? 'Joined Neighborhood Pledge ✓' : 'Join This Neighborhood Action'}
        </button>
      </div>`
    )
    .join('');

  document.querySelectorAll<HTMLButtonElement>('.pledge-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = state.pledges.find(x => x.id === btn.dataset.pledge);
      if (item) item.joined = !item.joined;
      renderCommunity();
    });
  });
}

function renderTimelineHighlights(): void {
  const summary = renderCharts(state);
  getRequiredElement('safestWindowLabel').textContent = `${summary.safestLabel} (~${summary.safestPm} µg/m³)`;
  getRequiredElement('peakWindowLabel').textContent = `${summary.peakLabel} (~${summary.peakPm} µg/m³)`;
  getRequiredElement('timelineSourceBadge').textContent = state.liveHourlyPm25 ? 'Live Hourly Data' : 'Typical City Curve';
}

function updateSubpageBar(): void {
  const m = computeMetrics(state);
  const route = PAGE_ROUTES[state.activeTab];
  const dict = I18N[state.lang];
  getRequiredElement('subpageTitle').textContent = dict[route.i18nKey] || route.title;
  getRequiredElement('subpageContextPill').textContent = `${getCityDisplayName(state)} • Outside AQI ${m.outdoorAqi} (${m.outdoorMeta.label}) • Inside ${m.indoorPm} µg/m³`;
  getRequiredElement('routeHashBadge').textContent = route.hash;
}

function switchTab(tabId: TabId, fromHash = false): void {
  const validTab: TabId = tabId in PAGE_ROUTES ? tabId : 'overview';
  state.activeTab = validTab;

  const homeHero = getRequiredElement('homeHeroSection');
  const subBar = getRequiredElement('subpageBreadcrumbBar');
  if (validTab === 'overview') {
    homeHero.classList.remove('hidden');
    subBar.classList.add('hidden');
  } else {
    homeHero.classList.add('hidden');
    subBar.classList.remove('hidden');
    updateSubpageBar();
  }

  document.querySelectorAll<HTMLElement>('.tab-panel').forEach(p => p.classList.add('hidden'));
  getRequiredElement(`tab-${validTab}`).classList.remove('hidden');

  document.querySelectorAll<HTMLButtonElement>('.nav-tab').forEach(btn => {
    if (btn.dataset.tab === validTab) {
      btn.classList.remove('tab-inactive');
      btn.classList.add('tab-active');
    } else {
      btn.classList.remove('tab-active');
      btn.classList.add('tab-inactive');
    }
  });

  document.querySelectorAll<HTMLButtonElement>('.mob-nav-tab').forEach(btn => {
    if (btn.dataset.tab === validTab) {
      btn.classList.remove('mob-tab-inactive');
      btn.classList.add('mob-tab-active');
    } else {
      btn.classList.remove('mob-tab-active');
      btn.classList.add('mob-tab-inactive');
    }
  });

  if (!fromHash) {
    const targetHash = PAGE_ROUTES[validTab].hash;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }

  if (validTab === 'overview') {
    renderTimelineHighlights();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resolveTabFromHash(): TabId {
  const h = window.location.hash || '#/home';
  const entry = (Object.entries(PAGE_ROUTES) as Array<[TabId, (typeof PAGE_ROUTES)[TabId]]>).find(
    ([, v]) => v.hash === h
  );
  return entry ? entry[0] : 'overview';
}

function updateAll(): void {
  applyTranslations();
  renderKpis();
  renderTopMoves();
  renderRoutine();
  renderHacksAndAlts();
  renderLearnTab();
  renderCommunity();
  updateSubpageBar();
  renderTimelineHighlights();
  renderChat();
}

async function handleAdvisorPrompt(query: string): Promise<void> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return;

  if (!getConfiguredApiKey()) {
    state.chatHistory.push({ role: 'user', text: cleanQuery });
    const reply = generateOfflineReply(state, cleanQuery);
    state.chatHistory.push({ role: 'ai', text: reply.text, impactTag: reply.impactTag });
    renderChat();
    return;
  }

  const reqId = ++state.aiRequestCounter;
  const historyBeforeTurn = state.chatHistory.filter(msg => !msg.isLoading);
  state.chatHistory = [...historyBeforeTurn, { role: 'user', text: cleanQuery }, { role: 'ai', isLoading: true, text: '' }];
  renderChat();

  try {
    const m = computeMetrics(state);
    const replyText = await fetchGeminiAdvice(state, cleanQuery, true, historyBeforeTurn);
    if (reqId !== state.aiRequestCounter) return;
    state.chatHistory = state.chatHistory.filter(msg => !msg.isLoading);
    state.chatHistory.push({
      role: 'ai',
      text: replyText,
      impactTag: `Live Gemini • Inside ${m.indoorPm} µg/m³ • -${m.totalExposureDrop}% dose`
    });
    renderChat();
  } catch (err) {
    if (reqId !== state.aiRequestCounter) return;
    state.chatHistory = state.chatHistory.filter(msg => !msg.isLoading);
    const fallback = generateOfflineReply(state, cleanQuery);
    state.chatHistory.push({ role: 'ai', text: fallback.text, impactTag: fallback.impactTag });
    renderChat();
    if (err instanceof Error && (err.message.includes('400') || err.message.includes('401') || err.message.includes('403'))) {
      showToast('Gemini API key rejected — check VITE_GEMINI_API_KEY in .env');
    }
  }
}

async function handleAdvisorRefresh(): Promise<void> {
  if (!getConfiguredApiKey()) {
    initWelcomeChat();
    renderChat();
    return;
  }

  const reqId = ++state.aiRequestCounter;
  state.chatHistory = [{ role: 'ai', isLoading: true, text: '' }];
  renderChat();

  try {
    const m = computeMetrics(state);
    const briefingPrompt =
      'Give a warm, plain-English daily clean-air briefing for our household based on our live air quality context.';
    const replyText = await fetchGeminiAdvice(state, briefingPrompt, false, []);
    if (reqId !== state.aiRequestCounter) return;
    state.chatHistory = [
      {
        role: 'ai',
        text: replyText,
        impactTag: `Live Gemini • Inside ${m.indoorPm} µg/m³ • -${m.totalExposureDrop}% dose`
      }
    ];
    renderChat();
  } catch {
    if (reqId !== state.aiRequestCounter) return;
    initWelcomeChat();
    renderChat();
  }
}

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('.nav-tab, .mob-nav-tab, .about-nav-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab((btn.dataset.tab ?? 'overview') as TabId);
    });
  });

  getRequiredElement('toggleProfileBtn').addEventListener('click', () => {
    state.profileOpenMobile = !state.profileOpenMobile;
    const panel = getRequiredElement('profileControlsPanel');
    const label = getRequiredElement('toggleProfileText');
    if (state.profileOpenMobile) {
      panel.classList.remove('hidden');
      label.textContent = 'Done';
    } else {
      panel.classList.add('hidden');
      label.textContent = 'Edit';
    }
  });

  getRequiredElement('autoLocateBtn').addEventListener('click', () => {
    void runAutoLocationFetch(true);
  });

  getRequiredElement<HTMLSelectElement>('langSelect').addEventListener('change', e => {
    cancelPendingAiRequest();
    state.lang = (e.currentTarget as HTMLSelectElement).value as LanguageCode;
    document.documentElement.lang = state.lang;
    initWelcomeChat();
    updateAll();
  });

  getRequiredElement<HTMLFormElement>('liveCityForm').addEventListener('submit', async e => {
    e.preventDefault();
    const input = getRequiredElement<HTMLInputElement>('liveCityInput');
    const query = input.value.trim();
    if (!query) return;

    const btn = getRequiredElement<HTMLButtonElement>('fetchLiveBtn');
    btn.disabled = true;
    btn.textContent = 'Loading...';

    const outcome = await fetchLiveCityAqi(query);
    applyLiveOutcome(outcome, true);

    btn.disabled = false;
    btn.innerHTML = `<i data-lucide="radio" class="h-3.5 w-3.5"></i><span>${escapeHtml(I18N[state.lang].liveFetchBtn)}</span>`;
    renderLucideIcons();
  });

  getRequiredElement<HTMLSelectElement>('citySelect').addEventListener('change', e => {
    cancelPendingAiRequest();
    const selectedCity = (e.currentTarget as HTMLSelectElement).value as CityId;
    state.cityId = selectedCity;
    state.liveHourlyPm25 = null;
    state.liveHourlyLabels = null;

    if (selectedCity !== 'custom') {
      state.outdoorPm25 = CITIES[selectedCity].pm25;
      getRequiredElement<HTMLInputElement>('pmSlider').value = String(state.outdoorPm25);
      const pill = getRequiredElement('liveStatusPill');
      pill.textContent = 'City preset';
      pill.className = 'rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:text-[11px]';
    }
    initWelcomeChat();
    updateAll();
  });

  getRequiredElement<HTMLInputElement>('pmSlider').addEventListener('input', e => {
    state.outdoorPm25 = parseInt((e.currentTarget as HTMLInputElement).value, 10);
    state.cityId = 'custom';
    state.customCityName = 'Custom Location';
    state.liveHourlyPm25 = null;
    state.liveHourlyLabels = null;
    getRequiredElement<HTMLSelectElement>('citySelect').value = 'custom';
    updateAll();
  });

  getRequiredElement<HTMLSelectElement>('vulnSelect').addEventListener('change', e => {
    state.vulnerability = (e.currentTarget as HTMLSelectElement).value as VulnerabilityLevel;
    updateAll();
  });
  getRequiredElement<HTMLSelectElement>('commuteSelect').addEventListener('change', e => {
    state.commute = (e.currentTarget as HTMLSelectElement).value as CommuteType;
    updateAll();
  });
  getRequiredElement<HTMLSelectElement>('cookingSelect').addEventListener('change', e => {
    state.cooking = (e.currentTarget as HTMLSelectElement).value as CookingSetup;
    updateAll();
  });

  document.querySelectorAll<HTMLButtonElement>('.ngo-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedNgoPlatform = (btn.dataset.platform ?? 'all') as SocialPlatform;
      renderNgoFeed();
    });
  });

  getRequiredElement<HTMLInputElement>('communitySlider').addEventListener('input', e => {
    state.communityHouseholds = parseInt((e.currentTarget as HTMLInputElement).value, 10);
    renderCommunity();
  });

  const speakBtn = getRequiredElement<HTMLButtonElement>('speakLastBtn');
  let isSpeaking = false;

  function setSpeakButtonUi(speaking: boolean): void {
    isSpeaking = speaking;
    if (speaking) {
      speakBtn.innerHTML = '<i data-lucide="square" class="h-3 w-3 fill-current text-rose-600"></i><span>Stop</span>';
    } else {
      speakBtn.innerHTML = `<i data-lucide="volume-2" class="h-3.5 w-3.5 text-sky-600"></i><span data-i18n="speakBtn">${escapeHtml(I18N[state.lang].speakBtn)}</span>`;
    }
    renderLucideIcons();
  }

  speakBtn.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech playback not supported in this browser.');
      return;
    }
    if (isSpeaking || window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setSpeakButtonUi(false);
      return;
    }

    const lastAi = [...state.chatHistory].reverse().find(m => m.role === 'ai' && !m.isLoading && m.text);
    if (!lastAi) {
      showToast('No AI guidance to read yet.');
      return;
    }

    setSpeakButtonUi(true);
    void speakWithElegantFemaleVoice(lastAi.text, I18N[state.lang].locale, {
      onStart: () => setSpeakButtonUi(true),
      onEnd: () => setSpeakButtonUi(false)
    });
  });

  getRequiredElement('voiceMicBtn').addEventListener('click', () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Voice input is not supported in this browser.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = I18N[state.lang].locale;
    rec.onresult = event => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      getRequiredElement<HTMLInputElement>('chatInput').value = transcript;
    };
    rec.onerror = () => showToast('Could not capture voice input.');
    rec.start();
    showToast('Listening...');
  });

  getRequiredElement('resetProfileBtn').addEventListener('click', () => {
    cancelPendingAiRequest();
    state.cityId = 'delhi';
    state.outdoorPm25 = 163;
    state.liveHourlyPm25 = null;
    state.liveHourlyLabels = null;
    state.vulnerability = 'kids_elderly';
    state.commute = 'car';
    state.cooking = 'lpg';
    getRequiredElement<HTMLSelectElement>('citySelect').value = 'delhi';
    getRequiredElement<HTMLInputElement>('pmSlider').value = '163';
    getRequiredElement<HTMLSelectElement>('vulnSelect').value = 'kids_elderly';
    getRequiredElement<HTMLSelectElement>('commuteSelect').value = 'car';
    getRequiredElement<HTMLSelectElement>('cookingSelect').value = 'lpg';
    initWelcomeChat();
    updateAll();
  });

  getRequiredElement('refreshBriefBtn').addEventListener('click', () => {
    void handleAdvisorRefresh();
  });

  document.querySelectorAll<HTMLButtonElement>('.quick-prompt').forEach(btn => {
    btn.addEventListener('click', () => {
      void handleAdvisorPrompt(btn.dataset.prompt ?? '');
    });
  });

  getRequiredElement<HTMLFormElement>('chatForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = getRequiredElement<HTMLInputElement>('chatInput');
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    void handleAdvisorPrompt(q);
  });

  const pledgeNameInput = getRequiredElement<HTMLInputElement>('pledgeFullNameInput');
  const pledgeNameError = getRequiredElement('pledgeNameError');
  const pledgePhotoInput = getRequiredElement<HTMLInputElement>('pledgePhotoInput');
  const pledgePhotoDropzone = getRequiredElement('pledgePhotoDropzone');
  const pledgePhotoThumbWrap = getRequiredElement('pledgePhotoThumbWrap');
  const pledgePhotoStatusText = getRequiredElement('pledgePhotoStatusText');
  const insertPledgePhotoBtn = getRequiredElement<HTMLButtonElement>('insertPledgePhotoBtn');
  const removePledgePhotoBtn = getRequiredElement<HTMLButtonElement>('removePledgePhotoBtn');

  async function renderPledgePreviewIfActive(): Promise<void> {
    const fullName = pledgeNameInput.value.trim();
    if (!fullName) {
      pledgeNameError.classList.remove('hidden');
      pledgeNameInput.classList.add('border-rose-400');
      pledgeNameInput.focus();
      showToast('Please enter your full name first.');
      return;
    }

    const genBtn = getRequiredElement<HTMLButtonElement>('generatePledgeBtn');
    genBtn.disabled = true;
    try {
      const card = await generatePledgeCertificateCanvas(state, fullName, state.selectedPledgeText);
      state.generatedPledgeCard = card;
      getRequiredElement<HTMLImageElement>('pledgePreviewImg').src = card.dataUrl;
      getRequiredElement('pledgePreviewPlaceholder').classList.add('hidden');
      getRequiredElement('pledgePreviewContainer').classList.remove('hidden');
      showToast('Clean-Air Pledge Certificate generated!');
    } finally {
      genBtn.disabled = false;
    }
  }

  function updatePledgePhotoUi(fileName?: string): void {
    if (state.pledgePhotoDataUrl) {
      pledgePhotoThumbWrap.className =
        'flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-500 bg-white shadow-sm transition hover:border-emerald-600 sm:h-28 sm:w-28';
      pledgePhotoThumbWrap.innerHTML = `<img src="${state.pledgePhotoDataUrl}" alt="Selected pledge photo" class="h-full w-full object-cover" />`;
      pledgePhotoStatusText.textContent = fileName || 'Photo added to certificate';
      insertPledgePhotoBtn.innerHTML = '<i data-lucide="image-plus" class="h-4 w-4"></i><span>Change Image</span>';
      removePledgePhotoBtn.classList.remove('hidden');
    } else {
      pledgePhotoThumbWrap.className =
        'flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 self-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-white text-slate-400 shadow-sm transition hover:border-emerald-400 sm:h-28 sm:w-28 sm:self-auto';
      pledgePhotoThumbWrap.innerHTML =
        '<i data-lucide="camera" class="h-7 w-7"></i><span class="text-[10px] font-bold uppercase tracking-wide text-slate-500">Photo Slot</span>';
      pledgePhotoStatusText.textContent = 'Add your photo to the certificate';
      insertPledgePhotoBtn.innerHTML = '<i data-lucide="image-plus" class="h-4 w-4"></i><span>Insert Image</span>';
      removePledgePhotoBtn.classList.add('hidden');
    }
    renderLucideIcons();
  }

  function loadPledgePhotoFile(file: File): void {
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP).');
      pledgePhotoInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      state.pledgePhotoDataUrl = reader.result;
      updatePledgePhotoUi(file.name);
      showToast('Photo inserted! Ready for certificate.');
      if (state.generatedPledgeCard && pledgeNameInput.value.trim()) {
        void renderPledgePreviewIfActive();
      }
    };
    reader.onerror = () => {
      showToast('Could not read selected image.');
    };
    reader.readAsDataURL(file);
  }

  pledgeNameInput.addEventListener('input', () => {
    if (pledgeNameInput.value.trim()) {
      pledgeNameError.classList.add('hidden');
      pledgeNameInput.classList.remove('border-rose-400');
    }
  });

  insertPledgePhotoBtn.addEventListener('click', () => {
    pledgePhotoInput.click();
  });

  pledgePhotoThumbWrap.addEventListener('click', () => {
    pledgePhotoInput.click();
  });

  pledgePhotoDropzone.addEventListener('dragover', e => {
    e.preventDefault();
    pledgePhotoDropzone.classList.add('border-emerald-500', 'bg-emerald-50');
  });

  pledgePhotoDropzone.addEventListener('dragleave', () => {
    pledgePhotoDropzone.classList.remove('border-emerald-500', 'bg-emerald-50');
  });

  pledgePhotoDropzone.addEventListener('drop', e => {
    e.preventDefault();
    pledgePhotoDropzone.classList.remove('border-emerald-500', 'bg-emerald-50');
    const file = e.dataTransfer?.files?.[0];
    if (file) loadPledgePhotoFile(file);
  });

  pledgePhotoInput.addEventListener('change', () => {
    const file = pledgePhotoInput.files?.[0];
    if (file) loadPledgePhotoFile(file);
  });

  removePledgePhotoBtn.addEventListener('click', () => {
    state.pledgePhotoDataUrl = null;
    pledgePhotoInput.value = '';
    updatePledgePhotoUi();
    showToast('Photo removed — card uses reserved photo space.');
    if (state.generatedPledgeCard && pledgeNameInput.value.trim()) {
      void renderPledgePreviewIfActive();
    }
  });

  getRequiredElement<HTMLButtonElement>('generatePledgeBtn').addEventListener('click', () => {
    void renderPledgePreviewIfActive();
  });

  getRequiredElement('downloadPledgeBtn').addEventListener('click', () => {
    if (!state.generatedPledgeCard) return;
    triggerPledgeDownload(state.generatedPledgeCard.dataUrl, state.generatedPledgeCard.fileName);
    showToast(`Saved ${state.generatedPledgeCard.fileName}`);
  });

  getRequiredElement('sharePledgeBtn').addEventListener('click', () => {
    if (!state.generatedPledgeCard) return;
    void sharePledgeCertificate(state, state.generatedPledgeCard);
  });

  getRequiredElement('backHomeBtn').addEventListener('click', () => switchTab('overview'));
  window.addEventListener('hashchange', () => switchTab(resolveTabFromHash(), true));

  const apiKeyModal = getRequiredElement('apiKeyModal');
  const apiKeyInput = getRequiredElement<HTMLInputElement>('apiKeyInput');
  const apiKeyModalBtn = getRequiredElement('apiKeyModalBtn');

  apiKeyModalBtn.addEventListener('click', () => {
    updateApiKeyStatusUi();
    const currentKey = getConfiguredApiKey();
    apiKeyInput.value = currentKey ? currentKey.slice(0, 6) + '...' + currentKey.slice(-4) : '';
    apiKeyModal.classList.remove('hidden');
    apiKeyModal.classList.add('flex');
    window.setTimeout(() => apiKeyInput.focus(), 60);
  });

  const closeApiKeyModal = () => {
    apiKeyModal.classList.add('hidden');
    apiKeyModal.classList.remove('flex');
    apiKeyInput.value = '';
    apiKeyModalBtn.focus();
  };

  apiKeyModal.addEventListener('click', e => {
    if (e.target === apiKeyModal) {
      closeApiKeyModal();
    }
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !apiKeyModal.classList.contains('hidden')) {
      closeApiKeyModal();
    }
  });

  getRequiredElement('closeApiKeyModalBtn').addEventListener('click', closeApiKeyModal);
  getRequiredElement('cancelApiKeyBtn').addEventListener('click', closeApiKeyModal);

  getRequiredElement('saveApiKeyBtn').addEventListener('click', () => {
    const entered = apiKeyInput.value.trim();
    if (entered && !entered.includes('...')) {
      setLocalApiKey(entered);
      updateApiKeyStatusUi();
      closeApiKeyModal();
      showToast('Gemini API key saved to browser!');
      initWelcomeChat();
      renderChat();
    } else {
      closeApiKeyModal();
    }
  });

  getRequiredElement('clearApiKeyBtn').addEventListener('click', () => {
    clearLocalApiKey();
    updateApiKeyStatusUi();
    apiKeyInput.value = '';
    showToast('Local API key cleared.');
    initWelcomeChat();
    renderChat();
  });
}

function updateApiKeyStatusUi(): void {
  const dot = document.getElementById('apiKeyStatusDot');
  const sourceLabel = document.getElementById('activeKeySourceLabel');
  if (!dot) return;
  const src = getApiKeySource();
  if (src === 'env') {
    dot.className = 'h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200';
    if (sourceLabel) sourceLabel.innerHTML = '<span class="text-emerald-700">Active (Vercel / .env)</span>';
  } else if (src === 'local') {
    dot.className = 'h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200';
    if (sourceLabel) sourceLabel.innerHTML = '<span class="text-emerald-700">Active (Browser LocalStorage)</span>';
  } else {
    dot.className = 'h-2 w-2 rounded-full bg-slate-300';
    if (sourceLabel) sourceLabel.innerHTML = '<span class="text-slate-500">Not Set (Offline Helper Active)</span>';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = state.lang;
  warmUpSpeechVoices();
  renderPledgeChips();
  renderLucideIcons();
  updateApiKeyStatusUi();
  initWelcomeChat();
  bindEvents();
  updateAll();
  switchTab(resolveTabFromHash(), true);
  void runAutoLocationFetch(false);
});
