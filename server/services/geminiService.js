import { config } from '../config.js';

const DEMO_DIAGNOSES = {
  'leaf-blast': {
    cropName: 'Paddy',
    diseaseName: 'Suspected Rice Leaf Blast (Magnaporthe oryzae)',
    confidence: 0.78,
    isUncertain: false,
    uncertaintyWarning:
      'Simulated Demo Analysis: Pattern matches Rice Blast lesions, but confirm in the field with a KVK agronomist before spraying.',
    symptoms: [
      'Spindle- or diamond-shaped lesions with greyish-white centers',
      'Dark brown borders along leaf blades',
      'Possible drying of heavily infected older leaves',
    ],
    preventiveMeasures: [
      'Pause excess urea (nitrogen) application until spread stops',
      'Avoid stagnant deep water; maintain light moist soil or shallow water',
      'Remove weeds from field bunds that harbour fungal spores',
    ],
    nextSteps: [
      'Check 10–15 nearby hills to estimate how much of the plot is affected',
      'Consult your local Krishi Vigyan Kendra (KVK) for approved fungicide guidance if spread exceeds 5%',
      'Use disease-tolerant varieties like Sahbhagi Dhan or Swarna Sub-1 next season',
    ],
  },
  'wheat-rust': {
    cropName: 'Wheat',
    diseaseName: 'Suspected Wheat Yellow / Stripe Rust (Puccinia striiformis)',
    confidence: 0.76,
    isUncertain: false,
    uncertaintyWarning:
      'Simulated Demo Analysis: Yellow-orange pustule lines resemble Stripe Rust. Confirm with local agriculture officer before treatment.',
    symptoms: [
      'Yellow-to-orange powdery pustules arranged in narrow stripes along leaf veins',
      'Yellowing around infected leaf strips during cool, humid mornings',
    ],
    preventiveMeasures: [
      'Monitor early-morning dew patches in January–February',
      'Avoid excessive late nitrogen top-dressing',
      'Plan rust-tolerant varieties (HD-3086, DBW-187) for next Rabi cycle',
    ],
    nextSteps: [
      'Inspect downwind rows to see if yellow dust rubs off on fingers',
      'Contact Bihar KVK / Block Agriculture Officer promptly to prevent spread across neighbouring fields',
    ],
  },
  'healthy-paddy': {
    cropName: 'Paddy',
    diseaseName: 'No Major Disease Detected (Healthy Foliage)',
    confidence: 0.84,
    isUncertain: false,
    uncertaintyWarning:
      'Simulated Demo Analysis: Leaf looks uniform green without visible fungal lesions. Continue routine field scouting.',
    symptoms: [
      'Uniform green leaf blade without necrotic spots or rust pustules',
      'Intact leaf margins and midrib',
    ],
    preventiveMeasures: [
      'Maintain balanced NPK nutrition and clean bunds',
      'Follow Alternate Wetting and Drying (AWD) irrigation where feasible',
    ],
    nextSteps: [
      'Repeat visual crop scouting every 7 days, especially after heavy rain or humid spells',
    ],
  },
  'unclear-blur': {
    cropName: 'Unknown / Crop Leaf',
    diseaseName: 'Uncertain — Image Too Blurry / Low Light',
    confidence: 0.34,
    isUncertain: true,
    uncertaintyWarning:
      'Warning: This photo is unclear or poorly lit. Do NOT apply any pesticide or fungicide based on this scan. Please retake a sharp, well-lit close-up photo.',
    symptoms: [
      'Leaf veins and spot boundaries cannot be clearly resolved',
      'Insufficient lighting or motion blur',
    ],
    preventiveMeasures: [
      'Hold camera steady 15–20 cm from a single affected leaf',
      'Take photo in natural daylight (avoid harsh shadows or flash glare)',
    ],
    nextSteps: [
      'Capture a clear close-up of both the upper and lower leaf surface',
      'If urgent wilting or pests are visible, visit your nearest KVK with a physical leaf sample',
    ],
  },
};

function extractJsonObject(text) {
  const match = String(text || '').match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

async function callGemini(bodyPayload) {
  const modelsToTry = [...new Set([config.geminiModel || 'gemini-2.5-flash', 'gemini-2.0-flash'])];
  for (const model of modelsToTry) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyPayload),
    });
    if (res.ok) {
      return { data: await res.json(), model };
    }
    const errText = await res.text().catch(() => '');
    console.warn(`Gemini API (${model}) returned ${res.status}: ${errText.slice(0, 200)}`);
    if (res.status !== 404) break;
  }
  return null;
}

export async function analyzeCropImage({
  imageBase64 = '',
  mimeType = 'image/jpeg',
  cropName = 'Paddy',
  sampleId = '',
  imageLabel = '',
  notes = '',
}) {
  if (config.geminiApiKey && imageBase64 && !mimeType.includes('svg')) {
    try {
      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
      const prompt = `You are KisanMitra AI, an honest agricultural assistant for farmers in Bihar, India.
Analyze this ${cropName} leaf image. Farmer notes: "${notes || 'None'}".
Rules:
1. Never present an uncertain diagnosis as guaranteed.
2. If the image is blurry, dark, too far away, or does not clearly show a plant leaf, set isUncertain=true and confidence <= 0.45 and warn the farmer clearly.
3. Do NOT prescribe specific commercial brand names or hazardous chemical dosages; recommend KVK / Block Agriculture Officer verification.
Return ONLY valid JSON with keys:
{
  "diseaseName": string,
  "confidence": number (0.0 to 0.95),
  "isUncertain": boolean,
  "uncertaintyWarning": string,
  "symptoms": string[],
  "preventiveMeasures": string[],
  "nextSteps": string[]
}`;

      const geminiRes = await callGemini({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: cleanBase64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
      });

      if (geminiRes?.data) {
        const rawText = geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = extractJsonObject(rawText);
        if (parsed && parsed.diseaseName) {
          return {
            cropName,
            imageLabel: imageLabel || 'Uploaded Leaf Photo',
            diseaseName: parsed.diseaseName,
            confidence: Math.min(0.95, Math.max(0.1, Number(parsed.confidence) || 0.5)),
            isUncertain: Boolean(parsed.isUncertain || Number(parsed.confidence) < 0.55),
            uncertaintyWarning:
              parsed.uncertaintyWarning ||
              'AI vision screening is advisory only. Verify with a local agricultural expert before spraying.',
            symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
            preventiveMeasures: Array.isArray(parsed.preventiveMeasures) ? parsed.preventiveMeasures : [],
            nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
            mode: 'gemini',
            modeLabel: `Live Gemini Vision AI (${geminiRes.model})`,
          };
        }
      }
    } catch (err) {
      console.warn('Gemini Vision request failed, using demo fallback:', err.message);
    }
  }

  // Honest Simulated Demo Analysis
  let template = null;
  if (sampleId && DEMO_DIAGNOSES[sampleId]) {
    template = DEMO_DIAGNOSES[sampleId];
  } else {
    const labelLower = `${imageLabel} ${notes}`.toLowerCase();
    if (labelLower.includes('blur') || labelLower.includes('dark') || labelLower.includes('unclear') || !imageBase64 || imageBase64.length < 400) {
      template = DEMO_DIAGNOSES['unclear-blur'];
    } else if (cropName.toLowerCase().includes('wheat') || labelLower.includes('rust')) {
      template = DEMO_DIAGNOSES['wheat-rust'];
    } else if (labelLower.includes('healthy')) {
      template = DEMO_DIAGNOSES['healthy-paddy'];
    } else {
      template = {
        ...DEMO_DIAGNOSES['leaf-blast'],
        cropName,
        diseaseName: `Possible ${cropName} Fungal / Nutrient Stress (Demo Screening)`,
        confidence: 0.62,
        isUncertain: true,
        uncertaintyWarning:
          'Simulated Demo Mode (GEMINI_API_KEY not configured): This is an illustrative screening only, not a live AI inspection of your uploaded photo. Configure GEMINI_API_KEY for live Gemini Vision analysis or consult your nearest KVK.',
      };
    }
  }

  return {
    cropName: template.cropName === 'Unknown / Crop Leaf' ? cropName : template.cropName,
    imageLabel: imageLabel || 'Uploaded Leaf Photo',
    diseaseName: template.diseaseName,
    confidence: template.confidence,
    isUncertain: template.isUncertain,
    uncertaintyWarning: template.uncertaintyWarning,
    symptoms: template.symptoms,
    preventiveMeasures: template.preventiveMeasures,
    nextSteps: template.nextSteps,
    mode: 'demo',
    modeLabel: 'Simulated Demo AI Mode (Set GEMINI_API_KEY for live Gemini Vision)',
  };
}

export async function chatWithAssistant({ message, farmer, history = [], language = 'en' }) {
  const isHindi = language === 'hi';
  const farmerContext = farmer
    ? `Farmer profile: Name=${farmer.name}, District=${farmer.district} (Bihar), Village=${
        farmer.village || 'N/A'
      }, FarmSize=${farmer.farmSizeAcres} acres, Soil=${farmer.soilType}, Irrigation=${
        farmer.irrigationMethod
      }, MainCrops=${(farmer.mainCrops || []).join(', ')}.`
    : 'Farmer profile: Bihar small/marginal farmer (general context).';

  if (config.geminiApiKey) {
    try {
      const systemInstruction = `You are KisanMitra AI, a helpful, honest agricultural assistant for farmers in Bihar, India.
${farmerContext}
Guidelines:
- Respond in ${isHindi ? 'simple, clear Hindi (Devanagari script)' : 'clear, simple English'} suitable for mobile reading.
- Give practical, step-by-step advice tailored to Bihar's climate and the farmer's soil/crops.
- If essential info (crop name, growth stage, soil moisture, symptoms) is missing, ask 1–2 brief follow-up questions.
- Clearly state when something is uncertain.
- NEVER invent government scheme names, subsidy amounts, or pesticide dosages; advise verifying schemes on official Bihar Agriculture portals / KVK.`;

      const recentHistory = history.slice(-6).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const geminiRes = await callGemini({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [...recentHistory, { role: 'user', parts: [{ text: message }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
      });

      if (geminiRes?.data) {
        const reply = geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return {
            reply: reply.trim(),
            mode: 'gemini',
            modeLabel: `Live Gemini AI Assistant (${geminiRes.model})`,
          };
        }
      }
    } catch (err) {
      console.warn('Gemini Chat failed, using demo fallback:', err.message);
    }
  }

  // Honest Simulated Demo Assistant using farmer's saved profile
  const q = String(message || '').toLowerCase();
  const district = farmer?.district || 'Bihar';
  const soil = farmer?.soilType || 'Alluvial Loam';
  const crops = (farmer?.mainCrops || ['Paddy', 'Wheat']).join(', ');
  let reply = '';

  if (isHindi) {
    if (q.includes('yellow') || q.includes('disease') || q.includes('spot') || q.includes('पील') || q.includes('रोग')) {
      reply =
        `नमस्ते! ${district} (${soil}) में पत्तियों का पीला पड़ना या धब्बे नाइट्रोजन/जिंक की कमी, अधिक पानी या फफूंद रोग के कारण हो सकते हैं।\n\n` +
        `1. AI फसल डॉक्टर में दिन की रोशनी में पत्ती की साफ तस्वीर अपलोड करें।\n` +
        `2. बिना पुष्टि के कीटनाशक न छिड़कें; अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से सलाह लें।\n\n` +
        `कृपया बताएं: यह किस फसल में है और बुवाई के कितने दिन हो गए हैं?`;
    } else if (q.includes('water') || q.includes('irrigat') || q.includes('सिंच') || q.includes('पानी')) {
      reply =
        `${district} (${soil}) में सिंचाई का सही समय फसल की अवस्था और मौसम पर निर्भर करता है।\n\n` +
        `• गेहूं: बुवाई के ~21 दिन बाद (ताज जड़ अवस्था / CRI) सिंचाई सबसे महत्वपूर्ण होती है।\n` +
        `• धान: वानस्पतिक अवस्था में जरूरत अनुसार हल्की सिंचाई से डीजल/बिजली बचती है।\n\n` +
        `बेहतर सलाह के लिए स्मार्ट सिंचाई सलाहकार पेज देखें या फसल की अवस्था बताएं।`;
    } else if (q.includes('mandi') || q.includes('price') || q.includes('मंडी') || q.includes('भाव')) {
      reply =
        `${district} के आसपास मंडी भाव की तुलना करके बेचने से बेहतर मुनाफा मिल सकता है। मंडी भाव पेज पर पटना, बिहारशरीफ, मुजफ्फरपुर, गया और पूर्णिया के डेमो भाव देखें और वाहन खर्च जरूर जोड़ें। आप कौन-सी फसल बेचना चाहते हैं?`;
    } else {
      reply =
        `आपकी प्रोफ़ाइल (${district}, मिट्टी: ${soil}, फसलें: ${crops}) के आधार पर मैं फसल रोग, सिंचाई, बीज-खाद, भंडारण और मंडी भाव में मदद कर सकता हूँ।\n\nकृपया बताएं आपका सवाल किस फसल और किस अवस्था के बारे में है?`;
    }
    return {
      reply,
      mode: 'demo',
      modeLabel: 'डेमो सिमुलेशन मोड (लाइव Gemini के लिए GEMINI_API_KEY जोड़ें)',
    };
  }

  if (q.includes('yellow') || q.includes('disease') || q.includes('spot') || q.includes('blight') || q.includes('leaf')) {
    reply =
      `Yellowing or leaf spots in ${district} (${soil}) can have multiple causes — nitrogen/zinc deficiency, excess standing water, or fungal infection like Blast/Blight.\n\n` +
      `Quick steps:\n` +
      `1. Check if yellowing starts on older lower leaves (often nitrogen) or younger top leaves/spots (possible micronutrient or disease).\n` +
      `2. Upload a clear daylight leaf photo in AI Crop Doctor for structured symptom screening.\n` +
      `3. Avoid spraying chemicals blindly; confirm with your local Krishi Vigyan Kendra (KVK).\n\n` +
      `To narrow this down: Which crop is affected, how many days since sowing, and are there spots or only pale colour?`;
  } else if (q.includes('water') || q.includes('irrigat') || q.includes('rain')) {
    reply =
      `For ${district} (${soil} soil), irrigation timing depends on crop stage and recent rain.\n\n` +
      `• Wheat: Crown Root Initiation (~21 days after sowing) and Flowering are the most critical stages.\n` +
      `• Paddy: Alternate Wetting & Drying saves diesel/electricity without hurting yield in vegetative stage.\n\n` +
      `Tell me which crop, its current growth stage, and your last irrigation date — or open Smart Irrigation Advisor for a tailored check.`;
  } else if (q.includes('mandi') || q.includes('price') || q.includes('sell') || q.includes('market')) {
    reply =
      `In ${district}, comparing prices across nearby mandis before arranging transport can improve net earnings.\n\n` +
      `• Check Mandi Price Intelligence to compare sample prices across Patna, Biharsharif, Muzaffarpur, Gaya, Purnia, and Darbhanga.\n` +
      `• Always factor in loading, mandi fees, and transport cost per quintal.\n` +
      `• Note: Current prices inside KisanMitra are clearly marked demo figures unless live Agmarknet feed is connected.\n\n` +
      `Which crop are you planning to sell, and roughly how many quintals do you have?`;
  } else if (q.includes('seed') || q.includes('fertilizer') || q.includes('urea') || q.includes('dap') || q.includes('sow')) {
    reply =
      `Based on your saved profile (${district}, ${soil}, ${farmer?.farmSizeAcres || 2} acres), start with certified seeds suited to your flood/drought risk and apply fertilizers based on a Soil Health Card.\n\n` +
      `• Avoid applying all Urea at once — split applications improve uptake and lower pest risk.\n` +
      `• Open the Seed & Fertilizer Advisor to estimate seed quantity for your exact acreage.\n\n` +
      `Which crop and season (Kharif, Rabi, or Zaid) are you preparing for?`;
  } else if (q.includes('harvest') || q.includes('store') || q.includes('storage')) {
    reply =
      `Proper harvesting moisture and storage protect your profit:\n\n` +
      `1. Dry grains (paddy/wheat/maize) down to safe moisture (~12–13%) before bagging so fungus and weevils do not spoil stock.\n` +
      `2. Keep gunny bags on wooden pallets away from damp walls.\n` +
      `3. For potatoes/onions, sort out bruised tubers before cold storage or ventilated shed storage.\n\n` +
      `Which crop are you preparing to harvest or store?`;
  } else {
    reply =
      `I am looking at your farm profile (${district}, ${soil} soil, crops: ${crops}).\n\n` +
      `I can help with crop disease checks, irrigation timing, seed & fertilizer planning, mandi comparisons, and storage.\n\n` +
      `Could you share a bit more detail — which crop is your question about, and what growth stage is it in right now?`;
  }

  return {
    reply,
    mode: 'demo',
    modeLabel: 'Simulated Demo AI Assistant (Set GEMINI_API_KEY for live Gemini responses)',
  };
}
