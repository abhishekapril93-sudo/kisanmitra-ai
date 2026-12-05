import { config } from '../config.js';
import { DEMO_MANDI_PRICES } from '../data/biharAgriData.js';

export async function getMandiPrices({ crop = '', district = '' } = {}) {
  // Optional live Agmarknet integration point when AGMARKNET_API_KEY is configured
  if (config.agmarknetApiKey && crop) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(
        config.agmarknetApiKey
      )}&format=json&limit=20&filters[state]=Bihar&filters[commodity]=${encodeURIComponent(crop)}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const payload = await res.json();
        if (Array.isArray(payload.records) && payload.records.length > 0) {
          const liveItems = payload.records.map((rec, idx) => ({
            id: `live-${idx}`,
            crop: rec.commodity || crop,
            variety: rec.variety || 'Standard',
            mandi: rec.market || 'Bihar Mandi',
            district: rec.district || district || 'Bihar',
            lat: 25.59,
            lon: 85.13,
            minPrice: Number(rec.min_price) || 0,
            modalPrice: Number(rec.modal_price) || 0,
            maxPrice: Number(rec.max_price) || 0,
            unit: '₹/Quintal',
            arrivalsTonnes: null,
            trendPct: 0,
            history: [{ day: 'Today', modal: Number(rec.modal_price) || 0 }],
          }));
          const bestOpportunity = [...liveItems].sort((a, b) => b.modalPrice - a.modalPrice)[0] || null;
          return {
            items: liveItems,
            bestOpportunity,
            isDemo: false,
            source: 'live_agmarknet',
            sourceLabel: 'Live Mandi Feed (Agmarknet / data.gov.in)',
          };
        }
      }
    } catch {
      // Fallback to demo dataset below
    }
  }

  let items = [...DEMO_MANDI_PRICES];
  if (crop && crop !== 'All') {
    const cLower = crop.toLowerCase();
    items = items.filter((item) => item.crop.toLowerCase().includes(cLower));
  }
  if (district && district !== 'All') {
    const dLower = district.toLowerCase();
    items = items.filter((item) => item.district.toLowerCase() === dLower);
  }

  const sortedByModal = [...items].sort((a, b) => b.modalPrice - a.modalPrice);
  const bestOpportunity = sortedByModal[0] || null;

  return {
    items,
    bestOpportunity,
    isDemo: true,
    source: 'demo',
    sourceLabel:
      'Demo Mandi Dataset (Illustrative Bihar prices for testing — configure AGMARKNET_API_KEY for live Agmarknet feeds)',
  };
}
