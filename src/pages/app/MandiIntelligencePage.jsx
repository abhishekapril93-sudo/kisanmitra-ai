import React, { useEffect, useState } from 'react';
import { TrendingUp, MapPin, Award, BookmarkPlus } from 'lucide-react';
import { AdaptiveLayout } from '../../components/layout/AdaptiveLayout';
import { DemoBadge } from '../../components/layout/DemoBadge';
import { SeoHead } from '../../components/seo/SeoHead';
import { MandiTrendChart } from '../../components/charts/MandiTrendChart';
import { BiharMandiMap } from '../../components/maps/BiharMandiMap';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { offlineStore } from '../../utils/offlineStore';

const CROPS = ['All', 'Paddy', 'Wheat', 'Maize', 'Potato', 'Onion', 'Lentil (Masoor)', 'Mustard', 'Gram (Chana)', 'Makhana'];
const DISTRICTS = ['All', 'Nalanda', 'Patna', 'Muzaffarpur', 'Darbhanga', 'Gaya', 'Purnia', 'Bhagalpur', 'Samastipur'];

export default function MandiIntelligencePage() {
  const { farmer, isOnline, enqueueOfflineAction, showToast, t } = useApp();
  const [crop, setCrop] = useState('All');
  const [district, setDistrict] = useState('All');
  const [data, setData] = useState({ items: [], bestOpportunity: null, isDemo: true, sourceLabel: '' });
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      if (isOnline) {
        try {
          const res = await api.getMandiPrices({ crop, district });
          if (active) {
            setData(res);
            setSelectedItem(res.bestOpportunity || res.items[0] || null);
            await offlineStore.setMandiCache(res);
          }
        } catch {
          const cached = await offlineStore.getMandiCache();
          if (active && cached) {
            setData(cached);
            setSelectedItem(cached.bestOpportunity || cached.items?.[0] || null);
          }
        }
      } else {
        const cached = await offlineStore.getMandiCache();
        if (active && cached) {
          setData(cached);
          setSelectedItem(cached.bestOpportunity || cached.items?.[0] || null);
        }
      }
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [crop, district, isOnline]);

  const handleSaveWatch = async (item) => {
    if (!item) return;
    const payload = {
      farmerId: farmer?.id || 'frm_demo_nalanda',
      category: 'market',
      title: `${item.crop} Watch — ${item.mandi}`,
      summary: `Modal price ₹${item.modalPrice}/qtl (${data.isDemo ? 'Demo dataset' : 'Live feed'}).`,
      payload: item,
    };
    if (!isOnline) {
      await enqueueOfflineAction({
        type: 'recommendation',
        label: `Save ${item.crop} mandi alert`,
        payload,
      });
      return;
    }
    await api.saveRecommendation(payload);
    showToast(`Saved ${item.mandi} price watch to your History.`, 'success');
  };

  return (
    <AdaptiveLayout
      title={t.mandi.pageTitle}
      subtitle={t.mandi.pageSub}
    >
      <SeoHead
        title="Mandi Prices in Bihar Today & Crop Price Comparison | KisanMitra AI"
        description="Compare Bihar mandi prices across Patna, Nalanda, Muzaffarpur, Purnia, Darbhanga, Gaya, Bhagalpur, and Samastipur with trend charts and market maps."
        canonicalPath="/mandi-price-intelligence"
        keywords={[
          'mandi price today',
          'mandi prices in Bihar',
          'crop price comparison India',
          'Gulabbagh maize price',
        ]}
      />

      {!farmer && (
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-[#123C2A]">
            {t.mandi.publicHeading}
          </h1>
          <p className="text-base text-[#4A5550] mt-1">{t.mandi.publicSub}</p>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FEF9E7] border border-[#F4C542] p-4">
          <DemoBadge isDemo={data.isDemo} label={data.sourceLabel || t.status.demoCompact} />
          <p className="text-xs text-[#4A5550]">{t.mandi.disclaimer}</p>
        </div>

        {/* Filters */}
        <div className="km-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="m-crop" className="km-label">
              {t.mandi.filterCrop}
            </label>
            <select
              id="m-crop"
              className="km-input"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
            >
              {CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="m-dist" className="km-label">
              {t.mandi.filterDistrict}
            </label>
            <select
              id="m-dist"
              className="km-input"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Best Selling Opportunity */}
        {data.bestOpportunity && (
          <div className="rounded-2xl bg-[#123C2A] text-[#F8F7F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F4C542]">
                <Award className="h-4 w-4" />
                {data.isDemo ? t.mandi.highestModalDemo : t.mandi.highestModalLive}
              </span>
              <h2 className="text-xl font-extrabold text-white">
                {data.bestOpportunity.mandi} — {data.bestOpportunity.crop} (
                {data.bestOpportunity.variety})
              </h2>
              <p className="text-sm text-[#D4E6DC] flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#F4C542]" /> {data.bestOpportunity.district},
                Bihar • Min ₹{data.bestOpportunity.minPrice} / Max ₹{data.bestOpportunity.maxPrice}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-left sm:text-right">
                <span className="text-3xl font-extrabold text-[#F4C542]">
                  ₹{data.bestOpportunity.modalPrice}
                </span>
                <span className="block text-xs text-[#D4E6DC]">{t.mandi.perQuintal}</span>
              </div>
              <button
                type="button"
                onClick={() => handleSaveWatch(data.bestOpportunity)}
                className="km-btn-accent py-2.5 px-4 text-sm"
              >
                <BookmarkPlus className="h-4 w-4" /> {t.mandi.saveWatch}
              </button>
            </div>
          </div>
        )}

        {/* Chart + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="km-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#2E8B57]" />
                {selectedItem
                  ? `${t.mandi.trendTitle}: ${selectedItem.crop} (${selectedItem.mandi})`
                  : t.mandi.trendTitle}
              </h3>
            </div>
            <MandiTrendChart
              data={selectedItem?.history || []}
              cropName={selectedItem?.crop || 'Crop'}
            />
          </section>

          <section className="km-card p-5 space-y-3">
            <h3 className="text-base font-extrabold text-[#123C2A] flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#2E8B57]" /> {t.mandi.mapTitle}
            </h3>
            <BiharMandiMap
              items={data.items}
              onSelectMandi={(item) => setSelectedItem(item)}
            />
          </section>
        </div>

        {/* Comparison Table */}
        <section className="km-card overflow-hidden">
          <div className="p-5 border-b border-[#123C2A]/10">
            <h3 className="text-base font-extrabold text-[#123C2A]">
              {t.mandi.tableTitle} ({data.items.length} {t.mandi.listings})
            </h3>
          </div>
          {loading ? (
            <div className="p-6 text-sm text-[#4A5550]">Loading...</div>
          ) : data.items.length === 0 ? (
            <div className="p-6 text-sm text-[#4A5550]">
              No matching mandi entries for this crop & district combination. Try selecting "All".
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EEF5F1] text-xs uppercase text-[#123C2A]">
                  <tr>
                    <th className="px-4 py-3">{t.mandi.colCrop}</th>
                    <th className="px-4 py-3">{t.mandi.colMandi}</th>
                    <th className="px-4 py-3">{t.mandi.colMin}</th>
                    <th className="px-4 py-3">{t.mandi.colModal}</th>
                    <th className="px-4 py-3">{t.mandi.colMax}</th>
                    <th className="px-4 py-3">{t.mandi.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#123C2A]/10">
                  {data.items.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`cursor-pointer transition hover:bg-[#F8F7F0] ${
                        selectedItem?.id === item.id ? 'bg-[#FEF9E7]/60' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#123C2A]">{item.crop}</p>
                        <p className="text-xs text-[#4A5550]">{item.variety}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#1E2421]">{item.mandi}</p>
                        <p className="text-xs text-[#4A5550]">{item.district}</p>
                      </td>
                      <td className="px-4 py-3.5">₹{item.minPrice}</td>
                      <td className="px-4 py-3.5 font-extrabold text-[#2E8B57]">
                        ₹{item.modalPrice}
                      </td>
                      <td className="px-4 py-3.5">₹{item.maxPrice}</td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item);
                          }}
                          className="rounded-lg border border-[#123C2A]/20 px-2.5 py-1 text-xs font-bold text-[#123C2A] hover:bg-[#EEF5F1]"
                        >
                          View Trend
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdaptiveLayout>
  );
}
