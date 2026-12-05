import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function resolvePublicSiteUrl() {
  const raw =
    process.env.PUBLIC_SITE_URL ||
    process.env.VITE_SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '') ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'http://localhost:5000';
  return raw.replace(/\/$/, '');
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  publicSiteUrl: resolvePublicSiteUrl(),
  databaseUrl: process.env.DATABASE_URL || '',
  sqlitePath: path.join(rootDir, 'server', 'data', 'kisanmitra.db'),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || '',
  enableLiveOpenMeteo: process.env.ENABLE_LIVE_OPEN_METEO !== 'false',
  agmarknetApiKey: process.env.AGMARKNET_API_KEY || '',
  rootDir,
  distDir: path.join(rootDir, 'dist'),
};
