const DB_NAME = 'kisanmitra_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv_store';

function openIdb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unavailable'));
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openIdb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`km_${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

async function idbSet(key, value) {
  try {
    localStorage.setItem(`km_${key}`, JSON.stringify(value));
  } catch {
    // Ignore quota errors on localStorage
  }
  try {
    const db = await openIdb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback already written to localStorage
  }
}

export const offlineStore = {
  getFarmer: () => idbGet('farmer'),
  setFarmer: (farmer) => idbSet('farmer', farmer),
  clearFarmer: () => idbSet('farmer', null),

  getDashboard: () => idbGet('dashboard'),
  setDashboard: (data) => idbSet('dashboard', data),

  getReports: async () => (await idbGet('reports')) || [],
  setReports: (reports) => idbSet('reports', reports),

  getMandiCache: () => idbGet('mandi'),
  setMandiCache: (data) => idbSet('mandi', data),

  getHistory: () => idbGet('history'),
  setHistory: (data) => idbSet('history', data),

  getSavedGuides: async () => (await idbGet('saved_guides')) || [],
  toggleSavedGuide: async (article) => {
    const list = (await idbGet('saved_guides')) || [];
    const exists = list.some((a) => a.slug === article.slug);
    const updated = exists
      ? list.filter((a) => a.slug !== article.slug)
      : [{ ...article, savedAt: new Date().toISOString() }, ...list];
    await idbSet('saved_guides', updated);
    return updated;
  },

  getSyncQueue: async () => (await idbGet('sync_queue')) || [],
  enqueueAction: async (action) => {
    const queue = (await idbGet('sync_queue')) || [];
    const entry = {
      queueId: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...action,
    };
    const updated = [...queue, entry];
    await idbSet('sync_queue', updated);
    return updated;
  },
  setSyncQueue: (queue) => idbSet('sync_queue', queue),
};
