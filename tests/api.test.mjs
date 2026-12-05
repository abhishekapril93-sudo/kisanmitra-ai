import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from '../server/index.js';

let server;
let baseUrl;

test.before(async () => {
  const { app } = await createServer();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function jsonFetch(urlPath, options = {}) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

test('GET /api/health returns ok status and engine metadata', async () => {
  const { status, body } = await jsonFetch('/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(body.app, 'KisanMitra AI');
});

test('POST /api/auth/demo returns Nalanda demo farmer Ramesh Kumar', async () => {
  const { status, body } = await jsonFetch('/api/auth/demo', { method: 'POST' });
  assert.equal(status, 200);
  assert.equal(body.farmer.district, 'Nalanda');
  assert.equal(body.farmer.isDemo, true);
});

test('POST /api/auth/register validates input and creates a farmer profile', async () => {
  const bad = await jsonFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'A', phone: '123' }),
  });
  assert.equal(bad.status, 400);

  const uniquePhone = `99${String(Date.now()).slice(-8)}`;
  const created = await jsonFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Anita Devi',
      phone: uniquePhone,
      pin: '4321',
      district: 'Muzaffarpur',
      village: 'Saraiya',
      farmSizeAcres: 1.5,
      soilType: 'Calcareous Alluvial',
      mainCrops: ['Paddy', 'Litchi'],
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.farmer.district, 'Muzaffarpur');
});

test('GET /api/dashboard/:farmerId returns farm, weather, mandi, and reports', async () => {
  const { status, body } = await jsonFetch('/api/dashboard/frm_demo_nalanda');
  assert.equal(status, 200);
  assert.ok(body.farmer);
  assert.ok(body.weather);
  assert.ok(body.mandiHighlight);
  assert.ok(Array.isArray(body.recentReports));
});

test('POST /api/crop-doctor/analyze handles leaf blast and unclear photo warnings', async () => {
  const blast = await jsonFetch('/api/crop-doctor/analyze', {
    method: 'POST',
    body: JSON.stringify({
      farmerId: 'frm_demo_nalanda',
      cropName: 'Paddy',
      sampleId: 'leaf-blast',
      saveReport: false,
    }),
  });
  assert.equal(blast.status, 200);
  assert.equal(blast.body.analysis.mode, 'demo');
  assert.match(blast.body.analysis.diseaseName, /Blast/i);

  const blurry = await jsonFetch('/api/crop-doctor/analyze', {
    method: 'POST',
    body: JSON.stringify({
      farmerId: 'frm_demo_nalanda',
      cropName: 'Paddy',
      sampleId: 'unclear-blur',
      saveReport: false,
    }),
  });
  assert.equal(blurry.status, 200);
  assert.equal(blurry.body.analysis.isUncertain, true);
  assert.ok(blurry.body.analysis.confidence < 0.5);
});

test('POST /api/irrigation/advise returns stage-based recommendation', async () => {
  const { status, body } = await jsonFetch('/api/irrigation/advise', {
    method: 'POST',
    body: JSON.stringify({
      district: 'Nalanda',
      cropName: 'Wheat',
      growthStage: 'Crown Root Initiation (CRI — 21 DAS)',
      soilType: 'Clay Loam (Kewal)',
      lastIrrigationDate: '2026-11-10',
      saveLog: false,
    }),
  });
  assert.equal(status, 200);
  assert.ok(body.advice.timingRecommendation);
  assert.ok(body.advice.explanation);
});

test('GET /api/mandi/prices returns filtered Bihar markets with demo indicator', async () => {
  const { status, body } = await jsonFetch('/api/mandi/prices?crop=Paddy');
  assert.equal(status, 200);
  assert.equal(body.isDemo, true);
  assert.ok(body.items.length >= 2);
  assert.ok(body.bestOpportunity);
});

test('POST /api/seeds/advise returns Bihar varieties and Soil Health Card disclaimer', async () => {
  const { status, body } = await jsonFetch('/api/seeds/advise', {
    method: 'POST',
    body: JSON.stringify({
      cropName: 'Wheat',
      soilType: 'Alluvial Loam',
      farmSizeAcres: 3,
      season: 'Rabi',
      savePlan: false,
    }),
  });
  assert.equal(status, 200);
  assert.ok(body.plan.recommendedVarieties.length >= 1);
  assert.match(body.plan.disclaimer, /Soil Health Card/i);
});

test('POST /api/chat responds using farmer profile context in English and Hindi', async () => {
  const { status, body } = await jsonFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      farmerId: 'frm_demo_nalanda',
      message: 'When should I irrigate my wheat?',
    }),
  });
  assert.equal(status, 200);
  assert.match(body.reply, /Nalanda|Wheat|Crown Root/i);

  const hi = await jsonFetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      farmerId: 'frm_demo_nalanda',
      message: 'सिंचाई कब करें?',
      language: 'hi',
    }),
  });
  assert.equal(hi.status, 200);
  assert.match(hi.body.reply, /सिंचाई|गेहूं|फसल/);
});

test('POST /api/sync processes queued offline actions', async () => {
  const { status, body } = await jsonFetch('/api/sync', {
    method: 'POST',
    body: JSON.stringify({
      actions: [
        {
          queueId: 'q_test_1',
          type: 'activity',
          payload: {
            farmerId: 'frm_demo_nalanda',
            activityType: 'field-log',
            title: 'Offline test sync activity',
            cropName: 'Wheat',
          },
        },
      ],
    }),
  });
  assert.equal(status, 200);
  assert.equal(body.syncedCount, 1);
});

test('Built SEO dist contains sitemap.xml, robots.txt, and 25 unique prerendered public HTML pages', () => {
  const distDir = path.resolve('dist');
  assert.ok(fs.existsSync(distDir), 'dist/ must exist (run npm run build first)');

  const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /\/agriculture-knowledge\/crop-diseases-bihar/);
  assert.match(sitemap, /\/bihar\/nalanda/);
  assert.doesNotMatch(sitemap, /\/dashboard/);

  const robots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
  assert.match(robots, /Disallow: \/dashboard/);
  assert.match(robots, /Disallow: \/login/);

  const articleHtml = fs.readFileSync(
    path.join(distDir, 'agriculture-knowledge', 'crop-diseases-bihar', 'index.html'),
    'utf8'
  );
  assert.match(articleHtml, /<link rel="canonical"/);
  assert.match(articleHtml, /application\/ld\+json/);
  assert.match(articleHtml, /Common Crop Diseases in Bihar/);

  const publicPaths = [
    '',
    'features',
    'ai-crop-doctor',
    'smart-irrigation',
    'mandi-price-intelligence',
    'seed-fertilizer-advisor',
    'agriculture-knowledge',
    'about',
    'contact',
    'agriculture-knowledge/crop-diseases-bihar',
    'agriculture-knowledge/farming-in-bihar',
    'agriculture-knowledge/soil-types-bihar',
    'agriculture-knowledge/smart-irrigation-yield',
    'agriculture-knowledge/mandi-prices-bihar',
    'agriculture-knowledge/seed-selection-guide',
    'agriculture-knowledge/fertilizer-management',
    'agriculture-knowledge/agritech-ai-indian-farmers',
    'bihar/patna',
    'bihar/nalanda',
    'bihar/muzaffarpur',
    'bihar/darbhanga',
    'bihar/gaya',
    'bihar/purnia',
    'bihar/bhagalpur',
    'bihar/samastipur',
  ];

  const titles = new Set();
  const descriptions = new Set();

  for (const rel of publicPaths) {
    const htmlPath = rel ? path.join(distDir, rel, 'index.html') : path.join(distDir, 'index.html');
    assert.ok(fs.existsSync(htmlPath), `Missing prerendered page: ${htmlPath}`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    assert.ok(titleMatch, `Missing <title> on /${rel}`);
    assert.ok(descMatch, `Missing meta description on /${rel}`);
    assert.ok(!titles.has(titleMatch[1]), `Duplicate title on /${rel}: ${titleMatch[1]}`);
    assert.ok(!descriptions.has(descMatch[1]), `Duplicate description on /${rel}`);
    titles.add(titleMatch[1]);
    descriptions.add(descMatch[1]);
    assert.match(html, /<h1[\s>]/i, `Missing <h1> on /${rel}`);
  }
  assert.equal(titles.size, 25);
});

test('GET /api/meta/bihar returns 8 Bihar districts, crops, soils, and irrigation methods', async () => {
  const { status, body } = await jsonFetch('/api/meta/bihar');
  assert.equal(status, 200);
  assert.equal(body.districts.length, 8);
  assert.ok(body.crops.length >= 8);
  assert.ok(body.soilTypes.length >= 4);
});

test('POST /api/auth/login and PUT /api/farmers/:id enforce PIN and persist profile edits', async () => {
  const badPin = await jsonFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone: '9876543210', pin: '0000' }),
  });
  assert.equal(badPin.status, 401);

  const missingUser = await jsonFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone: '9000000001', pin: '1234' }),
  });
  assert.equal(missingUser.status, 404);

  const valid = await jsonFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone: '9876543210', pin: '1234' }),
  });
  assert.equal(valid.status, 200);
  assert.equal(valid.body.farmer.pinHash, undefined);

  const updated = await jsonFetch('/api/farmers/frm_demo_nalanda', {
    method: 'PUT',
    body: JSON.stringify({ village: 'Sohsarai' }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.farmer.village, 'Sohsarai');
});

test('Crop Doctor save + list + delete lifecycle and remaining GET endpoints work', async () => {
  const saved = await jsonFetch('/api/crop-doctor/analyze', {
    method: 'POST',
    body: JSON.stringify({
      farmerId: 'frm_demo_nalanda',
      cropName: 'Wheat',
      sampleId: 'wheat-rust',
      saveReport: true,
    }),
  });
  assert.equal(saved.status, 200);
  const reportId = saved.body.analysis.id;
  assert.ok(reportId);

  const list = await jsonFetch('/api/crop-doctor/reports/frm_demo_nalanda');
  assert.equal(list.status, 200);
  assert.ok(list.body.reports.some((r) => r.id === reportId));

  const del = await jsonFetch(`/api/crop-doctor/reports/frm_demo_nalanda/${reportId}`, {
    method: 'DELETE',
  });
  assert.equal(del.status, 200);
  assert.equal(del.body.deleted, true);

  const weather = await jsonFetch('/api/weather/Patna');
  assert.equal(weather.status, 200);
  assert.equal(weather.body.weather.district, 'Patna');

  const history = await jsonFetch('/api/history/frm_demo_nalanda');
  assert.equal(history.status, 200);
  assert.ok(Array.isArray(history.body.activities));

  const chatHistory = await jsonFetch('/api/chat/frm_demo_nalanda');
  assert.equal(chatHistory.status, 200);
  assert.ok(Array.isArray(chatHistory.body.messages));

  const badContact = await jsonFetch('/api/contact', {
    method: 'POST',
    body: JSON.stringify({ name: 'Test' }),
  });
  assert.equal(badContact.status, 400);

  const okContact = await jsonFetch('/api/contact', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Kisan Test',
      contact: '9876543210',
      district: 'Patna',
      message: 'Testing support form persistence',
    }),
  });
  assert.equal(okContact.status, 201);

  const notFound = await jsonFetch('/api/does-not-exist');
  assert.equal(notFound.status, 404);
});
