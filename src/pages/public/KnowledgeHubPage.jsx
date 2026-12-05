import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Bookmark, BookmarkCheck } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { KNOWLEDGE_ARTICLES } from '../../data/knowledgeArticles';
import { offlineStore } from '../../utils/offlineStore';
import { useApp } from '../../context/AppContext';

export default function KnowledgeHubPage() {
  const { language, t } = useApp();
  const isHi = language === 'hi';
  const [category, setCategory] = useState('All');
  const [savedSlugs, setSavedSlugs] = useState([]);

  useEffect(() => {
    offlineStore.getSavedGuides().then((list) => {
      setSavedSlugs(list.map((g) => g.slug));
    });
  }, []);

  const categories = ['All', ...new Set(KNOWLEDGE_ARTICLES.map((a) => a.category))];
  const filtered =
    category === 'All'
      ? KNOWLEDGE_ARTICLES
      : KNOWLEDGE_ARTICLES.filter((a) => a.category === category);

  const handleToggleSave = async (e, article) => {
    e.preventDefault();
    const updated = await offlineStore.toggleSavedGuide({
      slug: article.slug,
      title: article.title,
      category: article.category,
    });
    setSavedSlugs(updated.map((g) => g.slug));
  };

  return (
    <PublicLayout>
      <SeoHead
        title="KisanMitra Agriculture Knowledge Hub — Farming Guides for Bihar & India"
        description="Read practical, research-backed guides on Bihar crop diseases, best crops, alluvial & Kewal soils, smart irrigation, mandi pricing, seeds, and AgriTech."
        canonicalPath="/agriculture-knowledge"
        keywords={[
          'agriculture in Bihar',
          'crop diseases in Bihar',
          'seed selection guide Indian farmers',
          'fertilizer management India',
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#2E8B57]">
            <BookOpen className="h-4 w-4" /> {t.landing.knowledgeHeading}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123C2A] mt-2">
            {t.publicPages.knowledgeTitle}
          </h1>
          <p className="text-base text-[#4A5550] mt-2">
            {isHi
              ? 'खेत में ऑफ़लाइन पढ़ने के लिए किसी भी गाइड को सहेजें। ICAR, RPCAU पूसा, BAU सबौर और कृषि मंत्रालय के संदर्भों पर आधारित।'
              : 'Save any guide for offline field reading. Built from public ICAR, RPCAU Pusa, BAU Sabour, and Ministry of Agriculture references.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold border transition ${
                category === cat
                  ? 'bg-[#123C2A] text-[#F8F7F0] border-[#123C2A]'
                  : 'bg-white text-[#4A5550] border-[#123C2A]/20 hover:border-[#123C2A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art) => {
            const isSaved = savedSlugs.includes(art.slug);
            return (
              <article key={art.slug} className="km-card overflow-hidden flex flex-col">
                <Link to={`/agriculture-knowledge/${art.slug}`} className="block">
                  <img
                    src={art.image}
                    alt={art.imageAlt}
                    width="480"
                    height="240"
                    loading="lazy"
                    className="w-full h-44 object-cover bg-[#EEF5F1]"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#2E8B57] font-bold">
                      <span>{art.category}</span>
                      <span>{art.readTime}</span>
                    </div>
                    <h2 className="text-lg font-extrabold text-[#123C2A] mt-1.5">
                      <Link
                        to={`/agriculture-knowledge/${art.slug}`}
                        className="hover:text-[#2E8B57]"
                      >
                        {art.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[#4A5550] mt-2 line-clamp-3">{art.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#123C2A]/10">
                    <Link
                      to={`/agriculture-knowledge/${art.slug}`}
                      className="text-sm font-bold text-[#123C2A] hover:underline"
                    >
                      {isHi ? 'पूरा गाइड पढ़ें →' : 'Read Full Guide →'}
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => handleToggleSave(e, art)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        isSaved
                          ? 'bg-leaf-100 text-forest-800'
                          : 'bg-[#F8F7F0] text-[#4A5550] hover:bg-[#EEF5F1]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" /> {isHi ? 'ऑफ़लाइन सहेजा गया' : 'Saved Offline'}
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" /> {isHi ? 'ऑफ़लाइन सहेजें' : 'Save Offline'}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
}
