import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Stethoscope,
  Droplets,
  TrendingUp,
  Sprout,
  MessageSquare,
  WifiOff,
  CheckCircle2,
  MapPin,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { KNOWLEDGE_ARTICLES } from '../../data/knowledgeArticles';
import { BIHAR_DISTRICT_GUIDES } from '../../data/biharDistricts';

export default function LandingPage() {
  const { loginDemo, t } = useApp();
  const navigate = useNavigate();

  const handleLaunchDemo = async () => {
    await loginDemo();
    navigate('/dashboard');
  };

  const siteUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:5000';

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'KisanMitra AI',
      url: siteUrl,
      logo: `${siteUrl}/icons/icon-512.svg`,
      description:
        'AI-powered, offline-first agriculture technology platform built for small and marginal farmers in Bihar, India.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'KisanMitra AI',
      url: siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/mandi-price-intelligence?crop={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'KisanMitra AI',
      applicationCategory: 'AgricultureApplication',
      operatingSystem: 'Android, Web, PWA',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How does KisanMitra AI work when rural internet drops?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'KisanMitra AI installs as a lightweight Progressive Web App (PWA) and caches your farm profile, crop calendar, saved crop health reports, and farming guides offline. New logs queue automatically and sync when connectivity returns.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I test KisanMitra AI without external API keys?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. KisanMitra AI provides a clearly labeled Demo Mode with a sample Nalanda farmer profile, simulated leaf diagnosis, Bihar mandi price trends, and irrigation advisories.',
          },
        },
      ],
    },
  ];

  return (
    <PublicLayout>
      <SeoHead
        title="KisanMitra AI — AI Farming Assistant & Smart Agriculture for Bihar"
        description="Smarter Farming. Better Harvests. Stronger Bihar. AI crop disease detection, smart irrigation advisor, Bihar mandi price intelligence, seed & fertilizer guidance, and offline PWA support."
        canonicalPath="/"
        keywords={[
          'AI farming assistant India',
          'agriculture technology Bihar',
          'crop disease detection AI',
          'mandi prices in Bihar',
          'smart irrigation system for farmers',
        ]}
        jsonLd={schemas}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#123C2A] text-[#F8F7F0]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#F4C542]/40 px-4 py-1.5 text-xs sm:text-sm font-bold text-[#F4C542]">
              {t.heroBadge}
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F8F7F0] leading-[1.12]">
              {t.heroTitle1}{' '}
              <span className="text-[#F4C542]">{t.heroTitleAccent}</span>
            </h1>

            <p className="text-lg sm:text-xl text-[#D4E6DC] max-w-2xl leading-relaxed">
              {t.tagline}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/register" className="km-btn-accent text-base px-6 py-3.5">
                {t.ctaGetStarted} <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 bg-white/10 px-6 py-3.5 text-base font-semibold text-white hover:bg-white/20 transition"
              >
                {t.ctaExplore}
              </Link>
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E8B57] px-5 py-3.5 text-base font-bold text-white hover:bg-[#247045] transition"
              >
                <Sparkles className="h-4 w-4 text-[#F4C542]" /> {t.ctaDemo}
              </button>
            </div>

            <div className="flex flex-wrap gap-5 pt-2 text-xs sm:text-sm text-[#A9CDBA]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F4C542]" /> {t.landing.pill1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F4C542]" /> {t.landing.pill2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F4C542]" /> {t.landing.pill3}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src="/images/hero-bihar-farm.svg"
              alt="KisanMitra AI smartphone farming assistant showing Bihar crop check and mandi price"
              width="720"
              height="520"
              className="w-full h-auto rounded-3xl shadow-soft border border-white/15"
            />
          </div>
        </div>
      </section>

      {/* 3-Stage Crop Cycle */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2E8B57]">
            {t.landing.lifecycleBadge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123C2A] mt-1">
            {t.landing.lifecycleHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: t.landing.sourcingTitle,
              desc: t.landing.sourcingDesc,
              link: '/seed-fertilizer-advisor',
              cta: t.landing.sourcingCta,
            },
            {
              step: '02',
              title: t.landing.growingTitle,
              desc: t.landing.growingDesc,
              link: '/ai-crop-doctor',
              cta: t.landing.growingCta,
            },
            {
              step: '03',
              title: t.landing.sellingTitle,
              desc: t.landing.sellingDesc,
              link: '/mandi-price-intelligence',
              cta: t.landing.sellingCta,
            },
          ].map((stage) => (
            <div key={stage.step} className="km-card p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-block text-2xl font-extrabold text-[#E0AA1B]">
                  {stage.step}
                </span>
                <h3 className="text-xl font-extrabold text-[#123C2A] mt-2">{stage.title}</h3>
                <p className="text-sm text-[#4A5550] mt-2 leading-relaxed">{stage.desc}</p>
              </div>
              <Link
                to={stage.link}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E8B57] hover:text-[#123C2A]"
              >
                {stage.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Showcase */}
      <section id="features" className="bg-white border-y border-[#123C2A]/10 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#2E8B57]">
                {t.landing.coreBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123C2A] mt-1">
                {t.landing.coreHeading}
              </h2>
            </div>
            <Link to="/features" className="text-sm font-bold text-[#123C2A] hover:underline">
              {t.landing.seeAllFeatures}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Stethoscope, title: t.landing.f1Title, desc: t.landing.f1Desc, to: '/ai-crop-doctor' },
              { icon: Droplets, title: t.landing.f2Title, desc: t.landing.f2Desc, to: '/smart-irrigation' },
              { icon: TrendingUp, title: t.landing.f3Title, desc: t.landing.f3Desc, to: '/mandi-price-intelligence' },
              { icon: Sprout, title: t.landing.f4Title, desc: t.landing.f4Desc, to: '/seed-fertilizer-advisor' },
              { icon: MessageSquare, title: t.landing.f5Title, desc: t.landing.f5Desc, to: '/assistant' },
              { icon: WifiOff, title: t.landing.f6Title, desc: t.landing.f6Desc, to: '/history' },
            ].map(({ icon: Icon, title, desc, to }) => (
              <Link
                key={to}
                to={to}
                className="rounded-2xl border border-[#123C2A]/10 bg-[#F8F7F0] p-6 transition hover:border-[#2E8B57] hover:shadow-card group"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#123C2A] text-[#F4C542] mb-4">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-extrabold text-[#123C2A] group-hover:text-[#2E8B57]">
                  {title}
                </h3>
                <p className="text-sm text-[#4A5550] mt-2 leading-relaxed">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works & Agricultural Impact */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2E8B57]">
            {t.landing.howBadge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123C2A]">
            {t.landing.howHeading}
          </h2>
          <ol className="space-y-4">
            {[
              { t: t.landing.step1Title, d: t.landing.step1Desc },
              { t: t.landing.step2Title, d: t.landing.step2Desc },
              { t: t.landing.step3Title, d: t.landing.step3Desc },
            ].map((item) => (
              <li key={item.t} className="km-card p-4">
                <p className="font-extrabold text-[#123C2A]">{item.t}</p>
                <p className="text-sm text-[#4A5550] mt-1">{item.d}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl bg-[#123C2A] text-[#F8F7F0] p-7 sm:p-9 space-y-5 shadow-soft">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F4C542]">
            {t.landing.impactBadge}
          </span>
          <h3 className="text-2xl font-extrabold text-white">{t.landing.impactHeading}</h3>
          <p className="text-sm text-[#D4E6DC] leading-relaxed">{t.landing.impactDesc}</p>
          <ul className="space-y-3 text-sm text-[#F8F7F0]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#F4C542] shrink-0" />
              <span>{t.landing.impactB1}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#F4C542] shrink-0" />
              <span>{t.landing.impactB2}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#F4C542] shrink-0" />
              <span>{t.landing.impactB3}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Bihar Districts Local Guides */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-[#123C2A] flex items-center gap-2">
            <MapPin className="h-6 w-6 text-[#2E8B57]" /> {t.landing.districtsHeading}
          </h2>
          <p className="text-sm text-[#4A5550] mt-1">{t.landing.districtsSub}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BIHAR_DISTRICT_GUIDES.map((d) => (
            <Link
              key={d.slug}
              to={`/bihar/${d.slug}`}
              className="km-card p-4 hover:border-[#2E8B57] transition"
            >
              <p className="font-extrabold text-[#123C2A]">{d.name}</p>
              <p className="text-xs text-[#4A5550] mt-1 line-clamp-2">
                {d.majorCrops.slice(0, 3).join(' • ')}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Knowledge Hub Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-[#123C2A] flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-[#2E8B57]" /> {t.landing.knowledgeHeading}
          </h2>
          <Link to="/agriculture-knowledge" className="text-sm font-bold text-[#2E8B57] hover:underline">
            {t.landing.allGuides}
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {KNOWLEDGE_ARTICLES.slice(0, 3).map((art) => (
            <Link
              key={art.slug}
              to={`/agriculture-knowledge/${art.slug}`}
              className="km-card overflow-hidden hover:shadow-soft transition flex flex-col"
            >
              <img
                src={art.image}
                alt={art.imageAlt}
                width="480"
                height="240"
                loading="lazy"
                className="w-full h-40 object-cover bg-[#EEF5F1]"
              />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-[#2E8B57]">
                    {art.category} • {art.readTime}
                  </span>
                  <h3 className="text-base font-extrabold text-[#123C2A] mt-1">{art.title}</h3>
                  <p className="text-xs text-[#4A5550] mt-2 line-clamp-2">{art.summary}</p>
                </div>
                <span className="mt-4 text-xs font-bold text-[#123C2A]">{t.landing.readGuide}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
