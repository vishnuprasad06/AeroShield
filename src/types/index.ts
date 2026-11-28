/** Built with anti gravity By Vishnu Prasad */
export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta' | 'te' | 'bn' | 'mr';

export type TabId = 'overview' | 'routine' | 'indoor' | 'learn' | 'community' | 'about';

export type CityId =
  | 'delhi'
  | 'ghaziabad'
  | 'noida'
  | 'kolkata'
  | 'mumbai'
  | 'chennai'
  | 'bengaluru'
  | 'chamarajanagar'
  | 'custom';

export type VulnerabilityLevel = 'kids_elderly' | 'asthma' | 'general';

export type CommuteType = 'car' | 'twowheeler' | 'metro' | 'wfh';

export type CookingSetup = 'lpg' | 'induction' | 'solid';

export type SocialPlatform = 'all' | 'x' | 'reddit' | 'youtube';

export type AqiCategoryLabel =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export interface CityPreset {
  readonly name: string;
  readonly pm25: number;
  readonly peakHourFactor: number;
  readonly middayFactor: number;
}

export interface AqiMeta {
  readonly label: AqiCategoryLabel;
  readonly badge: string;
  readonly color: string;
}

export interface AirQualityMetrics {
  readonly outdoorPm: number;
  readonly outdoorAqi: number;
  readonly outdoorMeta: AqiMeta;
  readonly indoorPm: number;
  readonly indoorAqi: number;
  readonly indoorMeta: AqiMeta;
  readonly totalExposureDrop: number;
  readonly co2Saved: string;
}

export interface IndoorHack {
  readonly id: string;
  readonly title: string;
  readonly cost: string;
  readonly reductionPct: number;
  active: boolean;
  readonly impact: string;
}

export interface LifestyleAlternative {
  readonly id: string;
  readonly title: string;
  readonly exposureDropPct: number;
  readonly co2KgPerWeek: number;
  active: boolean;
  readonly impact: string;
  readonly tailoredReason?: string;
}

export interface CommunityPledge {
  readonly id: string;
  readonly title: string;
  readonly desc: string;
  joined: boolean;
  readonly impact: string;
}

export interface NgoWorkItem {
  readonly id: string;
  readonly platform: Exclude<SocialPlatform, 'all'>;
  readonly orgName: string;
  readonly handleOrSpace: string;
  readonly focusArea: string;
  readonly summary: string;
  readonly highlightTag: string;
  readonly url: string;
}

export interface MythItem {
  readonly id: string;
  readonly myth: string;
  readonly fact: string;
  revealed: boolean;
}

export interface QuizQuestion {
  readonly id: string;
  readonly q: string;
  readonly opts: readonly string[];
  readonly ans: number;
  readonly explain: string;
  picked: number | null;
}

export interface ChatMessage {
  readonly role: 'user' | 'ai';
  readonly text: string;
  readonly impactTag?: string;
  readonly isLoading?: boolean;
}

export interface PledgeCardAsset {
  readonly dataUrl: string;
  readonly blob: Blob | null;
  readonly fileName: string;
  readonly fullName: string;
  readonly pledgeText: string;
}

export interface TranslationDict {
  readonly locale: string;
  readonly appSubtitle: string;
  readonly tabHome: string;
  readonly tabRoutine: string;
  readonly tabChoices: string;
  readonly tabLearn: string;
  readonly tabCommunity: string;
  readonly tabAbout: string;
  readonly mobHome: string;
  readonly mobRoutine: string;
  readonly mobChoices: string;
  readonly mobLearn: string;
  readonly mobGroup: string;
  readonly profileHeading: string;
  readonly homeBtn: string;
  readonly liveFetchBtn: string;
  readonly kpiOutdoor: string;
  readonly kpiIndoor: string;
  readonly kpiExposure: string;
  readonly kpiCo2: string;
  readonly advisorTitle: string;
  readonly advisorSub: string;
  readonly speakBtn: string;
  readonly askAiBtn: string;
  readonly chartTitle: string;
  readonly timelineTitle: string;
  readonly scheduleTitle: string;
  readonly hacksTitle: string;
  readonly altsTitle: string;
  readonly impactTitle: string;
  readonly learnPmTitle: string;
  readonly learnInversionTitle: string;
  readonly solutionsTitle: string;
  readonly mythTitle: string;
  readonly quizTitle: string;
  readonly commTitle: string;
  readonly ngoFeedTitle: string;
  readonly footerTag: string;
}

export interface PageRouteMeta {
  readonly hash: string;
  readonly title: string;
  readonly i18nKey: keyof TranslationDict;
}

export interface GeminiSystemContext {
  readonly city: string;
  readonly outdoor_pm25_ug_m3: number;
  readonly cpcb_aqi: number;
  readonly cpcb_aqi_category: AqiCategoryLabel;
  readonly indoor_pm25_ug_m3: number;
  readonly exposure_cut_percent: number;
  readonly co2e_avoided_kg_per_week: number;
  readonly household_priority: string;
  readonly primary_commute: string;
  readonly cooking_and_home_setup: string;
  readonly active_indoor_protections: string[];
  readonly active_sustainable_habits: string[];
  readonly selected_ui_language: string;
}

export interface AppState {
  activeTab: TabId;
  lang: LanguageCode;
  cityId: CityId;
  customCityName: string;
  liveHourlyPm25: number[] | null;
  liveHourlyLabels: string[] | null;
  outdoorPm25: number;
  vulnerability: VulnerabilityLevel;
  commute: CommuteType;
  cooking: CookingSetup;
  hacks: IndoorHack[];
  alternatives: LifestyleAlternative[];
  pledges: CommunityPledge[];
  selectedNgoPlatform: SocialPlatform;
  communityHouseholds: number;
  profileOpenMobile: boolean;
  chatHistory: ChatMessage[];
  aiRequestCounter: number;
  activeAiAbortController: AbortController | null;
  selectedPledgeText: string;
  pledgePhotoDataUrl: string | null;
  generatedPledgeCard: PledgeCardAsset | null;
}
