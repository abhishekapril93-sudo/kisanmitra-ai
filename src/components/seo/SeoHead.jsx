import React from 'react';
import { Helmet } from 'react-helmet-async';

const DEFAULT_SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:5000').replace(/\/$/, '');
const GSC_VERIFICATION = import.meta.env.VITE_GSC_VERIFICATION || '';

export function SeoHead({
  title,
  description,
  canonicalPath = '/',
  noindex = false,
  ogType = 'website',
  ogImage = '/icons/og-cover.svg',
  keywords = [],
  jsonLd = [],
}) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : DEFAULT_SITE_URL;
  const canonicalUrl = `${origin}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
  const fullImageUrl = ogImage.startsWith('http') ? ogImage : `${origin}${ogImage}`;
  const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd].filter(Boolean);

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      {keywords.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}
      {GSC_VERIFICATION && (
        <meta name="google-site-verification" content={GSC_VERIFICATION} />
      )}
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:site_name" content="KisanMitra AI" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={fullImageUrl} />
      <meta property="og:locale" content="en_IN" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImageUrl} />

      {schemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
