import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Sprout, Store, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { BiharMandiMap } from '../../components/maps/BiharMandiMap';
import { BIHAR_DISTRICT_GUIDES, getDistrictGuideBySlug } from '../../data/biharDistricts';
import { useApp } from '../../context/AppContext';
import NotFoundPage from './NotFoundPage';

export default function DistrictGuidePage() {
  const { district } = useParams();
  const { language } = useApp();
  const isHi = language === 'hi';
  const guide = getDistrictGuideBySlug(district);

  if (!guide) return <NotFoundPage />;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
      { '@type': 'ListItem', position: 2, name: `${guide.name} Farming Guide`, item: `/bihar/${guide.slug}` },
    ],
  };

  const mapMarkers = [
    {
      id: guide.slug,
      mandi: guide.mandis[0],
      district: guide.name,
      lat: guide.lat,
      lon: guide.lon,
    },
  ];

  return (
    <PublicLayout>
      <SeoHead
        title={`Smart Farming & Mandi Guide for ${guide.name}, Bihar | KisanMitra AI`}
        description={guide.metaDescription}
        canonicalPath={`/bihar/${guide.slug}`}
        keywords={[
          `agriculture in ${guide.name}`,
          `${guide.name} farmers`,
          `${guide.name} mandi prices`,
          'Bihar agriculture technology',
        ]}
        jsonLd={[breadcrumbSchema]}
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-forest-800">
            <MapPin className="h-3.5 w-3.5" /> {guide.zone}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123C2A]">
            {isHi
              ? `${guide.name}, बिहार के लिए कृषि और स्मार्ट खेती गाइड`
              : `Agriculture & Smart Farming Guide for ${guide.name}, Bihar`}
          </h1>
          <p className="text-base text-[#4A5550] max-w-3xl leading-relaxed">
            {guide.localInsight}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="km-card p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#123C2A] flex items-center gap-2">
                <Sprout className="h-5 w-5 text-[#2E8B57]" />{' '}
                {isHi ? `${guide.name} की मिट्टी और प्रमुख फसलें` : `Soils & Major Crops in ${guide.name}`}
              </h2>
              <div>
                <p className="text-xs font-bold uppercase text-[#4A5550] mb-1.5">
                  {isHi ? 'प्रमुख मिट्टी' : 'Common Soils'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {guide.soils.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-[#F8F7F0] border border-[#123C2A]/15 px-3 py-1 text-xs font-semibold text-[#123C2A]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-[#4A5550] mb-1.5">
                  {isHi ? 'प्रमुख फसलें' : 'Key Crops'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {guide.majorCrops.map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-forest-800"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="km-card p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-[#123C2A] flex items-center gap-2">
                <Store className="h-5 w-5 text-[#2E8B57]" />{' '}
                {isHi ? 'स्थानीय मंडियाँ व KVK सहायता' : 'Local Mandis & KVK Support'}
              </h2>
              <ul className="space-y-2 text-sm text-[#1E2421]">
                {guide.mandis.map((m) => (
                  <li key={m} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#2E8B57]" /> {m}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-[#4A5550] pt-2 border-t border-[#123C2A]/10">
                <strong className="text-[#123C2A]">KVK Reference:</strong> {guide.kvkNote}
              </p>
            </div>

            <div className="rounded-2xl bg-[#123C2A] text-[#F8F7F0] p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-[#F4C542]">
                {isHi ? `${guide.name} के किसानों के लिए मौसमी सलाह` : `Seasonal Tip for ${guide.name} Farmers`}
              </h2>
              <p className="text-sm text-[#D4E6DC] leading-relaxed">{guide.seasonalTip}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/register" className="km-btn-accent text-sm py-2.5 px-4">
                  {isHi ? `${guide.name} खेत प्रोफ़ाइल बनाएं` : `Create ${guide.name} Farm Profile`} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/mandi-price-intelligence"
                  className="rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  {isHi ? 'मंडी भाव तुलना देखें' : 'Check Mandi Comparison'}
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="km-card p-5 space-y-3">
              <h2 className="text-base font-extrabold text-[#123C2A]">
                {isHi ? `${guide.name} मानचित्र` : `${guide.name} Location Map`}
              </h2>
              <BiharMandiMap items={mapMarkers} center={[guide.lat, guide.lon]} zoom={9} />
            </div>

            <div className="km-card p-5 space-y-3">
              <h2 className="text-base font-extrabold text-[#123C2A]">
                {isHi ? 'अन्य बिहार ज़िला गाइड' : 'Other Bihar District Guides'}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {BIHAR_DISTRICT_GUIDES.filter((d) => d.slug !== guide.slug).map((d) => (
                  <Link
                    key={d.slug}
                    to={`/bihar/${d.slug}`}
                    className="rounded-xl bg-[#F8F7F0] px-3 py-2 text-xs font-bold text-[#123C2A] hover:bg-[#EEF5F1]"
                  >
                    {d.name} →
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
