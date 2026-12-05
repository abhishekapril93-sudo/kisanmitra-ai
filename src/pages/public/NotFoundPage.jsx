import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ArrowLeft } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';

export default function NotFoundPage() {
  const { t } = useApp();
  return (
    <PublicLayout>
      <SeoHead
        title="Page Not Found (404) — KisanMitra AI"
        description="The requested page could not be found on KisanMitra AI."
        canonicalPath="/404"
        noindex
      />
      <section className="mx-auto max-w-xl px-4 py-20 text-center space-y-5">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#123C2A] text-[#F4C542] mx-auto">
          <Sprout className="h-8 w-8" />
        </span>
        <h1 className="text-3xl font-extrabold text-[#123C2A]">{t.publicPages.notFoundTitle}</h1>
        <p className="text-sm text-[#4A5550]">{t.tagline}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/" className="km-btn-primary">
            <ArrowLeft className="h-4 w-4" /> {t.publicPages.goHome}
          </Link>
          <Link to="/agriculture-knowledge" className="km-btn-outline">
            {t.nav.knowledge}
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
