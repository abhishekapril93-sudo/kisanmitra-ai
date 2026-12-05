import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { offlineStore } from '../utils/offlineStore';
import { getMessages } from '../i18n';
import {
  getAnalyticsConsent,
  initAnalyticsIfConsented,
  setAnalyticsConsent as persistAnalyticsConsent,
  trackEvent,
} from '../utils/analytics';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [farmer, setFarmer] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncQueue, setSyncQueue] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem('km_lang');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });
  const [analyticsConsent, setAnalyticsConsentState] = useState(() => getAnalyticsConsent());
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshQueue = useCallback(async () => {
    const q = await offlineStore.getSyncQueue();
    setSyncQueue(q);
    return q;
  }, []);

  const syncNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 0;
    const queue = await offlineStore.getSyncQueue();
    if (!queue.length) return 0;
    setIsSyncing(true);
    try {
      const res = await api.syncOfflineQueue(queue);
      const failedIds = new Set(
        (res.results || []).filter((r) => r.status === 'failed').map((r) => r.queueId)
      );
      const remaining = queue.filter((q) => failedIds.has(q.queueId));
      await offlineStore.setSyncQueue(remaining);
      setSyncQueue(remaining);
      if (res.syncedCount > 0) {
        showToast(`Synced ${res.syncedCount} offline update(s) to KisanMitra server.`, 'success');
      }
      return res.syncedCount || 0;
    } catch {
      return 0;
    } finally {
      setIsSyncing(false);
    }
  }, [showToast]);

  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      const cachedFarmer = await offlineStore.getFarmer();
      await refreshQueue();
      if (cachedFarmer && mounted) {
        setFarmer(cachedFarmer);
        setLanguage(cachedFarmer.preferredLanguage || 'en');
        if (navigator.onLine) {
          api
            .getFarmer(cachedFarmer.id)
            .then(({ farmer: fresh }) => {
              if (mounted && fresh) {
                setFarmer(fresh);
                offlineStore.setFarmer(fresh);
              }
            })
            .catch(() => {});
        }
      }
      if (mounted) setLoadingAuth(false);
    }
    bootstrap();
    initAnalyticsIfConsented();
    return () => {
      mounted = false;
    };
  }, [refreshQueue]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      showToast('Back online! Checking for queued updates to sync.', 'success');
      syncNow();
    };
    const onOffline = () => {
      setIsOnline(false);
      showToast('You are offline. Saved reports, guides & profile remain available.', 'warning');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [showToast, syncNow]);

  const loginDemo = useCallback(async () => {
    try {
      const { farmer: demo } = await api.demoLogin();
      setFarmer(demo);
      setLanguage(demo.preferredLanguage || 'en');
      await offlineStore.setFarmer(demo);
      trackEvent('demo_login', { district: demo.district });
      showToast(`Signed in as Demo Farmer: ${demo.name} (${demo.district})`, 'success');
      return demo;
    } catch (err) {
      // Offline demo fallback if never logged in before
      const offlineDemo = {
        id: 'frm_demo_nalanda',
        name: 'Ramesh Kumar',
        phone: '9876543210',
        district: 'Nalanda',
        village: 'Sohsarai',
        preferredLanguage: 'en',
        farmSizeAcres: 2.5,
        soilType: 'Clay Loam (Kewal)',
        irrigationMethod: 'Diesel / Electric Tubewell',
        mainCrops: ['Paddy', 'Wheat', 'Potato'],
        isDemo: true,
      };
      setFarmer(offlineDemo);
      await offlineStore.setFarmer(offlineDemo);
      showToast('Loaded Demo Farmer profile in offline mode.', 'warning');
      return offlineDemo;
    }
  }, [showToast]);

  const login = useCallback(
    async (phone, pin) => {
      const { farmer: loggedIn } = await api.loginFarmer({ phone, pin });
      setFarmer(loggedIn);
      setLanguage(loggedIn.preferredLanguage || 'en');
      await offlineStore.setFarmer(loggedIn);
      trackEvent('farmer_login', { district: loggedIn.district });
      return loggedIn;
    },
    []
  );

  const register = useCallback(async (payload) => {
    const { farmer: created } = await api.registerFarmer(payload);
    setFarmer(created);
    setLanguage(created.preferredLanguage || 'en');
    await offlineStore.setFarmer(created);
    trackEvent('farmer_registration', { district: created.district });
    return created;
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      if (!farmer) return null;
      const optimistic = { ...farmer, ...patch };
      setFarmer(optimistic);
      if (patch.preferredLanguage) setLanguage(patch.preferredLanguage);
      await offlineStore.setFarmer(optimistic);

      if (!isOnline) {
        await offlineStore.enqueueAction({
          type: 'profile',
          label: 'Update Farmer Profile',
          payload: { farmerId: farmer.id, patch },
        });
        await refreshQueue();
        showToast('Profile saved offline. Will sync automatically when online.', 'warning');
        return optimistic;
      }

      const { farmer: updated } = await api.updateFarmer(farmer.id, patch);
      setFarmer(updated);
      await offlineStore.setFarmer(updated);
      showToast('Profile updated successfully.', 'success');
      return updated;
    },
    [farmer, isOnline, refreshQueue, showToast]
  );

  const enqueueOfflineAction = useCallback(
    async (action) => {
      await offlineStore.enqueueAction(action);
      await refreshQueue();
      showToast(`Saved offline: ${action.label}. Will sync when connected.`, 'warning');
    },
    [refreshQueue, showToast]
  );

  const logout = useCallback(async () => {
    setFarmer(null);
    await offlineStore.clearFarmer();
    showToast('Signed out from this device.', 'info');
  }, [showToast]);

  const setConsent = useCallback((choice) => {
    persistAnalyticsConsent(choice);
    setAnalyticsConsentState(choice);
    if (choice === 'granted') initAnalyticsIfConsented();
  }, []);

  const changeLanguage = useCallback(
    async (nextLang) => {
      const code = nextLang === 'hi' ? 'hi' : 'en';
      setLanguage(code);
      try {
        localStorage.setItem('km_lang', code);
      } catch {
        // Ignore
      }
      if (farmer) {
        const optimistic = { ...farmer, preferredLanguage: code };
        setFarmer(optimistic);
        await offlineStore.setFarmer(optimistic);
        if (isOnline) {
          api.updateFarmer(farmer.id, { preferredLanguage: code }).catch(() => {});
        }
      }
    },
    [farmer, isOnline]
  );

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
    }
  }, [language]);

  const t = getMessages(language);

  return (
    <AppContext.Provider
      value={{
        farmer,
        loadingAuth,
        isOnline,
        syncQueue,
        syncQueueCount: syncQueue.length,
        isSyncing,
        syncNow,
        language,
        setLanguage,
        changeLanguage,
        t,
        loginDemo,
        login,
        register,
        updateProfile,
        enqueueOfflineAction,
        logout,
        analyticsConsent,
        setConsent,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-semibold shadow-soft border transition-all ${
            toast.type === 'success'
              ? 'bg-[#123C2A] text-[#F8F7F0] border-[#F4C542]/40'
              : toast.type === 'warning'
              ? 'bg-[#FEF9E7] text-[#123C2A] border-[#F4C542]'
              : 'bg-white text-[#1E2421] border-[#123C2A]/20'
          }`}
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
