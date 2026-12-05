import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudSun,
  Droplets,
  Stethoscope,
  TrendingUp,
  Sprout,
  MessageSquare,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  BookmarkCheck,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { DemoBadge } from '../../components/layout/DemoBadge';
import { SeoHead } from '../../components/seo/SeoHead';
import { MandiTrendChart } from '../../components/charts/MandiTrendChart';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { offlineStore } from '../../utils/offlineStore';

export default function DashboardPage() {
  const { farmer, loginDemo, isOnline, t } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      let currentFarmer = farmer;
      if (!currentFarmer) {
        currentFarmer = await loginDemo();
      }
      if (!currentFarmer) {
        if (active) setLoading(false);
        return;
      }

      if (isOnline) {
        try {
          const res = await api.getDashboard(currentFarmer.id);
          if (active) {
            setData(res);
            await offlineStore.setDashboard(res);
          }
        } catch (err) {
          const cached = await offlineStore.getDashboard();
          if (active) {
            if (cached) setData(cached);
            else setError(err.message || 'Unable to load dashboard.');
          }
        }
      } else {
        const cached = await offlineStore.getDashboard();
        if (active) {
          if (cached) setData(cached);
          else setError('Offline: Connect once to cache your farm dashboard.');
        }
      }
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [farmer, isOnline, loginDemo]);

  const activeFarmer = data?.farmer || farmer;
  const weather = data?.weather;
  const mandi = data?.mandiHighlight;
  const recentReports = data?.recentReports || [];
  const recentIrrigation = data?.recentIrrigation || [];
  const savedRecs = data?.savedRecommendations || [];

  return (
    <AppShell
      title={activeFarmer ? `${t.greeting}, ${activeFarmer.name}` : t.nav.dashboard}
      subtitle={
        activeFarmer
          ? `${activeFarmer.village ? `${activeFarmer.village}, ` : ''}${activeFarmer.district}, Bihar • ${
              activeFarmer.farmSizeAcres
            } acres (${activeFarmer.soilType})`
          : 'Personalized Bihar Farm Overview'
      }
    >
      <SeoHead
        title="Farmer Dashboard — KisanMitra AI"
        description="Your personalized Bihar farming overview: crop health, irrigation reminders, weather, and mandi trends."
        canonicalPath="/dashboard"
        noindex
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white/80 border border-[#123C2A]/10" />
          ))}
        </div>
      ) : error && !data ? (
        <div className="km-card p-6 text-center space-y-3">
          <p className="text-red-700 font-semibold">{error}</p>
          <button type="button" onClick={loginDemo} className="km-btn-primary">
            <Sparkles className="h-4 w-4" /> Load Demo Farmer
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quick Action Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                to: '/ai-crop-doctor',
                label: t.dashboard.scanLeaf,
                icon: Stethoscope,
                tone: 'bg-[#123C2A] text-[#F8F7F0]',
              },
              {
                to: '/smart-irrigation',
                label: t.dashboard.checkWater,
                icon: Droplets,
                tone: 'bg-[#2E8B57] text-white',
              },
              {
                to: '/mandi-price-intelligence',
                label: t.dashboard.compareMandi,
                icon: TrendingUp,
                tone: 'bg-[#F4C542] text-[#123C2A]',
              },
              {
                to: '/assistant',
                label: t.dashboard.askAssistant,
                icon: MessageSquare,
                tone: 'bg-white text-[#123C2A] border border-[#123C2A]/20',
              },
            ].map(({ to, label, icon: Icon, tone }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-2xl p-4 font-bold text-sm shadow-card transition hover:-translate-y-0.5 ${tone}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{label}</span>
              </Link>
            ))}
          </section>

          {/* Farm Overview + Weather + Crop Health */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Farm Overview */}
            <section className="km-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                  <Sprout className="h-5 w-5 text-[#2E8B57]" /> {t.dashboard.farmOverview}
                </h2>
                {activeFarmer?.isDemo && <DemoBadge isDemo compact />}
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-[#F8F7F0] p-3">
                  <span className="text-xs text-[#4A5550] block">{t.dashboard.district}</span>
                  <span className="font-bold text-[#123C2A]">{activeFarmer?.district}</span>
                </div>
                <div className="rounded-xl bg-[#F8F7F0] p-3">
                  <span className="text-xs text-[#4A5550] block">{t.dashboard.farmSize}</span>
                  <span className="font-bold text-[#123C2A]">
                    {activeFarmer?.farmSizeAcres} Acres
                  </span>
                </div>
                <div className="rounded-xl bg-[#F8F7F0] p-3 col-span-2">
                  <span className="text-xs text-[#4A5550] block">{t.dashboard.soilIrrigation}</span>
                  <span className="font-bold text-[#123C2A]">
                    {activeFarmer?.soilType} • {activeFarmer?.irrigationMethod}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-xs font-semibold text-[#4A5550] block mb-1.5">
                  {t.dashboard.currentCrops}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(activeFarmer?.mainCrops || []).map((crop) => (
                    <span
                      key={crop}
                      className="rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-forest-800"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Weather Card */}
            <section className="km-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                  <CloudSun className="h-5 w-5 text-[#E0AA1B]" /> {weather?.district || activeFarmer?.district} {t.dashboard.weatherSuffix}
                </h2>
                <DemoBadge isDemo={weather?.isDemo !== false} compact />
              </div>

              {weather ? (
                <>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-3xl font-extrabold text-[#123C2A]">
                        {weather.tempC}°C
                      </span>
                      <p className="text-xs text-[#4A5550] mt-0.5">{weather.condition}</p>
                    </div>
                    <div className="text-right text-xs text-[#4A5550] space-y-1">
                      <p>{t.dashboard.humidity}: {weather.humidityPct}%</p>
                      <p>{t.dashboard.rain3d}: {weather.rainNext3DaysMm} mm</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {(weather.forecast || []).map((day) => (
                      <div key={day.day} className="rounded-xl bg-[#F8F7F0] p-2.5 text-center text-xs">
                        <p className="font-bold text-[#123C2A]">{day.day}</p>
                        <p className="text-[#2E8B57] font-semibold mt-0.5">
                          {day.maxC}° / {day.minC}°
                        </p>
                        <p className="text-[#4A5550]">{day.rainMm} mm</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#4A5550]">{weather.sourceLabel}</p>
                </>
              ) : (
                <p className="text-sm text-[#4A5550]">{t.dashboard.weatherOffline}</p>
              )}
            </section>

            {/* Irrigation Reminder & Crop Health Status */}
            <section className="km-card p-5 space-y-4">
              <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                <Droplets className="h-5 w-5 text-[#2E8B57]" /> {t.dashboard.irrigationHealth}
              </h2>
              {recentIrrigation[0] ? (
                <div className="rounded-xl bg-[#EEF5F1] border border-[#2E8B57]/20 p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-[#2E8B57]">
                    <span>{recentIrrigation[0].cropName}</span>
                    <span>{recentIrrigation[0].growthStage}</span>
                  </div>
                  <p className="text-sm font-bold text-[#123C2A]">
                    {recentIrrigation[0].timingRecommendation}
                  </p>
                  <Link
                    to="/smart-irrigation"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#123C2A] underline pt-1"
                  >
                    {t.dashboard.updateIrrigation} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-[#4A5550]">{t.dashboard.noIrrigation}</p>
              )}

              {recentReports[0] ? (
                <div className="rounded-xl bg-[#FEF9E7] border border-[#F4C542] p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#123C2A]">
                    {recentReports[0].isUncertain ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-[#B8870F]" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B57]" />
                    )}
                    <span>{t.dashboard.latestScan}: {recentReports[0].cropName}</span>
                  </div>
                  <p className="text-sm font-bold text-[#123C2A]">
                    {recentReports[0].diseaseName}
                  </p>
                  <p className="text-xs text-[#4A5550]">
                    {t.dashboard.confidence}: {Math.round(recentReports[0].confidence * 100)}% ({recentReports[0].mode})
                  </p>
                </div>
              ) : null}
            </section>
          </div>

          {/* Mandi Trend Chart + Recent Reports & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <section className="km-card p-5 lg:col-span-3 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-[#123C2A]">
                    {mandi?.crop || 'Paddy'} {t.dashboard.marketTrend} — {mandi?.bestOpportunity?.mandi || 'Bihar'}
                  </h2>
                  <p className="text-xs text-[#4A5550]">{mandi?.sourceLabel}</p>
                </div>
                <DemoBadge isDemo={mandi?.isDemo !== false} compact />
              </div>

              {mandi?.bestOpportunity && (
                <div className="rounded-xl bg-[#123C2A] text-[#F8F7F0] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-[#F4C542] font-bold uppercase">
                      {mandi.isDemo ? t.dashboard.bestOpportunityDemo : t.dashboard.bestOpportunityLive}
                    </span>
                    <p className="text-base font-bold">
                      {mandi.bestOpportunity.mandi} ({mandi.bestOpportunity.district})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-[#F4C542]">
                      ₹{mandi.bestOpportunity.modalPrice}
                    </span>
                    <span className="text-xs block text-[#D4E6DC]">{t.dashboard.perQuintalModal}</span>
                  </div>
                </div>
              )}

              <MandiTrendChart
                data={mandi?.bestOpportunity?.history || []}
                cropName={mandi?.crop}
              />

              <div className="flex justify-end">
                <Link
                  to="/mandi-price-intelligence"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#123C2A] hover:underline"
                >
                  {t.dashboard.openMandiLink} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            <section className="km-card p-5 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                  <BookmarkCheck className="h-5 w-5 text-[#2E8B57]" /> {t.dashboard.savedAdvice}
                </h2>
                <Link to="/history" className="text-xs font-bold text-[#2E8B57] hover:underline">
                  {t.dashboard.viewAll}
                </Link>
              </div>

              <div className="space-y-3">
                {recentReports.map((rep) => (
                  <div key={rep.id} className="rounded-xl border border-[#123C2A]/10 bg-[#F8F7F0] p-3">
                    <div className="flex items-center justify-between text-xs text-[#4A5550]">
                      <span className="font-bold text-[#123C2A]">{rep.cropName} {t.dashboard.cropReportSuffix}</span>
                      <span>{new Date(rep.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#1E2421] mt-1">{rep.diseaseName}</p>
                  </div>
                ))}

                {savedRecs.map((rec) => (
                  <div key={rec.id} className="rounded-xl border border-[#123C2A]/10 bg-white p-3">
                    <span className="text-[11px] font-bold uppercase text-[#2E8B57]">
                      {rec.category}
                    </span>
                    <p className="text-sm font-bold text-[#123C2A] mt-0.5">{rec.title}</p>
                    <p className="text-xs text-[#4A5550] mt-1">{rec.summary}</p>
                  </div>
                ))}

                {recentReports.length === 0 && savedRecs.length === 0 && (
                  <p className="text-sm text-[#4A5550]">{t.dashboard.emptySaved}</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
