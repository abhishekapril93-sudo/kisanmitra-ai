import React, { useState } from 'react';
import { Sprout, ShieldCheck, Layers, AlertCircle } from 'lucide-react';
import { AdaptiveLayout } from '../../components/layout/AdaptiveLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { trackEvent } from '../../utils/analytics';

export default function SeedFertilizerPage() {
  const { farmer, isOnline, showToast, t } = useApp();
  const [cropName, setCropName] = useState(farmer?.mainCrops?.[0] || 'Wheat');
  const [soilType, setSoilType] = useState(farmer?.soilType || 'Alluvial Loam');
  const [farmSizeAcres, setFarmSizeAcres] = useState(String(farmer?.farmSizeAcres || 2));
  const [season, setSeason] = useState('Rabi');
  const [growthStage, setGrowthStage] = useState('Pre-Sowing / Basal');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isOnline) {
      setError('Please connect online to generate a fresh plan, or check your offline Knowledge Hub guides.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.adviseSeeds({
        farmerId: farmer?.id,
        cropName,
        soilType,
        farmSizeAcres: Number(farmSizeAcres) || 1,
        season,
        growthStage,
        savePlan: Boolean(farmer?.id),
      });
      setPlan(res.plan);
      trackEvent('seed_fertilizer_plan', { crop: cropName, season });
      if (farmer?.id) showToast('Seed & nutrient plan saved to your history.', 'success');
    } catch (err) {
      setError(err.message || 'Unable to generate input plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdaptiveLayout
      title={t.seeds.pageTitle}
      subtitle={t.seeds.pageSub}
    >
      <SeoHead
        title="Seed & Fertilizer Advisor for Bihar Farmers | KisanMitra AI"
        description="Get Bihar-adapted seed selection guidance, organic & NPK nutrient planning, and Soil Health Card reminders scaled to your farm acreage."
        canonicalPath="/seed-fertilizer-advisor"
        keywords={[
          'seed selection guide Indian farmers',
          'fertilizer management Bihar',
          'Bihar certified seeds advisor',
        ]}
      />

      {!farmer && (
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-[#123C2A]">
            {t.seeds.publicHeading}
          </h1>
          <p className="text-base text-[#4A5550] mt-1">{t.seeds.publicSub}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="km-card p-5 sm:p-6 lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="sf-crop" className="km-label">
              {t.seeds.cropLabel}
            </label>
            <select
              id="sf-crop"
              className="km-input"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
            >
              {['Wheat', 'Paddy', 'Maize', 'Potato', 'Lentil (Masoor)', 'Mustard'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sf-season" className="km-label">
              {t.seeds.seasonLabel}
            </label>
            <select
              id="sf-season"
              className="km-input"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            >
              {['Kharif', 'Rabi', 'Zaid'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sf-soil" className="km-label">
              {t.seeds.soilLabel}
            </label>
            <select
              id="sf-soil"
              className="km-input"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            >
              {[
                'Alluvial Loam',
                'Clay Loam (Kewal)',
                'Sandy Loam',
                'Calcareous Alluvial',
                'Diara / Tal Heavy Clay',
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sf-size" className="km-label">
              {t.seeds.sizeLabel}
            </label>
            <input
              id="sf-size"
              type="number"
              step="0.25"
              min="0.25"
              max="100"
              className="km-input"
              value={farmSizeAcres}
              onChange={(e) => setFarmSizeAcres(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="sf-stage" className="km-label">
              {t.seeds.stageLabel}
            </label>
            <select
              id="sf-stage"
              className="km-input"
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
            >
              {[
                'Pre-Sowing / Basal',
                'Early Vegetative',
                'Tillering / Knee-High',
                'Flowering / Panicle Initiation',
              ].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="km-btn-primary w-full">
            <Sprout className="h-5 w-5" />
            {loading ? t.seeds.loadingBtn : t.seeds.submitBtn}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {plan ? (
            <section className="km-card p-6 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase text-[#2E8B57]">
                  {plan.season} • {plan.farmSizeAcres} {t.status.acres} • {plan.soilType}
                </span>
                <h2 className="text-2xl font-extrabold text-[#123C2A] mt-0.5">
                  {plan.cropName} — {t.seeds.pageTitle}
                </h2>
              </div>

              {/* Estimated Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#EEF5F1] p-4">
                  <span className="text-xs font-semibold text-[#4A5550] block">
                    {t.seeds.estSeed}
                  </span>
                  <span className="text-base font-extrabold text-[#123C2A]">
                    {plan.estimatedInputs?.estimatedSeedKg}
                  </span>
                </div>
                <div className="rounded-xl bg-[#EEF5F1] p-4">
                  <span className="text-xs font-semibold text-[#4A5550] block">
                    {t.seeds.organicBase}
                  </span>
                  <span className="text-base font-extrabold text-[#123C2A]">
                    {plan.estimatedInputs?.organicManure}
                  </span>
                </div>
                <div className="rounded-xl bg-[#FEF9E7] p-4">
                  <span className="text-xs font-semibold text-[#4A5550] block">
                    {t.seeds.soilPriority}
                  </span>
                  <span className="text-sm font-bold text-[#123C2A]">
                    {plan.estimatedInputs?.soilTestPriority}
                  </span>
                </div>
              </div>

              {/* Seed Varieties */}
              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#2E8B57]" /> {t.seeds.varietiesTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(plan.recommendedVarieties || []).map((v) => (
                    <div
                      key={v.name}
                      className="rounded-xl border border-[#123C2A]/15 bg-[#F8F7F0] p-4 space-y-1"
                    >
                      <p className="font-extrabold text-[#123C2A]">{v.name}</p>
                      <p className="text-xs font-semibold text-[#2E8B57]">{v.durationDays}</p>
                      <p className="text-sm text-[#4A5550]">{v.traits}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nutrient Planning */}
              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                  <Layers className="h-5 w-5 text-[#2E8B57]" /> {t.seeds.nutrientTitle}
                </h3>
                <div className="space-y-2.5">
                  {(plan.nutrientGuidance || []).map((g, idx) => (
                    <div key={idx} className="rounded-xl bg-white border border-[#123C2A]/10 p-4">
                      <p className="text-sm font-extrabold text-[#123C2A]">{g.title}</p>
                      <p className="text-sm text-[#4A5550] mt-1">{g.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#FEF9E7] border border-[#F4C542] p-4 flex items-start gap-3 text-sm text-[#123C2A]">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-[#B8870F]" />
                <p>{plan.disclaimer}</p>
              </div>
            </section>
          ) : (
            <div className="km-card p-8 text-center space-y-2">
              <Sprout className="h-10 w-10 text-[#2E8B57] mx-auto" />
              <h2 className="text-lg font-extrabold text-[#123C2A]">
                {t.seeds.emptyTitle}
              </h2>
              <p className="text-sm text-[#4A5550] max-w-md mx-auto">
                {t.seeds.emptyDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </AdaptiveLayout>
  );
}
