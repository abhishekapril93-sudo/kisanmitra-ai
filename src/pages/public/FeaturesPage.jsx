import React from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Droplets,
  TrendingUp,
  Sprout,
  MessageSquare,
  WifiOff,
  CalendarDays,
  ArrowRight,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';

export default function FeaturesPage() {
  const { t, language } = useApp();
  const isHi = language === 'hi';
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
      { '@type': 'ListItem', position: 2, name: 'Features', item: '/features' },
    ],
  };

  const modules = [
    { icon: Stethoscope, title: t.landing.f1Title, to: '/ai-crop-doctor', summary: t.landing.f1Desc },
    { icon: Droplets, title: t.landing.f2Title, to: '/smart-irrigation', summary: t.landing.f2Desc },
    { icon: TrendingUp, title: t.landing.f3Title, to: '/mandi-price-intelligence', summary: t.landing.f3Desc },
    { icon: Sprout, title: t.landing.f4Title, to: '/seed-fertilizer-advisor', summary: t.landing.f4Desc },
    { icon: MessageSquare, title: t.landing.f5Title, to: '/assistant', summary: t.landing.f5Desc },
    { icon: WifiOff, title: t.landing.f6Title, to: '/history', summary: t.landing.f6Desc },
    {
      icon: CalendarDays,
      title: t.nav.calendar,
      to: '/calendar',
      summary: t.calendar.pageSub,
    },
  ];

  return (
    <PublicLayout>
      <SeoHead
        title="Smart Farming Features for Bihar Farmers | KisanMitra AI"
        description="Explore all KisanMitra AI modules: AI Crop Doctor, Smart Irrigation, Mandi Price Intelligence, Seed & Fertilizer Advisor, and offline PWA capabilities."
        canonicalPath="/features"
        keywords={['smart farming solutions', 'agriculture technology Bihar', 'farmer assistance platform']}
        jsonLd={[breadcrumbSchema]}
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2E8B57]">
            {t.landing.coreBadge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123C2A] mt-2">
            {t.publicPages.featuresTitle}
          </h1>
          <p className="text-base text-[#4A5550] mt-3 leading-relaxed">
            {isHi
              ? 'किसानमित्र AI व्यावहारिक कृषि नियमों, वैकल्पिक Google Gemini AI, पारदर्शी मंडी चार्ट और ऑफ़लाइन-प्रथम स्टोरेज को सामान्य Android फोन के लिए जोड़ता है।'
              : 'KisanMitra AI combines practical agronomy rules, optional Google Gemini AI, transparent market visualizations, and offline-first storage designed for basic Android smartphones.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map(({ icon: Icon, title, to, summary }) => (
            <div key={title} className="km-card p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#123C2A] text-[#F4C542] mb-4">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-extrabold text-[#123C2A]">{title}</h2>
                <p className="text-sm text-[#4A5550] mt-2 leading-relaxed">{summary}</p>
              </div>
              <Link
                to={to}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E8B57] hover:text-[#123C2A]"
              >
                {isHi ? `${title} खोलें` : `Open ${title}`} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
