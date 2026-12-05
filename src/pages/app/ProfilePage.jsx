import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, LogOut, RefreshCw, Shield } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../../i18n';

const DISTRICTS = [
  'Patna',
  'Nalanda',
  'Muzaffarpur',
  'Darbhanga',
  'Gaya',
  'Purnia',
  'Bhagalpur',
  'Samastipur',
];
const SOILS = [
  'Alluvial Loam',
  'Clay Loam (Kewal)',
  'Sandy Loam',
  'Calcareous Alluvial',
  'Diara / Tal Heavy Clay',
];

export default function ProfilePage() {
  const {
    farmer,
    updateProfile,
    logout,
    syncQueueCount,
    syncNow,
    isSyncing,
    isOnline,
    analyticsConsent,
    setConsent,
    t,
  } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: farmer?.name || 'Ramesh Kumar',
    district: farmer?.district || 'Nalanda',
    village: farmer?.village || '',
    preferredLanguage: farmer?.preferredLanguage || 'en',
    farmSizeAcres: String(farmer?.farmSizeAcres || 2.5),
    soilType: farmer?.soilType || 'Clay Loam (Kewal)',
    irrigationMethod: farmer?.irrigationMethod || 'Diesel / Electric Tubewell',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        ...form,
        farmSizeAcres: Number(form.farmSizeAcres) || 2,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title={t.profile.pageTitle}
      subtitle={t.profile.pageSub}
    >
      <SeoHead
        title="Profile & Settings — KisanMitra AI"
        description="Manage your KisanMitra AI farm profile and offline PWA settings."
        canonicalPath="/profile"
        noindex
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="km-card p-6 lg:col-span-2 space-y-5">
          <h2 className="text-lg font-extrabold text-[#123C2A]">{t.profile.detailsTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-name" className="km-label">
                {t.auth.farmerName}
              </label>
              <input
                id="pf-name"
                className="km-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="pf-dist" className="km-label">
                {t.dashboard.district}
              </label>
              <select
                id="pf-dist"
                className="km-input"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-vil" className="km-label">
                {t.auth.villageLabel}
              </label>
              <input
                id="pf-vil"
                className="km-input"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="pf-size" className="km-label">
                {t.auth.sizeLabel}
              </label>
              <input
                id="pf-size"
                type="number"
                step="0.25"
                min="0.25"
                className="km-input"
                value={form.farmSizeAcres}
                onChange={(e) => setForm({ ...form, farmSizeAcres: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="pf-soil" className="km-label">
                {t.auth.soilLabel}
              </label>
              <select
                id="pf-soil"
                className="km-input"
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
              >
                {SOILS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-lang" className="km-label">
                {t.auth.langLabel}
              </label>
              <select
                id="pf-lang"
                className="km-input"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="km-btn-primary">
            <Save className="h-4 w-4" />
            {saving ? t.profile.savingBtn : t.profile.saveBtn}
          </button>
        </form>

        <div className="space-y-5">
          <section className="km-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#123C2A]">{t.profile.syncTitle}</h2>
            <p className="text-xs text-[#4A5550]">
              <strong>{isOnline ? t.status.online : t.status.offlineShort}</strong> • {t.status.queued}:{' '}
              <strong>{syncQueueCount}</strong>
            </p>
            <button
              type="button"
              onClick={syncNow}
              disabled={!isOnline || isSyncing || syncQueueCount === 0}
              className="km-btn-outline w-full text-sm py-2"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
              {t.profile.syncBtn}
            </button>
          </section>

          <section className="km-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#2E8B57]" /> {t.profile.privacyTitle}
            </h2>
            <p className="text-xs text-[#4A5550]">
              <strong>{analyticsConsent || '—'}</strong>
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConsent('granted')}
                className="flex-1 rounded-xl border border-[#123C2A]/20 py-2 text-xs font-bold text-[#123C2A] hover:bg-[#EEF5F1]"
              >
                {t.profile.allowAnalytics}
              </button>
              <button
                type="button"
                onClick={() => setConsent('denied')}
                className="flex-1 rounded-xl border border-[#123C2A]/20 py-2 text-xs font-bold text-[#4A5550] hover:bg-[#F8F7F0]"
              >
                {t.profile.optOut}
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="km-btn-outline w-full border-red-200 text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" /> {t.profile.signOut}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
