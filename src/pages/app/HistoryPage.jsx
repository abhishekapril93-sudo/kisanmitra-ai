import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, PlusCircle, BookmarkCheck, BookOpen, RefreshCw } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { offlineStore } from '../../utils/offlineStore';

export default function HistoryPage() {
  const { farmer, loginDemo, isOnline, enqueueOfflineAction, syncQueue, syncNow, isSyncing, showToast, t } =
    useApp();
  const [historyData, setHistoryData] = useState({
    activities: [],
    savedRecommendations: [],
    reports: [],
    irrigationLogs: [],
  });
  const [savedGuides, setSavedGuides] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newCrop, setNewCrop] = useState('Paddy');
  const [newNotes, setNewNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      let currentFarmer = farmer;
      if (!currentFarmer) currentFarmer = await loginDemo();
      const guides = await offlineStore.getSavedGuides();
      if (active) setSavedGuides(guides);

      if (currentFarmer && isOnline) {
        try {
          const res = await api.getHistory(currentFarmer.id);
          if (active) {
            setHistoryData(res);
            await offlineStore.setHistory(res);
          }
        } catch {
          const cached = await offlineStore.getHistory();
          if (active && cached) setHistoryData(cached);
        }
      } else {
        const cached = await offlineStore.getHistory();
        if (active && cached) setHistoryData(cached);
      }
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [farmer, isOnline, loginDemo]);

  const handleLogActivity = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const payload = {
      farmerId: farmer?.id || 'frm_demo_nalanda',
      activityType: 'field-log',
      title: newTitle.trim(),
      cropName: newCrop,
      notes: newNotes.trim(),
      activityDate: new Date().toISOString().slice(0, 10),
    };

    const optimistic = { ...payload, id: `local_${Date.now()}`, createdAt: new Date().toISOString() };
    const nextHistory = {
      ...historyData,
      activities: [optimistic, ...(historyData.activities || [])],
    };
    setHistoryData(nextHistory);
    await offlineStore.setHistory(nextHistory);
    setNewTitle('');
    setNewNotes('');

    if (!isOnline) {
      await enqueueOfflineAction({
        type: 'activity',
        label: `Field log: ${payload.title}`,
        payload,
      });
      return;
    }

    try {
      await api.addActivity(payload);
      showToast('Farming activity saved.', 'success');
    } catch {
      await enqueueOfflineAction({
        type: 'activity',
        label: `Field log: ${payload.title}`,
        payload,
      });
    }
  };

  return (
    <AppShell
      title={t.history.pageTitle}
      subtitle={t.history.pageSub}
    >
      <SeoHead
        title="Farming History — KisanMitra AI"
        description="Track your farm activities, saved recommendations, and offline guides."
        canonicalPath="/history"
        noindex
      />

      <div className="space-y-6">
        {/* Queued Offline Actions */}
        {syncQueue.length > 0 && (
          <section className="rounded-2xl bg-[#FEF9E7] border border-[#F4C542] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#123C2A]">
                {t.history.pendingTitle} ({syncQueue.length})
              </h2>
              <button
                type="button"
                onClick={syncNow}
                disabled={!isOnline || isSyncing}
                className="km-btn-primary py-1.5 px-3 text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {t.history.syncNow}
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-[#4A5550]">
              {syncQueue.map((q) => (
                <li key={q.queueId} className="rounded-lg bg-white px-3 py-2 border border-[#F4C542]/40">
                  <strong className="text-[#123C2A]">{q.label}</strong> —{' '}
                  {new Date(q.createdAt).toLocaleTimeString()}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Log New Field Activity (works online & offline) */}
        <form onSubmit={handleLogActivity} className="km-card p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#2E8B57]" /> {t.history.logTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="e.g., Applied vermicompost / weeded plot"
              className="km-input sm:col-span-2"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <select
              className="km-input"
              value={newCrop}
              onChange={(e) => setNewCrop(e.target.value)}
            >
              {['Paddy', 'Wheat', 'Maize', 'Potato', 'Mustard', 'Lentil (Masoor)'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Optional notes (quantity, weather, plot observation)"
              className="km-input flex-1"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
            />
            <button type="submit" className="km-btn-primary shrink-0">
              {t.history.saveActivity}
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activity Timeline */}
          <section className="km-card p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
              <History className="h-5 w-5 text-[#2E8B57]" /> {t.history.recentActivities}
            </h2>
            {loading ? (
              <p className="text-sm text-[#4A5550]">Loading history...</p>
            ) : (historyData.activities || []).length === 0 ? (
              <p className="text-sm text-[#4A5550]">No activities logged yet.</p>
            ) : (
              <div className="space-y-3">
                {historyData.activities.map((act) => (
                  <div key={act.id} className="rounded-xl bg-[#F8F7F0] p-3.5 border border-[#123C2A]/10">
                    <div className="flex items-center justify-between text-xs text-[#4A5550]">
                      <span className="font-bold text-[#2E8B57] uppercase">
                        {act.cropName || act.activityType}
                      </span>
                      <span>{act.activityDate}</span>
                    </div>
                    <p className="text-sm font-bold text-[#123C2A] mt-0.5">{act.title}</p>
                    {act.notes && <p className="text-xs text-[#4A5550] mt-1">{act.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Recommendations & Offline Guides */}
          <div className="space-y-6">
            <section className="km-card p-5 space-y-3">
              <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                <BookmarkCheck className="h-5 w-5 text-[#2E8B57]" /> {t.history.savedRecs}
              </h2>
              {(historyData.savedRecommendations || []).length === 0 ? (
                <p className="text-sm text-[#4A5550]">
                  Save a mandi watch or advice card to view it here.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {historyData.savedRecommendations.map((rec) => (
                    <div key={rec.id} className="rounded-xl bg-[#EEF5F1] p-3.5">
                      <p className="text-sm font-bold text-[#123C2A]">{rec.title}</p>
                      <p className="text-xs text-[#4A5550] mt-1">{rec.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="km-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#2E8B57]" /> {t.history.savedGuides}
                </h2>
                <Link to="/agriculture-knowledge" className="text-xs font-bold text-[#2E8B57] hover:underline">
                  {t.history.browseHub}
                </Link>
              </div>
              {savedGuides.length === 0 ? (
                <p className="text-sm text-[#4A5550]">
                  Open any article in the Knowledge Hub and click "Save for Offline Reading".
                </p>
              ) : (
                <div className="space-y-2">
                  {savedGuides.map((g) => (
                    <Link
                      key={g.slug}
                      to={`/agriculture-knowledge/${g.slug}`}
                      className="block rounded-xl border border-[#123C2A]/10 bg-[#F8F7F0] p-3 hover:bg-[#EEF5F1]"
                    >
                      <p className="text-sm font-bold text-[#123C2A]">{g.title}</p>
                      <p className="text-xs text-[#4A5550] mt-0.5">{g.category}</p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
