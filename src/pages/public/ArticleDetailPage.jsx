import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, Calendar, User } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { getArticleBySlug, KNOWLEDGE_ARTICLES } from '../../data/knowledgeArticles';
import { offlineStore } from '../../utils/offlineStore';
import { trackEvent } from '../../utils/analytics';
import { useApp } from '../../context/AppContext';
import NotFoundPage from './NotFoundPage';

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const { language } = useApp();
  const isHi = language === 'hi';
  const article = getArticleBySlug(slug);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!article) return;
    trackEvent('knowledge_article_view', { slug: article.slug });
    offlineStore.getSavedGuides().then((list) => {
      setSaved(list.some((g) => g.slug === article.slug));
    });
  }, [article]);

  if (!article) return <NotFoundPage />;

  const related = KNOWLEDGE_ARTICLES.filter((a) => article.relatedSlugs.includes(a.slug));

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.metaDescription,
    author: { '@type': 'Organization', name: article.author },
    publisher: { '@type': 'Organization', name: 'KisanMitra AI' },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: `/agriculture-knowledge/${article.slug}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
      { '@type': 'ListItem', position: 2, name: 'Knowledge Hub', item: '/agriculture-knowledge' },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `/agriculture-knowledge/${article.slug}`,
      },
    ],
  };

  const handleToggleSave = async () => {
    const updated = await offlineStore.toggleSavedGuide({
      slug: article.slug,
      title: article.title,
      category: article.category,
    });
    setSaved(updated.some((g) => g.slug === article.slug));
  };

  return (
    <PublicLayout>
      <SeoHead
        title={`${article.title} | KisanMitra AI`}
        description={article.metaDescription}
        canonicalPath={`/agriculture-knowledge/${article.slug}`}
        ogType="article"
        ogImage={article.image}
        keywords={article.keywords}
        jsonLd={[articleSchema, breadcrumbSchema]}
      />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/agriculture-knowledge"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E8B57] hover:text-[#123C2A]"
          >
            <ArrowLeft className="h-4 w-4" />{' '}
            {isHi ? 'ज्ञान केंद्र पर वापस जाएँ' : 'Back to Knowledge Hub'}
          </Link>
          <button
            type="button"
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border ${
              saved
                ? 'bg-leaf-100 text-forest-800 border-leaf-500/30'
                : 'bg-white text-[#123C2A] border-[#123C2A]/20'
            }`}
          >
            {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {saved
              ? isHi
                ? 'ऑफ़लाइन पढ़ने के लिए सहेजा गया'
                : 'Saved for Offline Reading'
              : isHi
              ? 'ऑफ़लाइन पढ़ने के लिए सहेजें'
              : 'Save for Offline Reading'}
          </button>
        </div>

        <header className="space-y-4">
          <span className="inline-block rounded-full bg-leaf-100 px-3 py-1 text-xs font-bold text-forest-800">
            {article.category} • {article.readTime}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123C2A] leading-tight">
            {article.title}
          </h1>
          <p className="text-lg text-[#4A5550] leading-relaxed">{article.summary}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5550]">
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5" /> {article.author}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Updated {article.updatedAt}
            </span>
          </div>
        </header>

        <img
          src={article.image}
          alt={article.imageAlt}
          width="720"
          height="360"
          className="w-full max-h-80 object-cover rounded-2xl border border-[#123C2A]/10 bg-[#EEF5F1]"
        />

        <div className="space-y-8">
          {article.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="text-2xl font-extrabold text-[#123C2A]">{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base text-[#1E2421] leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside className="km-card p-5 space-y-2 bg-[#EEF5F1]/60">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#123C2A]">
            Factual References & Sources
          </h2>
          <ul className="list-disc pl-5 text-sm text-[#4A5550] space-y-1">
            {article.sources.map((src) => (
              <li key={src}>{src}</li>
            ))}
          </ul>
        </aside>

        {related.length > 0 && (
          <section className="pt-4 border-t border-[#123C2A]/10 space-y-4">
            <h2 className="text-xl font-extrabold text-[#123C2A]">Related Farming Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/agriculture-knowledge/${rel.slug}`}
                  className="km-card p-4 hover:border-[#2E8B57] transition"
                >
                  <span className="text-[11px] font-bold uppercase text-[#2E8B57]">
                    {rel.category}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#123C2A] mt-1">{rel.title}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicLayout>
  );
}
