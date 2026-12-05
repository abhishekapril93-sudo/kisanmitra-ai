import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { getDb } from './db/index.js';
import { seedDemoData } from './db/seed.js';
import { createAuthRouter } from './routes/auth.js';
import { createDashboardRouter } from './routes/dashboard.js';
import { createCropDoctorRouter } from './routes/cropDoctor.js';
import { createIrrigationRouter } from './routes/irrigation.js';
import { createMandiRouter } from './routes/mandi.js';
import { createSeedsRouter } from './routes/seeds.js';
import { createChatRouter } from './routes/chat.js';
import { createHistoryRouter } from './routes/calendar.js';
import { createContactRouter } from './routes/contact.js';

export async function createServer() {
  const db = await getDb();
  await seedDemoData(db);

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(compression());
  app.use(cors());
  app.use(express.json({ limit: '8mb' }));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'KisanMitra AI',
      dbEngine: db.engine,
      aiMode: config.geminiApiKey ? 'gemini' : 'demo',
      geminiModel: config.geminiApiKey ? config.geminiModel : null,
      weatherMode: config.openWeatherApiKey
        ? 'openweather'
        : config.enableLiveOpenMeteo
        ? 'open-meteo-with-demo-fallback'
        : 'demo',
      mandiMode: config.agmarknetApiKey ? 'agmarknet-with-demo-fallback' : 'demo',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', createAuthRouter(db));
  app.use('/api', createDashboardRouter(db));
  app.use('/api', createCropDoctorRouter(db));
  app.use('/api', createIrrigationRouter(db));
  app.use('/api', createMandiRouter());
  app.use('/api', createSeedsRouter(db));
  app.use('/api', createChatRouter(db));
  app.use('/api', createHistoryRouter(db));
  app.use('/api', createContactRouter(db));

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built frontend + prerendered SEO HTML pages when dist/ exists
  if (fs.existsSync(config.distDir)) {
    app.use(
      express.static(config.distDir, {
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html') || filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.get('*', (req, res) => {
      const cleanPath = req.path.replace(/\/+$/, '') || '/';
      if (cleanPath !== '/') {
        const prerenderedFile = path.resolve(config.distDir, cleanPath.slice(1), 'index.html');
        if (
          prerenderedFile.startsWith(config.distDir + path.sep) &&
          fs.existsSync(prerenderedFile)
        ) {
          return res.sendFile(prerenderedFile);
        }
      }
      return res.sendFile(path.join(config.distDir, 'index.html'));
    });
  }

  // Global error handler
  app.use((err, _req, res, _next) => {
    console.error('Server Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'An unexpected server error occurred.',
    });
  });

  return { app, db };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  createServer().then(({ app }) => {
    app.listen(config.port, () => {
      console.log(`KisanMitra AI server running at http://localhost:${config.port}`);
    });
  });
}
