/** Built with anti gravity By Vishnu Prasad */
import { getCityDisplayName } from '../services/airQuality';
import type {
  AppState,
  CommunityPledge,
  IndoorHack,
  LifestyleAlternative,
  MythItem,
  NgoWorkItem,
  QuizQuestion
} from '../types';

export const PLEDGE_OPTIONS: readonly string[] = [
  'Plant a native tree every birthday & nurture it to maturity',
  "Plant a celebratory tree on a baby's birth day to grow alongside them",
  'Switch to Metro / Carpool & wear an N95 on Poor AQI days',
  'Zero waste burning & run bedroom HEPA overnight',
  'Maintain indoor air-purifying plants & cut car idling',
  'Enforce no-idling school & RWA gates & cook clean indoors'
];

export const NGO_WORKS: readonly NgoWorkItem[] = [
  {
    id: 'x_delhibreathe',
    platform: 'x',
    orgName: 'Help Delhi Breathe',
    handleOrSpace: '@DelhiBreathe',
    focusArea: 'NCR Clean Transit & Waste-Burning Alerts',
    summary:
      'Citizen-led campaign pushing for zero garbage burning, clean public buses, and neighbourhood air accountability across Delhi NCR.',
    highlightTag: 'Public Campaigns • Clean Buses',
    url: 'https://x.com/DelhiBreathe'
  },
  {
    id: 'x_warriormoms',
    platform: 'x',
    orgName: 'Warrior Moms',
    handleOrSpace: '@warriormoms_in',
    focusArea: "Children's Lung Health & Clean Air Rights",
    summary:
      'Mothers across Indian cities demanding safer school-hour air, functional local AQI monitors, and clean cooking/energy transitions.',
    highlightTag: 'Pan-India • School Air Safety',
    url: 'https://x.com/warriormoms_in'
  },
  {
    id: 'x_lcf',
    platform: 'x',
    orgName: 'Lung Care Foundation',
    handleOrSpace: '@icareforlungs',
    focusArea: 'Doctors for Clean Air & Public Lungs Display',
    summary:
      'Doctor-led outreach showing visible lung filter displays at hospitals and guiding families on real mask and indoor protection.',
    highlightTag: 'Doctors for Clean Air',
    url: 'https://x.com/icareforlungs'
  },
  {
    id: 'x_cse',
    platform: 'x',
    orgName: 'Centre for Science & Environment',
    handleOrSpace: '@cseindia',
    focusArea: 'Winter Smog Science & Emission Source Reports',
    summary:
      'Publishes clear breakdowns of what drives city pollution (vehicles, dust, industry, biomass) and tracks city clean-air plans.',
    highlightTag: 'Research & Policy Tracker',
    url: 'https://x.com/cseindia'
  },
  {
    id: 'x_waatavaran',
    platform: 'x',
    orgName: 'Waatavaran Foundation',
    handleOrSpace: '@waatavaran',
    focusArea: 'Waatavaran Mitr & Hyperlocal Civic Reporting',
    summary:
      'Trains local citizen fellows in non-attainment cities to spot open waste burning, construction dust violations, and greener wards.',
    highlightTag: 'Local Ward Action',
    url: 'https://x.com/waatavaran'
  },
  {
    id: 'reddit_delhi',
    platform: 'reddit',
    orgName: 'Delhi Community AQI Threads',
    handleOrSpace: 'r/delhi',
    focusArea: 'Street-Level Smog Spikes & Purifier Reviews',
    summary:
      'Everyday residents share local AQI readings, report nearby leaf/garbage burning, and review honest budget HEPA purifiers and N95 masks.',
    highlightTag: 'Live Local Discussions',
    url: 'https://www.reddit.com/r/delhi/search/?q=AQI%20OR%20smog%20OR%20purifier&sort=new'
  },
  {
    id: 'reddit_india',
    platform: 'reddit',
    orgName: 'India Clean Air & Accountability',
    handleOrSpace: 'r/india',
    focusArea: 'National Air Crisis & City Comparisons',
    summary:
      'Citizens discuss winter smog trends across Indian cities, municipal clean-air steps, and practical family survival tips.',
    highlightTag: 'Pan-India Citizen Forum',
    url: 'https://www.reddit.com/r/india/search/?q=air%20pollution%20OR%20AQI&sort=new'
  },
  {
    id: 'reddit_mumbai',
    platform: 'reddit',
    orgName: 'Mumbai Coastal Air & Dust Watch',
    handleOrSpace: 'r/mumbai',
    focusArea: 'Coastal Haze & Construction Dust Alerts',
    summary:
      'Locals share neighbourhood haze alerts, Metro transit shifts, and practical dust-mitigation discussions across MMR.',
    highlightTag: 'Neighbourhood Dust Watch',
    url: 'https://www.reddit.com/r/mumbai/search/?q=AQI%20OR%20air%20pollution&sort=new'
  },
  {
    id: 'reddit_fitness',
    platform: 'reddit',
    orgName: 'Fitness & Safe Outdoor Timing',
    handleOrSpace: 'r/Fitness_India',
    focusArea: 'Safe Workouts on High-AQI Days',
    summary:
      'Runners and everyday commuters compare safe midday workout windows, indoor alternatives, and breathing precautions.',
    highlightTag: 'Safe Exercise Guide',
    url: 'https://www.reddit.com/r/Fitness_India/search/?q=AQI%20OR%20smog&sort=new'
  },
  {
    id: 'yt_lcf',
    platform: 'youtube',
    orgName: 'Lung Care Foundation',
    handleOrSpace: '@LungCareFoundation',
    focusArea: 'Medical Explainers & Family Protection Guides',
    summary:
      'Clear Hindi & English videos from chest surgeons on how PM2.5 affects kids and seniors, and proven home air safeguards.',
    highlightTag: 'Doctor Explainers',
    url: 'https://www.youtube.com/@LungCareFoundation'
  },
  {
    id: 'yt_delhibreathe',
    platform: 'youtube',
    orgName: 'Help Delhi Breathe',
    handleOrSpace: '@helpdelhibreathe',
    focusArea: 'Community Stories & Clean-Air Solutions',
    summary:
      'Short ground reports highlighting electric mobility, waste-burning prevention, and everyday residents fighting smog.',
    highlightTag: 'Ground Stories',
    url: 'https://www.youtube.com/@helpdelhibreathe'
  },
  {
    id: 'yt_cse',
    platform: 'youtube',
    orgName: 'Centre for Science & Environment',
    handleOrSpace: '@centreforenvironment',
    focusArea: 'Smog Science & Clean Mobility Briefings',
    summary:
      'Visual science briefings explaining winter thermal inversions, vehicle emissions, and city-wide clean-air solutions.',
    highlightTag: 'Science Briefings',
    url: 'https://www.youtube.com/@centreforenvironment'
  },
  {
    id: 'yt_warriormoms',
    platform: 'youtube',
    orgName: 'Warrior Moms Coverage',
    handleOrSpace: 'YouTube Stories',
    focusArea: 'Grassroots Mothers Leading Clean-Air Drives',
    summary:
      'Talks and news stories featuring mothers organizing clean-air drives, school awareness, and local tree-planting efforts.',
    highlightTag: 'Citizen Voices',
    url: 'https://www.youtube.com/results?search_query=Warrior+Moms+India+clean+air'
  }
];

export function createDefaultHacks(): IndoorHack[] {
  return [
    {
      id: 'hepa',
      title: 'Certified True HEPA Air Purifier (Bedroom + Living)',
      cost: 'Proven • ₹6k–₹14k',
      reductionPct: 55,
      active: true,
      impact:
        'Uses a sealed True HEPA filter (99.97% capture) rather than makeshift fans—silently cleaning bedroom air while your family sleeps.'
    },
    {
      id: 'diy_box',
      title: 'Activated Carbon Filter Stage (With HEPA)',
      cost: 'Proven • ₹1.5k–₹3k/yr',
      reductionPct: 28,
      active: false,
      impact:
        'Traps traffic exhaust gases (NO₂) and smoke smells that ordinary dust filters or wet cloth tricks cannot catch.'
    },
    {
      id: 'wet_mop',
      title: 'Damp Microfiber Mopping (Skip Dry Sweeping)',
      cost: '₹0 Habit',
      reductionPct: 12,
      active: true,
      impact: 'Picks up settled fine road dust off floors instead of throwing it back into kids’ breathing height.'
    },
    {
      id: 'draft_seal',
      title: 'Rubber Door & Window Weather-Stripping',
      cost: '₹300–₹600',
      reductionPct: 18,
      active: true,
      impact: 'Seals gaps under doors and sliding windows properly so thick night smog does not seep indoors.'
    },
    {
      id: 'no_incense',
      title: 'Smoke-Free Indoors (Skip Agarbatti / Candles on Smog Days)',
      cost: '₹0 Habit',
      reductionPct: 14,
      active: false,
      impact: 'Prevents indoor smoke spikes that can make your bedroom dirtier than a busy traffic road.'
    },
    {
      id: 'exhaust_lid',
      title: 'Kitchen Exhaust Fan + Cover Pots While Cooking',
      cost: '₹0 Habit',
      reductionPct: 10,
      active: false,
      impact: 'Pulls frying smoke, oil mist, and stove fumes straight outdoors before they spread through your home.'
    }
  ];
}

export function createDefaultAlternatives(): LifestyleAlternative[] {
  return [
    {
      id: 'metro_shift',
      title: 'Switch Solo Car/Two-Wheeler to Metro, EV Bus, or Carpool',
      exposureDropPct: 24,
      co2KgPerWeek: 12.6,
      active: true,
      impact: 'Cuts exhaust you inhale in traffic jams and removes tailpipe smoke from your own street.'
    },
    {
      id: 'induction_shift',
      title: 'Use Electric Kettle / Induction for Tea & Daily Boiling',
      exposureDropPct: 10,
      co2KgPerWeek: 3.2,
      active: false,
      impact: 'Eliminates indoor flame gases and fine combustion soot right where your family eats.'
    },
    {
      id: 'n95_transit',
      title: 'Wear a Snug N95 Mask Outdoors on High-AQI Roads',
      exposureDropPct: 32,
      co2KgPerWeek: 0,
      active: true,
      impact: 'Blocks ≥95% of microscopic smog particles when sealed properly—unlike loose cloth masks.'
    },
    {
      id: 'no_burn',
      title: 'Compost Dry Leaves & Waste (Zero Open Burning)',
      exposureDropPct: 6,
      co2KgPerWeek: 5.8,
      active: true,
      impact: 'Stops dense night-time smoke bonfires that spike PM2.5 across the whole neighbourhood.'
    }
  ];
}

export function getTailoredAlternatives(state: AppState): LifestyleAlternative[] {
  const city = getCityDisplayName(state);
  const highSmog = state.outdoorPm25 > 90;

  return state.alternatives.map(alt => {
    if (alt.id === 'metro_shift') {
      let localTransit = `Shift 3+ solo trips/week in ${city} to Metro, electric bus, or carpool`;
      if (state.cityId === 'delhi' || state.cityId === 'noida' || state.cityId === 'ghaziabad') {
        localTransit = 'Take Delhi Metro / Aqua Line or carpool instead of solo NCR peak-hour driving';
      } else if (state.cityId === 'mumbai') {
        localTransit = 'Use Mumbai Metro, local rail, or AC BEST electric bus for traffic-heavy stretches';
      } else if (state.cityId === 'bengaluru') {
        localTransit = 'Shift congested corridor trips to Namma Metro or BMTC electric feeder buses';
      } else if (state.cityId === 'kolkata') {
        localTransit = 'Use Kolkata Metro or electric bus corridors during winter morning traffic';
      } else if (state.cityId === 'chennai') {
        localTransit = 'Prefer Chennai Metro, MRTS, or MTC buses on arterial roads';
      }

      if (state.commute === 'metro' || state.commute === 'wfh') {
        return {
          ...alt,
          title:
            state.commute === 'wfh'
              ? `Batch ${city} errands into 1 midday Metro/EV trip (1–4 PM)`
              : `Keep using public Metro/EV bus in ${city} & combine errands`,
          tailoredReason: `Tailored for your ${state.commute === 'wfh' ? 'Work-From-Home' : 'Metro/Bus'} routine in ${city}`
        };
      }
      return {
        ...alt,
        title: localTransit,
        tailoredReason: `Tailored for ${state.commute === 'car' ? 'Car' : 'Two-Wheeler'} commuters in ${city}`
      };
    }

    if (alt.id === 'induction_shift') {
      if (state.cooking === 'induction') {
        return {
          ...alt,
          title: 'Keep Induction Cooking + Use Lids & Clean Power',
          tailoredReason: 'Already clean-cooking — cuts kitchen smoke to near zero'
        };
      }
      if (state.cooking === 'solid') {
        return {
          ...alt,
          title: 'Switch Solid/Biomass Fire to LPG or Induction + Kettle',
          tailoredReason: 'High-priority home upgrade — stops heavy indoor smoke'
        };
      }
      return {
        ...alt,
        title: 'Shift Tea, Milk & Boiling from LPG Flame to Electric Kettle / Induction',
        tailoredReason: 'Tailored for your LPG kitchen — quick, affordable smoke cut'
      };
    }

    if (alt.id === 'n95_transit') {
      return {
        ...alt,
        title: highSmog
          ? `Wear a Sealed N95 Mask Outside in ${city} (AQI ${highSmog ? 'High' : 'Moderate'})`
          : `Keep a Snug N95 Mask Handy for Dusty Junctions in ${city}`,
        tailoredReason:
          state.vulnerability === 'asthma'
            ? 'Essential shield for Asthma / Breathing care'
            : state.vulnerability === 'kids_elderly'
              ? 'Protects kids & seniors during school/errand travel'
              : `Sized to ${city}'s current PM2.5 (${state.outdoorPm25} µg/m³)`
      };
    }

    return {
      ...alt,
      tailoredReason: `Keeps ${city} street air cleaner after sunset`
    };
  });
}

export function createDefaultCommunityPledges(): CommunityPledge[] {
  return [
    {
      id: 'no_idle',
      title: 'No-Idling School & Gate Drop-off Zone',
      desc: 'Parents & guards turn off engines while waiting at apartment/school gates.',
      joined: true,
      impact: 'Cuts concentrated tailpipe fumes right at children’s breathing height.'
    },
    {
      id: 'compost_pod',
      title: 'RWA Leaf Composting Pit',
      desc: 'Collect dry winter leaves for mulching instead of night-time bonfires.',
      joined: true,
      impact: 'Prevents localized PM2.5 spikes that double street-level smog after sunset.'
    },
    {
      id: 'carpool_pod',
      title: 'Morning Office & School Carpool Pod',
      desc: 'Match 3–4 neighbors on the same route 3 days a week.',
      joined: false,
      impact: 'Removes 2–3 vehicles per pod from peak-hour traffic congestion.'
    },
    {
      id: 'milestone_trees',
      title: 'Birthday & Newborn Baby Tree Grove',
      desc: 'Plant and tag a native sapling in the RWA park on every family birthday and baby birth day.',
      joined: true,
      impact: 'Builds lasting urban canopy shade, cools microclimates, and traps local road dust.'
    }
  ];
}

export function createDefaultMyths(): MythItem[] {
  return [
    {
      id: 'm1',
      myth: 'Wet bedsheets, camphor bowls, or DIY cardboard box fans can clean winter smog.',
      fact: 'Reality: Homemade "jugaad" fixes do not seal or capture microscopic 0.3–2.5 µm soot particles and can raise indoor dampness/mold. A certified True HEPA H13 purifier with proper room sealing is what actually removes PM2.5.',
      revealed: false
    },
    {
      id: 'm2',
      myth: 'A cloth mask or loose surgical mask blocks city smog.',
      fact: 'Reality: Cloth and loose surgical masks let fine smog leak through fabric pores and side gaps. A properly fitted N95 mask filters ≥95% of fine particles.',
      revealed: false
    },
    {
      id: 'm3',
      myth: 'Indoor houseplants alone are enough to purify a polluted room.',
      fact: 'Reality: Houseplants are great for greenery, but remove negligible PM2.5 in a normal room. Seal door gaps, vent cooking smoke, and run True HEPA filtration on bad AQI days.',
      revealed: false
    },
    {
      id: 'm4',
      myth: 'Morning 6 AM is always the freshest time for a winter walk.',
      fact: 'Reality: Cold winter nights trap smoke close to the ground until late morning. Midday (1:00–3:30 PM) is usually much cleaner for walks and airing out rooms.',
      revealed: false
    }
  ];
}

export function createDefaultQuiz(): QuizQuestion[] {
  return [
    {
      id: 'q1',
      q: 'What is the WHO 24-hour safe guideline for PM2.5?',
      opts: ['15 µg/m³', '60 µg/m³', '150 µg/m³'],
      ans: 0,
      explain: 'WHO recommends keeping 24-hour PM2.5 at or below 15 µg/m³ (India NAAQS is 60 µg/m³).',
      picked: null
    },
    {
      id: 'q2',
      q: 'Which time of day is usually safest for brief winter ventilation?',
      opts: ['6:00–8:00 AM', '1:00–3:30 PM', '9:00–11:00 PM'],
      ans: 1,
      explain: 'Afternoon sunlight warms the ground and breaks the cold inversion lid, dispersing trapped smog.',
      picked: null
    },
    {
      id: 'q3',
      q: 'What actually removes 99.97% of microscopic PM2.5 indoors?',
      opts: ['Wet towel over a fan', 'Certified True HEPA filter', 'Burning camphor / incense'],
      ans: 1,
      explain: 'Only a sealed True HEPA filter traps 99.97% of 0.3 µm particles; burning camphor or incense actually adds indoor PM2.5.',
      picked: null
    }
  ];
}
