import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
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
const CROPS = [
  'Paddy',
  'Wheat',
  'Maize',
  'Potato',
  'Onion',
  'Lentil (Masoor)',
  'Gram (Chana)',
  'Mustard',
  'Makhana',
  'Litchi',
];
const SOILS = [
  'Alluvial Loam',
  'Clay Loam (Kewal)',
  'Sandy Loam',
  'Calcareous Alluvial',
  'Diara / Tal Heavy Clay',
];
const IRRIGATION = [
  'Diesel / Electric Tubewell',
  'Canal Irrigation',
  'Solar Pump',
  'Drip / Sprinkler',
  'Rainfed + Pond',
];

export default function RegisterPage() {
  const { register, loginDemo, t } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    pin: '1234',
    district: 'Nalanda',
    village: '',
    preferredLanguage: 'en',
    farmSizeAcres: '2.0',
    soilType: 'Alluvial Loam',
    irrigationMethod: 'Diesel / Electric Tubewell',
    mainCrops: ['Paddy', 'Wheat'],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleCrop = (crop) => {
    setForm((prev) => {
      const exists = prev.mainCrops.includes(crop);
      const next = exists
        ? prev.mainCrops.filter((c) => c !== crop)
        : [...prev.mainCrops, crop];
      return { ...prev, mainCrops: next.length ? next : [crop] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...form,
        farmSizeAcres: Number(form.farmSizeAcres) || 2,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Could not complete registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    await loginDemo();
    navigate('/dashboard');
  };

  return (
    <PublicLayout>
      <SeoHead
        title="Farmer Onboarding & Registration — KisanMitra AI"
        description="Create your KisanMitra AI farm profile for personalized Bihar crop health, irrigation, seed, and mandi intelligence."
        canonicalPath="/register"
        noindex
      />

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-forest-800 mb-2">
              <Sprout className="h-3.5 w-3.5" /> {t.auth.onboardingBadge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123C2A]">
              {t.auth.onboardingTitle}
            </h1>
            <p className="text-sm text-[#4A5550] mt-1">{t.auth.onboardingSub}</p>
          </div>
          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="km-btn-accent text-sm py-2.5 px-4 shrink-0"
          >
            <Sparkles className="h-4 w-4" /> {t.auth.exploreDemoBtn}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="km-card p-6 sm:p-8 space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-name" className="km-label">
                {t.auth.farmerName}
              </label>
              <input
                id="reg-name"
                type="text"
                required
                placeholder="e.g., Suresh Prasad"
                className="km-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="km-label">
                {t.auth.mobileLabel}
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                placeholder="e.g., 9876501234"
                className="km-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="reg-district" className="km-label">
                {t.auth.districtLabel}
              </label>
              <select
                id="reg-district"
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
              <label htmlFor="reg-village" className="km-label">
                {t.auth.villageLabel}
              </label>
              <input
                id="reg-village"
                type="text"
                placeholder="e.g., Harnaut / Sohsarai"
                className="km-input"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="reg-lang" className="km-label">
                {t.auth.langLabel}
              </label>
              <select
                id="reg-lang"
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

            <div>
              <label htmlFor="reg-size" className="km-label">
                {t.auth.sizeLabel}
              </label>
              <input
                id="reg-size"
                type="number"
                step="0.25"
                min="0.25"
                max="100"
                className="km-input"
                value={form.farmSizeAcres}
                onChange={(e) => setForm({ ...form, farmSizeAcres: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="reg-soil" className="km-label">
                {t.auth.soilLabel}
              </label>
              <select
                id="reg-soil"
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
              <label htmlFor="reg-irrigation" className="km-label">
                {t.auth.irrigationLabel}
              </label>
              <select
                id="reg-irrigation"
                className="km-input"
                value={form.irrigationMethod}
                onChange={(e) => setForm({ ...form, irrigationMethod: e.target.value })}
              >
                {IRRIGATION.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="km-label">{t.auth.cropsLabel}</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {CROPS.map((crop) => {
                const active = form.mainCrops.includes(crop);
                return (
                  <button
                    key={crop}
                    type="button"
                    onClick={() => toggleCrop(crop)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold border transition ${
                      active
                        ? 'bg-[#123C2A] text-[#F8F7F0] border-[#123C2A]'
                        : 'bg-white text-[#4A5550] border-[#123C2A]/20 hover:border-[#123C2A]'
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3.5 w-3.5 text-[#F4C542]" />}
                    {crop}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:w-1/2">
            <label htmlFor="reg-pin" className="km-label">
              {t.auth.quickPinLabel}
            </label>
            <input
              id="reg-pin"
              type="password"
              maxLength={6}
              className="km-input"
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[#4A5550]">
              {t.auth.alreadyRegistered}{' '}
              <Link to="/login" className="font-bold text-[#123C2A] underline">
                {t.auth.loginHere}
              </Link>
            </p>
            <button type="submit" disabled={loading} className="km-btn-primary w-full sm:w-auto">
              {loading ? t.auth.creatingBtn : t.auth.saveOpenBtn}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>
    </PublicLayout>
  );
}
