import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KNOWLEDGE_ARTICLES } from '../src/data/knowledgeArticles.js';
import { BIHAR_DISTRICT_GUIDES } from '../src/data/biharDistricts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const rawSiteUrl =
  process.env.PUBLIC_SITE_URL ||
  process.env.VITE_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '') ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '') ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'http://localhost:5000';
const siteUrl = rawSiteUrl.replace(/\/$/, '');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHeadTags({ title, description, canonicalPath, ogType = 'website', ogImage = '/icons/og-cover.svg', jsonLd = [] }) {
  const canonical = `${siteUrl}${canonicalPath === '/' ? '' : canonicalPath}`;
  const fullImg = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;
  const schemas = jsonLd
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n    ');

  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta property="og:site_name" content="KisanMitra AI" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:image" content="${escapeHtml(fullImg)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(fullImg)}" />
    ${schemas}
  `;
}

function renderHtml(template, routeSpec) {
  let html = template;
  // Replace existing default title & meta description from index.html
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace(/<meta\s+name="description"[\s\S]*?\/>/i, '');
  const headTags = buildHeadTags(routeSpec);
  html = html.replace('</head>', `${headTags}\n  </head>`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${routeSpec.prerenderBody}</div>`
  );
  return html;
}

function buildRoutes() {
  const routes = [
    {
      path: '/',
      priority: '1.0',
      changefreq: 'weekly',
      title: 'KisanMitra AI — AI Farming Assistant & Smart Agriculture for Bihar',
      description:
        'Smarter Farming. Better Harvests. Stronger Bihar. AI crop disease detection, smart irrigation advisor, Bihar mandi price intelligence, seed & fertilizer guidance, and offline PWA support.',
      canonicalPath: '/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'KisanMitra AI',
          url: siteUrl,
          logo: `${siteUrl}/icons/icon-512.svg`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'KisanMitra AI',
          url: siteUrl,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'KisanMitra AI',
          applicationCategory: 'AgricultureApplication',
          operatingSystem: 'Android, Web, PWA',
        },
      ],
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Smarter Farming. Better Harvests. Stronger Bihar.</h1>
        <p>Your intelligent farming companion — from the first seed to the final sale.</p>
        <nav><a href="/features">Features</a> | <a href="/ai-crop-doctor">AI Crop Doctor</a> | <a href="/smart-irrigation">Smart Irrigation</a> | <a href="/mandi-price-intelligence">Mandi Prices</a> | <a href="/seed-fertilizer-advisor">Seed &amp; Fertilizer Advisor</a> | <a href="/agriculture-knowledge">Knowledge Hub</a></nav>
      </main>`,
    },
    {
      path: '/features',
      priority: '0.9',
      changefreq: 'monthly',
      title: 'Smart Farming Features for Bihar Farmers | KisanMitra AI',
      description:
        'Explore all KisanMitra AI modules: AI Crop Doctor, Smart Irrigation, Mandi Price Intelligence, Seed & Fertilizer Advisor, and offline PWA capabilities.',
      canonicalPath: '/features',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Every Decision From Seed to Sale, Built for Patchy Rural Networks</h1>
        <p>AI Crop Doctor, Smart Irrigation Advisor, Bihar Mandi Price Intelligence, Seed &amp; Fertilizer Advisor, and offline-first PWA sync.</p>
      </main>`,
    },
    {
      path: '/ai-crop-doctor',
      priority: '0.9',
      changefreq: 'weekly',
      title: 'AI Crop Doctor — Crop Disease Detection AI for Bihar Farmers | KisanMitra AI',
      description:
        'Analyze paddy, wheat, potato, and maize leaf photos with KisanMitra AI Crop Doctor. Get symptom insights, uncertainty warnings, preventive care, and offline-saved reports.',
      canonicalPath: '/ai-crop-doctor',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>AI Crop Doctor for Bihar Farmers</h1>
        <p>Upload or capture a leaf photo for transparent symptom screening, uncertainty warnings, preventive care, and offline-saved reports.</p>
      </main>`,
    },
    {
      path: '/smart-irrigation',
      priority: '0.8',
      changefreq: 'weekly',
      title: 'Smart Irrigation System for Bihar Farmers | KisanMitra AI',
      description:
        'Get practical irrigation timing, water depth guidance, and rainfall adjustments for paddy, wheat, maize, and potato across Bihar districts.',
      canonicalPath: '/smart-irrigation',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Smart Irrigation Advisor for Bihar</h1>
        <p>Stage-based watering schedules tuned for Bihar soils, tubewell costs, and rainfall.</p>
      </main>`,
    },
    {
      path: '/mandi-price-intelligence',
      priority: '0.9',
      changefreq: 'daily',
      title: 'Mandi Prices in Bihar Today & Crop Price Comparison | KisanMitra AI',
      description:
        'Compare Bihar mandi prices across Patna, Nalanda, Muzaffarpur, Purnia, Darbhanga, Gaya, Bhagalpur, and Samastipur with trend charts and market maps.',
      canonicalPath: '/mandi-price-intelligence',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Bihar Mandi Price Intelligence</h1>
        <p>Compare crop prices across Bihar markets and spot stronger selling opportunities.</p>
      </main>`,
    },
    {
      path: '/seed-fertilizer-advisor',
      priority: '0.8',
      changefreq: 'monthly',
      title: 'Seed & Fertilizer Advisor for Bihar Farmers | KisanMitra AI',
      description:
        'Get Bihar-adapted seed selection guidance, organic & NPK nutrient planning, and Soil Health Card reminders scaled to your farm acreage.',
      canonicalPath: '/seed-fertilizer-advisor',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Seed &amp; Fertilizer Advisor</h1>
        <p>Start every crop season with certified varieties and Soil Health Card–guided nutrition.</p>
      </main>`,
    },
    {
      path: '/agriculture-knowledge',
      priority: '0.9',
      changefreq: 'weekly',
      title: 'KisanMitra Agriculture Knowledge Hub — Farming Guides for Bihar & India',
      description:
        'Read practical, research-backed guides on Bihar crop diseases, best crops, alluvial & Kewal soils, smart irrigation, mandi pricing, seeds, and AgriTech.',
      canonicalPath: '/agriculture-knowledge',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>KisanMitra Agriculture Knowledge Hub</h1>
        <ul>${KNOWLEDGE_ARTICLES.map(
          (a) => `<li><a href="/agriculture-knowledge/${a.slug}">${escapeHtml(a.title)}</a></li>`
        ).join('')}</ul>
      </main>`,
    },
    {
      path: '/about',
      priority: '0.6',
      changefreq: 'monthly',
      title: 'About KisanMitra AI — Built for Honest AgriTech in Bihar',
      description:
        'Learn how KisanMitra AI supports Bihar small and marginal farmers with offline-first design, transparent demo vs live feeds, and KVK-aligned AI guidance.',
      canonicalPath: '/about',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Practical, Honest Technology for Bihar Farmers</h1>
        <p>Full crop lifecycle support with AI transparency and offline-first PWA storage.</p>
      </main>`,
    },
    {
      path: '/contact',
      priority: '0.6',
      changefreq: 'monthly',
      title: 'Contact KisanMitra AI & Bihar Farmer Helpline References',
      description:
        'Reach the KisanMitra AI team for feedback, KVK partnerships, or support, and access India official Kisan Call Centre helpline.',
      canonicalPath: '/contact',
      prerenderBody: `<main style="font-family:sans-serif;max-width:960px;margin:0 auto;padding:24px;">
        <h1>Contact &amp; Farmer Support</h1>
        <p>Official Kisan Call Centre (India): 1800-180-1551.</p>
      </main>`,
    },
  ];

  for (const art of KNOWLEDGE_ARTICLES) {
    routes.push({
      path: `/agriculture-knowledge/${art.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
      title: `${art.title} | KisanMitra AI`,
      description: art.metaDescription,
      canonicalPath: `/agriculture-knowledge/${art.slug}`,
      ogType: 'article',
      ogImage: art.image,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: art.title,
          description: art.metaDescription,
          author: { '@type': 'Organization', name: art.author },
          datePublished: art.publishedAt,
          dateModified: art.updatedAt,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Knowledge Hub',
              item: `${siteUrl}/agriculture-knowledge`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: art.title,
              item: `${siteUrl}/agriculture-knowledge/${art.slug}`,
            },
          ],
        },
      ],
      prerenderBody: `<article style="font-family:sans-serif;max-width:860px;margin:0 auto;padding:24px;">
        <h1>${escapeHtml(art.title)}</h1>
        <p>${escapeHtml(art.summary)}</p>
        ${art.sections
          .map(
            (s) =>
              `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
                .map((p) => `<p>${escapeHtml(p)}</p>`)
                .join('')}</section>`
          )
          .join('')}
      </article>`,
    });
  }

  for (const d of BIHAR_DISTRICT_GUIDES) {
    routes.push({
      path: `/bihar/${d.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
      title: `Smart Farming & Mandi Guide for ${d.name}, Bihar | KisanMitra AI`,
      description: d.metaDescription,
      canonicalPath: `/bihar/${d.slug}`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: `${d.name} Farming Guide`,
              item: `${siteUrl}/bihar/${d.slug}`,
            },
          ],
        },
      ],
      prerenderBody: `<main style="font-family:sans-serif;max-width:920px;margin:0 auto;padding:24px;">
        <h1>Agriculture &amp; Smart Farming Guide for ${escapeHtml(d.name)}, Bihar</h1>
        <p>${escapeHtml(d.localInsight)}</p>
        <p>Soils: ${escapeHtml(d.soils.join(', '))} | Crops: ${escapeHtml(d.majorCrops.join(', '))}</p>
        <p>Mandis: ${escapeHtml(d.mandis.join(', '))}</p>
      </main>`,
    });
  }

  return routes;
}

function main() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(indexHtmlPath, 'utf8');
  const routes = buildRoutes();
  const today = new Date().toISOString().slice(0, 10);

  for (const route of routes) {
    const outHtml = renderHtml(template, route);
    if (route.path === '/') {
      fs.writeFileSync(indexHtmlPath, outHtml, 'utf8');
    } else {
      const targetDir = path.join(distDir, route.path.slice(1));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), outHtml, 'utf8');
    }
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${escapeHtml(siteUrl + (r.path === '/' ? '/' : r.path))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /login
Disallow: /register
Disallow: /assistant
Disallow: /calendar
Disallow: /history
Disallow: /profile
Disallow: /api/

Sitemap: ${siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`SEO Prerender complete: ${routes.length} public pages + sitemap.xml + robots.txt`);
}

main();
