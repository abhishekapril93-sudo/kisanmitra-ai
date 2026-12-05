const API_BASE = '/api';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 15000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.isOffline = Boolean(data.offline);
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  health: () => request('/health'),
  getBiharMeta: () => request('/meta/bihar'),
  demoLogin: () => request('/auth/demo', { method: 'POST' }),
  registerFarmer: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginFarmer: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getFarmer: (id) => request(`/farmers/${encodeURIComponent(id)}`),
  updateFarmer: (id, patch) =>
    request(`/farmers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),

  getDashboard: (farmerId) => request(`/dashboard/${encodeURIComponent(farmerId)}`),

  analyzeCrop: (payload) =>
    request('/crop-doctor/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
      timeoutMs: 30000,
    }),
  getCropReports: (farmerId) =>
    request(`/crop-doctor/reports/${encodeURIComponent(farmerId)}`),
  deleteCropReport: (farmerId, reportId) =>
    request(`/crop-doctor/reports/${encodeURIComponent(farmerId)}/${encodeURIComponent(reportId)}`, {
      method: 'DELETE',
    }),

  getWeather: (district) => request(`/weather/${encodeURIComponent(district)}`),
  adviseIrrigation: (payload) =>
    request('/irrigation/advise', { method: 'POST', body: JSON.stringify(payload) }),
  getIrrigationLogs: (farmerId) =>
    request(`/irrigation/logs/${encodeURIComponent(farmerId)}`),

  getMandiPrices: ({ crop = '', district = '' } = {}) => {
    const params = new URLSearchParams();
    if (crop) params.set('crop', crop);
    if (district) params.set('district', district);
    return request(`/mandi/prices?${params.toString()}`);
  },

  adviseSeeds: (payload) =>
    request('/seeds/advise', { method: 'POST', body: JSON.stringify(payload) }),

  getChatHistory: (farmerId) => request(`/chat/${encodeURIComponent(farmerId)}`),
  sendChatMessage: (payload) =>
    request('/chat', { method: 'POST', body: JSON.stringify(payload), timeoutMs: 25000 }),

  getHistory: (farmerId) => request(`/history/${encodeURIComponent(farmerId)}`),
  addActivity: (payload) =>
    request('/history/activity', { method: 'POST', body: JSON.stringify(payload) }),
  saveRecommendation: (payload) =>
    request('/history/recommendation', { method: 'POST', body: JSON.stringify(payload) }),

  syncOfflineQueue: (actions) =>
    request('/sync', { method: 'POST', body: JSON.stringify({ actions }) }),

  submitContact: (payload) =>
    request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
};
