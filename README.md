# KisanMitra AI — Intelligent Farming Companion for Bihar

**Smarter Farming. Better Harvests. Stronger Bihar.**  
*Your intelligent farming companion — from the first seed to the final sale.*

KisanMitra AI is an offline-first, AI-powered AgriTech Progressive Web Application (PWA) built specifically for small and marginal farmers in Bihar, India. It helps farmers make practical decisions across **Sourcing**, **Growing**, and **Selling** while working reliably on basic Android smartphones and patchy rural internet connections.

---

## Core Modules

1. **Farmer Onboarding & Profile (`/register`, `/login`, `/profile`)**
   - Collects name, mobile number, Bihar district & village, preferred language (English active, Hindi/regional i18n scaffolding ready), farm size, soil type, irrigation method, and main crops.
   - Includes a 1-click **Demo Farmer Account** (*Ramesh Kumar — Sohsarai, Nalanda*).
2. **AI Crop Doctor (`/ai-crop-doctor`)**
   - Upload or capture a crop leaf photo (with client-side image compression for low-bandwidth networks) or test with built-in Bihar sample leaves.
   - Uses **Gemini Vision** when `GEMINI_API_KEY` is configured, or a clearly labeled **Demo Simulation Mode** when absent.
   - Displays possible condition, confidence %, explicit uncertainty warnings for blurry/unclear photos, visible symptoms, preventive measures, next steps, and downloadable `.txt` reports saved offline.
3. **Smart Irrigation Advisor (`/smart-irrigation`)**
   - Stage-based watering guidance (e.g., Wheat CRI stage, Paddy AWD) combining soil water-holding behavior, last irrigation date, user-observed rainfall, and OpenWeather / Open-Meteo / Demo forecast.
4. **Mandi Price Intelligence (`/mandi-price-intelligence`)**
   - Search by crop and Bihar district, compare min/modal/max prices, view 14-day Recharts trends, explore mandis on an interactive Leaflet + OpenStreetMap map, and highlight the highest modal price opportunity.
   - Clearly distinguishes **Demo Market Dataset** from optional live Agmarknet feeds.
5. **Seed & Fertilizer Advisor (`/seed-fertilizer-advisor`)**
   - Suggests Bihar-adapted seed varieties, scales seed & FYM estimates to acreage, and guides balanced nutrition anchored on Soil Health Card testing and KVK verification.
6. **AI Farming Assistant (`/assistant`)**
   - Conversational Q&A powered by Gemini (or clearly labeled Demo Mode) using the farmer's saved profile context, with suggested question chips and strict anti-hallucination guardrails.
7. **Offline-First PWA, Crop Calendar & History (`/calendar`, `/history`)**
   - Service Worker caching (`public/sw.js`) + IndexedDB/localStorage store (`src/utils/offlineStore.js`).
   - Queues field logs, profile edits, and support messages while offline and auto-syncs via `POST /api/sync` when connectivity returns.
8. **SEO Architecture & Knowledge Hub (`/agriculture-knowledge`, `/bihar/:district`)**
   - 8 educational articles in the **KisanMitra Agriculture Knowledge Hub**, 8 local Bihar district guides (Patna, Nalanda, Muzaffarpur, Darbhanga, Gaya, Purnia, Bhagalpur, Samastipur), `react-helmet-async` metadata, JSON-LD schemas (`Organization`, `WebSite`, `WebApplication`, `Article`, `BreadcrumbList`, `FAQPage`), build-time HTML prerendering (`scripts/build-seo.mjs`), `sitemap.xml`, and `robots.txt`.

---

## Architecture & Folder Structure

```text
├── public/                 # PWA manifest, Service Worker (sw.js), SVG icons & sample leaves
├── scripts/build-seo.mjs   # Build-time SEO HTML prerenderer, sitemap.xml & robots.txt generator
├── server/
│   ├── config.js           # Environment configuration
│   ├── index.js            # Express API + static/prerendered SPA server
│   ├── db/                 # Unified SQLite (built-in node:sqlite) & PostgreSQL/Supabase adapter + seed
│   ├── data/               # Bihar districts, crops, soils, demo mandi dataset
│   ├── services/           # Gemini Vision/Chat, Weather, Mandi, Irrigation & Seed agronomy services
│   └── routes/             # Modular REST API endpoints
├── src/
│   ├── components/         # AppShell, PublicLayout, SeoHead, DemoBadge, Recharts, Leaflet Map
│   ├── context/            # AppContext (auth, online/offline status, sync queue, analytics consent)
│   ├── data/               # Knowledge Hub articles, Bihar district guides, Crop Calendar
│   ├── i18n/               # English strings & Hindi/regional scaffolding
│   ├── pages/              # Public SEO pages + Farmer App pages
│   ├── services/api.js     # API client separated from UI
│   └── utils/              # offlineStore.js & analytics.js
└── tests/api.test.mjs      # Automated API & SEO verification tests
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js **v22+** or **v24+** (uses built-in `node:sqlite` — zero database setup required for local runs)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env` if you want to connect live external APIs:
```bash
cp .env.example .env
```
Without any API keys, KisanMitra AI runs completely in **clearly labeled Demo Mode** with SQLite persistence.

### 3. Run in Development (Backend + Vite Frontend)
```bash
npm run dev
```
- Frontend dev server: `http://localhost:5173`
- Backend API server: `http://localhost:5000`

### 4. Production Build & Run (with SEO Prerendering)
```bash
npm run build
npm start
```
Open `http://localhost:5000`.

### 5. Run Automated API & SEO Tests
```bash
npm run test:api
```

---

## Environment Variables & External APIs

| Variable | Required? | Purpose |
|---|---|---|
| `PORT` | Optional (default `5000`) | Express server port |
| `PUBLIC_SITE_URL` | Optional | Canonical URL base for `sitemap.xml`, `robots.txt`, and SEO tags |
| `DATABASE_URL` | Optional | PostgreSQL / Supabase connection string (defaults to local SQLite if empty) |
| `GEMINI_API_KEY` | Optional | Enables live Gemini Vision (Crop Doctor) and Gemini Chat (AI Assistant) |
| `GEMINI_MODEL` | Optional (default `gemini-2.5-flash`) | Gemini model ID |
| `OPENWEATHER_API_KEY` | Optional | Enables OpenWeatherMap forecast (falls back to Open-Meteo or Demo Weather) |
| `AGMARKNET_API_KEY` | Optional | Enables live data.gov.in Agmarknet Bihar mandi feeds (falls back to Demo dataset) |
| `VITE_GA_MEASUREMENT_ID`, `VITE_GTM_ID`, `VITE_GSC_VERIFICATION` | Optional | Consent-aware Google Analytics 4, Tag Manager, and Search Console verification |

---

## Deployment Notes
1. Set environment variables (`PUBLIC_SITE_URL`, optional `DATABASE_URL`, `GEMINI_API_KEY`) on Render, Railway, Fly.io, or any Node.js 22+/24+ host.
2. Build command: `npm run build`
3. Start command: `npm start`
4. Ensure HTTPS is enabled at the reverse proxy / hosting layer for PWA Service Worker registration and camera access on mobile devices.
