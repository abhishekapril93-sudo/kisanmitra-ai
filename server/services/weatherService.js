import { config } from '../config.js';
import { BIHAR_DISTRICTS } from '../data/biharAgriData.js';

function getDemoWeather(districtObj) {
  return {
    district: districtObj.name,
    tempC: 24,
    humidityPct: 58,
    windKmh: 9,
    rainNext3DaysMm: 2.0,
    condition: 'Mild & Partly Sunny (Post-Monsoon / Rabi Season)',
    forecast: [
      { day: 'Today', maxC: 25, minC: 13, rainMm: 0, condition: 'Clear' },
      { day: 'Tomorrow', maxC: 24, minC: 12, rainMm: 0.5, condition: 'Partly Cloudy' },
      { day: 'Day 3', maxC: 23, minC: 12, rainMm: 1.5, condition: 'Light Dew / Mist' },
    ],
    source: 'demo',
    isDemo: true,
    sourceLabel: 'Demo Seasonal Weather Data (Bihar — Connect online or set OPENWEATHER_API_KEY for live feed)',
    updatedAt: new Date().toISOString(),
  };
}

export async function getDistrictWeather(districtName = 'Nalanda') {
  const districtObj =
    BIHAR_DISTRICTS.find((d) => d.name.toLowerCase() === String(districtName).toLowerCase()) ||
    BIHAR_DISTRICTS[1];

  if (config.openWeatherApiKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${districtObj.lat}&lon=${districtObj.lon}&units=metric&appid=${encodeURIComponent(config.openWeatherApiKey)}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const first = data.list?.[0];
        const rain3d = (data.list || [])
          .slice(0, 24)
          .reduce((sum, item) => sum + (item.rain?.['3h'] || 0), 0);
        return {
          district: districtObj.name,
          tempC: Math.round(first?.main?.temp ?? 25),
          humidityPct: Math.round(first?.main?.humidity ?? 60),
          windKmh: Math.round((first?.wind?.speed ?? 2.5) * 3.6),
          rainNext3DaysMm: Number(rain3d.toFixed(1)),
          condition: first?.weather?.[0]?.description || 'Clear',
          forecast: (data.list || [])
            .filter((_, idx) => idx % 8 === 0)
            .slice(0, 3)
            .map((item, idx) => ({
              day: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : 'Day 3',
              maxC: Math.round(item.main?.temp_max ?? 26),
              minC: Math.round(item.main?.temp_min ?? 14),
              rainMm: Number((item.rain?.['3h'] || 0).toFixed(1)),
              condition: item.weather?.[0]?.main || 'Clear',
            })),
          source: 'live_openweather',
          isDemo: false,
          sourceLabel: 'Live Weather Data (OpenWeatherMap)',
          updatedAt: new Date().toISOString(),
        };
      }
    } catch {
      // Fall through to Open-Meteo or Demo
    }
  }

  if (config.enableLiveOpenMeteo) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${districtObj.lat}&longitude=${districtObj.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FKolkata&forecast_days=3`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const precip = data.daily?.precipitation_sum || [0, 0, 0];
        const rain3d = precip.reduce((a, b) => a + (Number(b) || 0), 0);
        return {
          district: districtObj.name,
          tempC: Math.round(data.current?.temperature_2m ?? 24),
          humidityPct: Math.round(data.current?.relative_humidity_2m ?? 60),
          windKmh: Math.round(data.current?.wind_speed_10m ?? 8),
          rainNext3DaysMm: Number(rain3d.toFixed(1)),
          condition: rain3d > 5 ? 'Showers Expected' : 'Partly Clear',
          forecast: [0, 1, 2].map((idx) => ({
            day: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : 'Day 3',
            maxC: Math.round(data.daily?.temperature_2m_max?.[idx] ?? 25),
            minC: Math.round(data.daily?.temperature_2m_min?.[idx] ?? 13),
            rainMm: Number((precip[idx] || 0).toFixed(1)),
            condition: (precip[idx] || 0) > 2 ? 'Rain Likely' : 'Dry / Mild',
          })),
          source: 'live_openmeteo',
          isDemo: false,
          sourceLabel: 'Live Weather Forecast (Open-Meteo)',
          updatedAt: new Date().toISOString(),
        };
      }
    } catch {
      // Fall back to demo weather
    }
  }

  return getDemoWeather(districtObj);
}
