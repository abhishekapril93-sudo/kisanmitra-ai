const SOIL_HOLDING_DAYS = {
  'Clay Loam (Kewal)': 2,
  'Diara / Tal Heavy Clay': 2,
  'Alluvial Loam': 0,
  'Calcareous Alluvial': 0,
  'Sandy Loam': -2,
};

const CROP_STAGE_RULES = {
  Paddy: {
    'Transplanting / Establishment': { intervalDays: 3, depth: '2–3 cm shallow water', critical: true },
    'Active Tillering': { intervalDays: 5, depth: '3–4 cm (Alternate Wetting & Drying)', critical: true },
    'Panicle Initiation / Flowering': { intervalDays: 4, depth: '4–5 cm standing moisture', critical: true },
    'Grain Filling / Maturity': { intervalDays: 8, depth: 'Drain 10–12 days before harvest', critical: false },
  },
  Wheat: {
    'Crown Root Initiation (CRI — 21 DAS)': { intervalDays: 21, depth: '4–5 cm light irrigation', critical: true },
    'Tillering / Jointing (40–45 DAS)': { intervalDays: 18, depth: '5 cm moderate irrigation', critical: false },
    'Flowering / Booting (65–70 DAS)': { intervalDays: 16, depth: '5 cm steady moisture', critical: true },
    'Milking / Dough Stage (85–100 DAS)': { intervalDays: 16, depth: 'Light 4 cm (avoid lodging on windy days)', critical: true },
  },
  Maize: {
    'Knee-High Vegetative': { intervalDays: 12, depth: 'Furrow irrigation 4–5 cm', critical: false },
    'Tasseling & Silking': { intervalDays: 8, depth: '5 cm critical furrow irrigation', critical: true },
    'Grain Filling': { intervalDays: 11, depth: '4–5 cm moderate furrow watering', critical: true },
  },
  Potato: {
    'Stolon Formation (25–30 DAS)': { intervalDays: 9, depth: 'Light ridge-furrow watering (2/3 ridge height)', critical: true },
    'Tuber Bulking (45–65 DAS)': { intervalDays: 8, depth: 'Consistent light furrow watering', critical: true },
    'Maturation': { intervalDays: 14, depth: 'Stop watering 10 days before digging', critical: false },
  },
};

export function buildIrrigationAdvice({
  cropName = 'Wheat',
  growthStage = 'Crown Root Initiation (CRI — 21 DAS)',
  soilType = 'Alluvial Loam',
  lastIrrigationDate = '',
  observedRainfallMm = 0,
  weather,
}) {
  const cropRules = CROP_STAGE_RULES[cropName] || {
    [growthStage]: { intervalDays: 10, depth: '4–5 cm moderate irrigation', critical: false },
  };
  const stageRule =
    cropRules[growthStage] ||
    Object.values(cropRules)[0] || {
      intervalDays: 10,
      depth: '4–5 cm moderate irrigation',
      critical: false,
    };

  const soilAdjust = SOIL_HOLDING_DAYS[soilType] ?? 0;
  const effectiveInterval = Math.max(3, stageRule.intervalDays + soilAdjust);

  let daysSince = 7;
  if (lastIrrigationDate) {
    const diffMs = Date.now() - new Date(lastIrrigationDate).getTime();
    if (!Number.isNaN(diffMs)) {
      daysSince = Math.max(0, Math.round(diffMs / 86400000));
    }
  }

  const forecastRain = Number(weather?.rainNext3DaysMm || 0);
  const totalRecentRain = Number(observedRainfallMm || 0) + forecastRain;

  let timingRecommendation = '';
  let urgency = 'moderate';

  if (totalRecentRain >= 20) {
    timingRecommendation = 'Hold irrigation for 4–5 days and ensure field drainage';
    urgency = 'hold';
  } else if (totalRecentRain >= 10) {
    timingRecommendation = 'Delay irrigation by 2–3 days; re-check topsoil moisture after rain';
    urgency = 'low';
  } else if (daysSince >= effectiveInterval) {
    timingRecommendation = 'Irrigate within the next 24–48 hours (early morning or late afternoon)';
    urgency = 'high';
  } else {
    const remaining = Math.max(1, effectiveInterval - daysSince);
    timingRecommendation = `Schedule next irrigation in ~${remaining} day${remaining > 1 ? 's' : ''}`;
    urgency = stageRule.critical && remaining <= 2 ? 'high' : 'moderate';
  }

  const wateringAdvice =
    `Target ${stageRule.depth}. In ${soilType}, avoid over-flooding so roots get sufficient aeration.` +
    (cropName === 'Potato' ? ' Never submerge the top of potato ridges.' : '');

  const rainfallNote =
    totalRecentRain > 0
      ? `Combined user-reported + forecast rainfall is ~${totalRecentRain.toFixed(
          1
        )} mm. Adjust pump runtime accordingly.`
      : 'No significant rainfall expected in the next 3 days based on available forecast.';

  const explanation =
    `${cropName} at the "${growthStage}" stage typically needs watering every ~${effectiveInterval} days in ${soilType}. ` +
    `Your last irrigation was ${daysSince} day(s) ago. ` +
    (stageRule.critical
      ? 'This is a moisture-sensitive stage where water stress can noticeably affect yield.'
      : 'Maintain steady soil moisture without waterlogging.');

  return {
    cropName,
    growthStage,
    soilType,
    lastIrrigationDate,
    daysSinceLastIrrigation: daysSince,
    urgency,
    timingRecommendation,
    wateringAdvice,
    rainfallNote,
    explanation,
    weatherSource: weather?.source || 'demo',
    weatherIsDemo: weather?.isDemo !== false,
    weatherSourceLabel:
      weather?.sourceLabel || 'Demo / User-Provided Weather Information',
  };
}

const SEED_CATALOG = {
  Paddy: {
    Kharif: [
      {
        name: 'Swarna Sub-1',
        traits: 'Submergence tolerant (up to 14 days), well suited for flood-prone Bihar lowlands',
        durationDays: '140–145 days',
      },
      {
        name: 'Sahbhagi Dhan',
        traits: 'Drought tolerant for upland/midland plots with irregular monsoon rain',
        durationDays: '105–115 days',
      },
      {
        name: 'Rajendra Sweta / Sambha Mahsuri',
        traits: 'Fine grain quality with strong market demand in Patna & Nalanda mandis',
        durationDays: '135–145 days',
      },
    ],
    seedRateKgPerAcre: 14,
  },
  Wheat: {
    Rabi: [
      {
        name: 'HD-2967',
        traits: 'Widely adapted in Bihar alluvial plains, good yellow/brown rust tolerance',
        durationDays: '135–145 days',
      },
      {
        name: 'DBW-187 (Karan Vandana)',
        traits: 'High yield potential for timely sown irrigated plots; tolerant to lodging',
        durationDays: '120–130 days',
      },
      {
        name: 'HD-3086 (Pusa Gautami)',
        traits: 'Strong rust resistance and good chapati grain quality',
        durationDays: '130–140 days',
      },
    ],
    seedRateKgPerAcre: 42,
  },
  Maize: {
    Rabi: [
      {
        name: 'Shaktiman-1 / Shaktiman-4 (QPM)',
        traits: 'Quality Protein Maize suited for Bihar winter maize belts (Purnia, Samastipur)',
        durationDays: '135–145 days',
      },
      {
        name: 'DHM-117 / P3396 (Consult local KVK)',
        traits: 'Strong cob filling in alluvial soils with timely irrigation',
        durationDays: '130–140 days',
      },
    ],
    Kharif: [
      {
        name: 'Suwan / Shaktiman-2',
        traits: 'Performs well in drained upland plots during Kharif',
        durationDays: '95–105 days',
      },
    ],
    seedRateKgPerAcre: 8,
  },
  Potato: {
    Rabi: [
      {
        name: 'Kufri Jyoti / Kufri Pukhraj',
        traits: 'Early-to-medium bulking, popular across Nalanda and Patna potato belts',
        durationDays: '85–95 days',
      },
      {
        name: 'Kufri Sindhuri / Lal Gulab',
        traits: 'Red-skin variety favored in Bihar markets with good storage life',
        durationDays: '110–120 days',
      },
    ],
    seedRateKgPerAcre: 900,
  },
  'Lentil (Masoor)': {
    Rabi: [
      {
        name: 'HUL-57 / Arun (PL-77-12)',
        traits: 'Suited for Tal and South Bihar soils after paddy harvest',
        durationDays: '115–125 days',
      },
    ],
    seedRateKgPerAcre: 16,
  },
  Mustard: {
    Rabi: [
      {
        name: 'Pusa Bold / Rajendra Suflam',
        traits: 'Good oil content and frost tolerance in North & South Bihar',
        durationDays: '115–125 days',
      },
    ],
    seedRateKgPerAcre: 2,
  },
};

export function buildSeedFertilizerPlan({
  cropName = 'Wheat',
  soilType = 'Alluvial Loam',
  farmSizeAcres = 2,
  season = 'Rabi',
  growthStage = 'Pre-Sowing / Basal',
}) {
  const acres = Math.max(0.25, Math.min(100, Number(farmSizeAcres) || 1));
  const cropInfo = SEED_CATALOG[cropName] || SEED_CATALOG.Wheat;
  const varieties =
    cropInfo[season] ||
    cropInfo.Rabi ||
    cropInfo.Kharif || [
      {
        name: `State-recommended ${cropName} variety`,
        traits: `Verify certified seed availability at Bihar Rajya Beej Nigam or local KVK`,
        durationDays: 'Season dependent',
      },
    ];

  const seedKg = Math.round((cropInfo.seedRateKgPerAcre || 20) * acres);
  const compostTonnes = Number((2.5 * acres).toFixed(1));

  const nutrientGuidance = [
    {
      title: 'Organic Base (FYM / Vermicompost)',
      detail: `Incorporate ~${compostTonnes} tonnes of well-decomposed farmyard manure or vermicompost before sowing to improve ${soilType} structure and moisture retention.`,
    },
    {
      title: 'Balanced NPK & Micro-Nutrients',
      detail: `Split Nitrogen (apply basal + critical top-dressing rather than all at once) and supply Phosphorus & Potassium based on your Soil Health Card. Zinc deficiency is common in Bihar calcareous soils — check soil test before applying zinc sulphate.`,
    },
    {
      title: 'Bio-Fertilizers & Seed Treatment',
      detail: `Treat seeds with Trichoderma or crop-specific Rhizobium/Azotobacter + PSB (Phosphate Solubilizing Bacteria) before sowing for healthier early root establishment.`,
    },
  ];

  if (growthStage && growthStage !== 'Pre-Sowing / Basal') {
    nutrientGuidance.unshift({
      title: `Current Stage Note (${growthStage})`,
      detail:
        'Since the crop is already standing, avoid heavy basal phosphorus/potash broadcasting; focus on timely split nitrogen only if leaves show deficiency and moisture is adequate.',
    });
  }

  return {
    cropName,
    soilType,
    farmSizeAcres: acres,
    season,
    growthStage,
    recommendedVarieties: varieties,
    nutrientGuidance,
    estimatedInputs: {
      estimatedSeedKg: `${seedKg} kg (approx. for ${acres} acres)`,
      organicManure: `${compostTonnes} tonnes well-rotted FYM / compost`,
      soilTestPriority:
        soilType.includes('Calcareous') || soilType.includes('Clay')
          ? 'High — test pH, organic carbon, and Zinc'
          : 'Recommended before basal fertilizer purchase',
    },
    disclaimer:
      'Advisory Notice: Specific chemical fertilizer bags (Urea/DAP/MOP) depend on your field’s Soil Health Card results. Please test your soil at the nearest Krishi Vigyan Kendra (KVK) or consult your Block Agriculture Officer before final chemical application.',
  };
}
