import React, { useState } from 'react';
import { Droplets, CloudRain, Clock, CheckCircle2 } from 'lucide-react';
import { AdaptiveLayout } from '../../components/layout/AdaptiveLayout';
import { DemoBadge } from '../../components/layout/DemoBadge';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { trackEvent } from '../../utils/analytics';

const STAGES_BY_CROP = {
  Wheat: [
    'Crown Root Initiation (CRI — 21 DAS)',
    'Tillering / Jointing (40–45 DAS)',
    'Flowering / Booting (65–70 DAS)',
    'Milking / Dough Stage (85–100 DAS)',
  ],
  Paddy: [
    'Transplanting / Establishment',
    'Active Tillering',
    'Panicle Initiation / Flowering',
    'Grain Filling / Maturity',
  ],
  Maize: ['Knee-High Vegetative', 'Tasseling & Silking', 'Grain Filling'],
  Potato: ['Stolon Formation (25–30 DAS)', 'Tuber Bulking (45–65 DAS)', 'Maturation'],
};

export default function IrrigationAdvisorPage() {
  const { farmer, isOnline, enqueueOfflineAction, t } = useApp();
  const [cropName, setCropName] = useState(farmer?.mainCrops?.[0] || 'Wheat');
  const [growthStage, setGrowthStage] = useState(STAGES_BY_CROP.Wheat[0]);
  const [soilType, setSoilType] = useState(farmer?.soilType || 'Clay Loam (Kewal)');
  const [district, setDistrict] = useState(farmer?.district || 'Nalanda');
  const [lastIrrigationDate, setLastIrrigationDate] = useState(
    new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10)
  );
  const [observedRainfallMm, setObservedRainfallMm] = useState('0');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState(null);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState('');

  const handleCropChange = (newCrop) => {
    setCropName(newCrop);
    const stages = STAGES_BY_CROP[newCrop] || ['Vegetative Growth', 'Flowering', 'Maturity'];
    setGrowthStage(stages[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!isOnline) {
        await enqueueOfflineAction({
          type: 'activity',
          label: `Irrigation check logged (${cropName})`,
          payload: {
            farmerId: farmer?.id || 'frm_demo_nalanda',
            activityType: 'irrigation',
            title: `Offline Irrigation Check: ${cropName}`,
            cropName,
            notes: `Stage: ${growthStage}, Last watered: ${lastIrrigationDate}`,
          },
        });
        setAdvice({
          cropName,
          growthStage,
          soilType,
          timingRecommendation:
            'Offline Guidance: Check soil moisture 5 cm deep. If crumbly & dry at critical stage, schedule morning irrigation.',
          wateringAdvice: `Apply light 4–5 cm irrigation suited for ${soilType}.`,
          rainfallNote: `User-reported rainfall: ${observedRainfallMm || 0} mm.`,
          explanation:
            'Weather API is unavailable offline. Guidance uses your entered soil, stage, and rainfall.',
          weatherIsDemo: true,
          weatherSourceLabel: 'Offline User-Provided Information',
        });
        return;
      }

      const res = await api.adviseIrrigation({
        farmerId: farmer?.id,
        district,
        cropName,
        growthStage,
        soilType,
        lastIrrigationDate,
        observedRainfallMm: Number(observedRainfallMm) || 0,
        saveLog: Boolean(farmer?.id),
      });
      setAdvice(res.advice);
      setWeather(res.weather);
      trackEvent('irrigation_advisory', { crop: cropName, district });
    } catch (err) {
      setError(err.message || 'Could not compute irrigation recommendation.');
    } finally {
      setLoading(false);
    }
  };

  const stageOptions = STAGES_BY_CROP[cropName] || ['Vegetative Growth', 'Flowering', 'Maturity'];

  return (
    <AdaptiveLayout
      title={t.irrigation.pageTitle}
      subtitle={t.irrigation.pageSub}
    >
      <SeoHead
        title="Smart Irrigation System for Bihar Farmers | KisanMitra AI"
        description="Get practical irrigation timing, water depth guidance, and rainfall adjustments for paddy, wheat, maize, and potato across Bihar districts."
        canonicalPath="/smart-irrigation"
        keywords={[
          'smart irrigation system for farmers',
          'Bihar wheat irrigation CRI stage',
          'paddy AWD irrigation',
        ]}
      />

      {!farmer && (
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-[#123C2A]">
            {t.irrigation.publicHeading}
          </h1>
          <p className="text-base text-[#4A5550] mt-1">{t.irrigation.publicSub}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="km-card p-5 sm:p-6 lg:col-span-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div>
              <label htmlFor="irr-district" className="km-label">
                {t.irrigation.districtLabel}
              </label>
              <select
                id="irr-district"
                className="km-input"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                {['Patna', 'Nalanda', 'Muzaffarpur', 'Darbhanga', 'Gaya', 'Purnia', 'Bhagalpur', 'Samastipur'].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label htmlFor="irr-crop" className="km-label">
                {t.irrigation.cropLabel}
              </label>
              <select
                id="irr-crop"
                className="km-input"
                value={cropName}
                onChange={(e) => handleCropChange(e.target.value)}
              >
                {['Wheat', 'Paddy', 'Maize', 'Potato', 'Mustard', 'Lentil (Masoor)'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="irr-stage" className="km-label">
                {t.irrigation.stageLabel}
              </label>
              <select
                id="irr-stage"
                className="km-input"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
              >
                {stageOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="irr-soil" className="km-label">
                {t.irrigation.soilLabel}
              </label>
              <select
                id="irr-soil"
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
              <label htmlFor="irr-date" className="km-label">
                {t.irrigation.dateLabel}
              </label>
              <input
                id="irr-date"
                type="date"
                className="km-input"
                value={lastIrrigationDate}
                onChange={(e) => setLastIrrigationDate(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="irr-rain" className="km-label">
                {t.irrigation.rainLabel}
              </label>
              <input
                id="irr-rain"
                type="number"
                min="0"
                max="300"
                className="km-input"
                value={observedRainfallMm}
                onChange={(e) => setObservedRainfallMm(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="km-btn-primary w-full">
            <Droplets className="h-5 w-5" />
            {loading ? t.irrigation.loadingBtn : t.irrigation.submitBtn}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {advice ? (
            <section className="km-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2E8B57]">
                  {advice.cropName} • {advice.growthStage}
                </span>
                <DemoBadge isDemo={advice.weatherIsDemo} label={advice.weatherSourceLabel} />
              </div>

              <div className="rounded-2xl bg-[#123C2A] text-[#F8F7F0] p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-[#F4C542] text-xs font-bold uppercase">
                  <Clock className="h-4 w-4" /> {t.irrigation.timingHeading}
                </div>
                <p className="text-xl font-extrabold">{advice.timingRecommendation}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#EEF5F1] p-4 space-y-1.5">
                  <h3 className="text-sm font-extrabold text-[#123C2A] flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#2E8B57]" /> {t.irrigation.wateringHeading}
                  </h3>
                  <p className="text-sm text-[#1E2421] leading-relaxed">{advice.wateringAdvice}</p>
                </div>

                <div className="rounded-xl bg-[#FEF9E7] p-4 space-y-1.5">
                  <h3 className="text-sm font-extrabold text-[#123C2A] flex items-center gap-1.5">
                    <CloudRain className="h-4 w-4 text-[#B8870F]" /> {t.irrigation.rainHeading}
                  </h3>
                  <p className="text-sm text-[#1E2421] leading-relaxed">{advice.rainfallNote}</p>
                </div>
              </div>

              <div className="rounded-xl border border-[#123C2A]/10 bg-[#F8F7F0] p-4">
                <h3 className="text-sm font-extrabold text-[#123C2A] mb-1">
                  {t.irrigation.whyHeading}
                </h3>
                <p className="text-sm text-[#4A5550] leading-relaxed">{advice.explanation}</p>
              </div>

              {weather && (
                <div className="pt-2 border-t border-[#123C2A]/10">
                  <p className="text-xs font-bold text-[#4A5550] mb-2">
                    3-Day {weather.district} ({weather.tempC}°C, {weather.humidityPct}%)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(weather.forecast || []).map((f) => (
                      <div key={f.day} className="rounded-xl bg-[#F8F7F0] p-2.5 text-center text-xs">
                        <p className="font-bold text-[#123C2A]">{f.day}</p>
                        <p className="text-[#2E8B57] font-semibold">
                          {f.maxC}° / {f.minC}°C
                        </p>
                        <p className="text-[#4A5550]">{f.rainMm} mm</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : (
            <div className="km-card p-8 text-center space-y-2">
              <Droplets className="h-10 w-10 text-[#2E8B57] mx-auto" />
              <h2 className="text-lg font-extrabold text-[#123C2A]">
                {t.irrigation.emptyTitle}
              </h2>
              <p className="text-sm text-[#4A5550] max-w-md mx-auto">
                {t.irrigation.emptyDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </AdaptiveLayout>
  );
}
