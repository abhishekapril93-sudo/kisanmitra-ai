export async function seedDemoData(db) {
  const existing = await db.getDemoFarmer();
  if (existing) return existing;

  const demoFarmer = await db.createFarmer({
    id: 'frm_demo_nalanda',
    name: 'Ramesh Kumar',
    phone: '9876543210',
    pin: '1234',
    district: 'Nalanda',
    village: 'Sohsarai',
    preferredLanguage: 'en',
    farmSizeAcres: 2.5,
    soilType: 'Clay Loam (Kewal)',
    irrigationMethod: 'Diesel / Electric Tubewell',
    mainCrops: ['Paddy', 'Wheat', 'Potato'],
    isDemo: true,
  });

  await db.createReport({
    id: 'rep_demo_1',
    farmerId: demoFarmer.id,
    cropName: 'Paddy',
    imageLabel: 'Sample Paddy Leaf (Blast Symptoms)',
    diseaseName: 'Suspected Rice Leaf Blast (Magnaporthe oryzae)',
    confidence: 0.78,
    isUncertain: false,
    uncertaintyWarning:
      'Visual leaf analysis indicates probable Rice Blast, but field inspection by a Krishi Vigyan Kendra (KVK) specialist is recommended before chemical spraying.',
    symptoms: [
      'Diamond or spindle-shaped spots with grey/whitish centers',
      'Dark brown margins around lesions along leaf blades',
      'Early leaf tip drying in humid patches',
    ],
    preventiveMeasures: [
      'Avoid excess nitrogen (urea) top-dressing during active leaf spotting',
      'Maintain shallow standing water rather than deep continuous flooding',
      'Keep field bunds weed-free to reduce fungal host buildup',
    ],
    nextSteps: [
      'Inspect 10–15 random hills across the plot to check spread percentage',
      'Consult Nalanda KVK or Block Agriculture Officer for verified treatment guidance',
      'Retake a close-up photo in morning daylight in 4 days to track recovery',
    ],
    mode: 'demo',
    notes: 'Demo sample report for Nalanda Kharif paddy plot.',
  });

  await db.createIrrigationLog({
    id: 'irr_demo_1',
    farmerId: demoFarmer.id,
    cropName: 'Wheat',
    growthStage: 'Crown Root Initiation (CRI — 21 DAS)',
    soilType: 'Clay Loam (Kewal)',
    lastIrrigationDate: new Date(Date.now() - 12 * 86400000).toISOString().slice(0, 10),
    timingRecommendation: 'Irrigate within the next 24–48 hours (morning or late afternoon)',
    wateringAdvice:
      'Apply light-to-moderate irrigation (around 4–5 cm depth). Avoid waterlogging in heavy Kewal clay soil.',
    rainfallNote: 'Low rainfall expected over the next 3 days; timely CRI watering protects tiller formation.',
    explanation:
      'Crown Root Initiation (20–25 days after sowing) is the most moisture-sensitive stage for wheat in Bihar. Delaying irrigation at CRI reduces root branching and final grain count.',
    weatherSource: 'demo',
  });

  await db.createActivity({
    id: 'act_demo_1',
    farmerId: demoFarmer.id,
    activityType: 'sowing',
    title: 'Rabi Wheat Sowing Completed (HD-2967)',
    cropName: 'Wheat',
    notes: 'Sown in 1.5 acres after paddy harvest with zero-till drill.',
    activityDate: new Date(Date.now() - 21 * 86400000).toISOString().slice(0, 10),
  });

  await db.createActivity({
    id: 'act_demo_2',
    farmerId: demoFarmer.id,
    activityType: 'inspection',
    title: 'Saved AI Crop Health Check — Paddy Plot',
    cropName: 'Paddy',
    notes: 'Checked spindle-shaped leaf spots; reduced urea top-dressing.',
    activityDate: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
  });

  await db.createSavedRecommendation({
    id: 'rec_demo_1',
    farmerId: demoFarmer.id,
    category: 'market',
    title: 'Paddy Selling Watch — Patna vs Biharsharif',
    summary:
      'Sample prices show Patna Musallahpur Hat modal price ₹70/quintal higher than Biharsharif. Factor transport cost before deciding.',
    payload: { crop: 'Paddy', bestMandi: 'Patna Musallahpur Hat' },
  });

  return demoFarmer;
}
