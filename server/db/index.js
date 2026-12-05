import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import pg from 'pg';
import { config } from '../config.js';

const { Pool } = pg;

function safeJsonParse(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function hashPin(pin) {
  return crypto.createHash('sha256').update(String(pin || '1234')).digest('hex');
}

class SqliteAdapter {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.db = null;
    this.engine = 'sqlite';
  }

  async init() {
    const { DatabaseSync } = await import('node:sqlite');
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS farmers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        pin_hash TEXT NOT NULL,
        district TEXT NOT NULL,
        village TEXT DEFAULT '',
        preferred_language TEXT DEFAULT 'en',
        farm_size_acres REAL DEFAULT 2.0,
        soil_type TEXT DEFAULT 'Alluvial Loam',
        irrigation_method TEXT DEFAULT 'Diesel / Electric Tubewell',
        main_crops TEXT DEFAULT '[]',
        is_demo INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS crop_health_reports (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        crop_name TEXT NOT NULL,
        image_label TEXT DEFAULT '',
        disease_name TEXT NOT NULL,
        confidence REAL NOT NULL,
        is_uncertain INTEGER DEFAULT 0,
        uncertainty_warning TEXT DEFAULT '',
        symptoms TEXT DEFAULT '[]',
        preventive_measures TEXT DEFAULT '[]',
        next_steps TEXT DEFAULT '[]',
        mode TEXT DEFAULT 'demo',
        notes TEXT DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS irrigation_logs (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        crop_name TEXT NOT NULL,
        growth_stage TEXT NOT NULL,
        soil_type TEXT NOT NULL,
        last_irrigation_date TEXT DEFAULT '',
        timing_recommendation TEXT NOT NULL,
        watering_advice TEXT NOT NULL,
        rainfall_note TEXT NOT NULL,
        explanation TEXT NOT NULL,
        weather_source TEXT DEFAULT 'demo',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS seed_plans (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        crop_name TEXT NOT NULL,
        soil_type TEXT NOT NULL,
        farm_size_acres REAL NOT NULL,
        season TEXT NOT NULL,
        growth_stage TEXT NOT NULL,
        recommended_varieties TEXT DEFAULT '[]',
        nutrient_guidance TEXT DEFAULT '[]',
        estimated_inputs TEXT DEFAULT '{}',
        disclaimer TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS farming_activities (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        activity_type TEXT NOT NULL,
        title TEXT NOT NULL,
        crop_name TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        activity_date TEXT NOT NULL,
        synced_from_offline INTEGER DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS saved_recommendations (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        payload TEXT DEFAULT '{}',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        mode TEXT DEFAULT 'demo',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS contact_messages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact TEXT NOT NULL,
        district TEXT DEFAULT '',
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  normalizeFarmer(row) {
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      district: row.district,
      village: row.village,
      preferredLanguage: row.preferred_language,
      farmSizeAcres: Number(row.farm_size_acres),
      soilType: row.soil_type,
      irrigationMethod: row.irrigation_method,
      mainCrops: safeJsonParse(row.main_crops, []),
      isDemo: Boolean(row.is_demo),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async getFarmerById(id) {
    const row = this.db.prepare('SELECT * FROM farmers WHERE id = ?').get(id);
    return this.normalizeFarmer(row);
  }

  async getFarmerByPhone(phone) {
    const row = this.db.prepare('SELECT * FROM farmers WHERE phone = ?').get(phone);
    return row ? { ...this.normalizeFarmer(row), pinHash: row.pin_hash } : null;
  }

  async getDemoFarmer() {
    const row = this.db.prepare('SELECT * FROM farmers WHERE is_demo = 1 LIMIT 1').get();
    return this.normalizeFarmer(row);
  }

  async createFarmer(farmer) {
    const now = new Date().toISOString();
    const id = farmer.id || `frm_${crypto.randomUUID().slice(0, 8)}`;
    this.db
      .prepare(
        `INSERT INTO farmers (
          id, name, phone, pin_hash, district, village, preferred_language,
          farm_size_acres, soil_type, irrigation_method, main_crops, is_demo, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        farmer.name,
        farmer.phone,
        hashPin(farmer.pin || '1234'),
        farmer.district,
        farmer.village || '',
        farmer.preferredLanguage || 'en',
        Number(farmer.farmSizeAcres) || 2.0,
        farmer.soilType || 'Alluvial Loam',
        farmer.irrigationMethod || 'Diesel / Electric Tubewell',
        JSON.stringify(farmer.mainCrops || []),
        farmer.isDemo ? 1 : 0,
        now,
        now
      );
    return this.getFarmerById(id);
  }

  async updateFarmer(id, patch) {
    const existing = await this.getFarmerById(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE farmers SET
          name = ?, district = ?, village = ?, preferred_language = ?,
          farm_size_acres = ?, soil_type = ?, irrigation_method = ?,
          main_crops = ?, updated_at = ?
        WHERE id = ?`
      )
      .run(
        patch.name ?? existing.name,
        patch.district ?? existing.district,
        patch.village ?? existing.village,
        patch.preferredLanguage ?? existing.preferredLanguage,
        patch.farmSizeAcres !== undefined ? Number(patch.farmSizeAcres) : existing.farmSizeAcres,
        patch.soilType ?? existing.soilType,
        patch.irrigationMethod ?? existing.irrigationMethod,
        JSON.stringify(patch.mainCrops ?? existing.mainCrops),
        now,
        id
      );
    return this.getFarmerById(id);
  }

  async listReports(farmerId) {
    const rows = this.db
      .prepare('SELECT * FROM crop_health_reports WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 30')
      .all(farmerId);
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      cropName: r.crop_name,
      imageLabel: r.image_label,
      diseaseName: r.disease_name,
      confidence: Number(r.confidence),
      isUncertain: Boolean(r.is_uncertain),
      uncertaintyWarning: r.uncertainty_warning,
      symptoms: safeJsonParse(r.symptoms, []),
      preventiveMeasures: safeJsonParse(r.preventive_measures, []),
      nextSteps: safeJsonParse(r.next_steps, []),
      mode: r.mode,
      notes: r.notes,
      createdAt: r.created_at,
    }));
  }

  async createReport(report) {
    const id = report.id || `rep_${crypto.randomUUID().slice(0, 8)}`;
    const now = report.createdAt || new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO crop_health_reports (
          id, farmer_id, crop_name, image_label, disease_name, confidence,
          is_uncertain, uncertainty_warning, symptoms, preventive_measures,
          next_steps, mode, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        report.farmerId,
        report.cropName,
        report.imageLabel || '',
        report.diseaseName,
        Number(report.confidence),
        report.isUncertain ? 1 : 0,
        report.uncertaintyWarning || '',
        JSON.stringify(report.symptoms || []),
        JSON.stringify(report.preventiveMeasures || []),
        JSON.stringify(report.nextSteps || []),
        report.mode || 'demo',
        report.notes || '',
        now
      );
    const rows = await this.listReports(report.farmerId);
    return rows.find((r) => r.id === id);
  }

  async deleteReport(farmerId, reportId) {
    const res = this.db
      .prepare('DELETE FROM crop_health_reports WHERE id = ? AND farmer_id = ?')
      .run(reportId, farmerId);
    return res.changes > 0;
  }

  async listIrrigationLogs(farmerId) {
    const rows = this.db
      .prepare('SELECT * FROM irrigation_logs WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(farmerId);
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      cropName: r.crop_name,
      growthStage: r.growth_stage,
      soilType: r.soil_type,
      lastIrrigationDate: r.last_irrigation_date,
      timingRecommendation: r.timing_recommendation,
      wateringAdvice: r.watering_advice,
      rainfallNote: r.rainfall_note,
      explanation: r.explanation,
      weatherSource: r.weather_source,
      createdAt: r.created_at,
    }));
  }

  async createIrrigationLog(log) {
    const id = log.id || `irr_${crypto.randomUUID().slice(0, 8)}`;
    const now = log.createdAt || new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO irrigation_logs (
          id, farmer_id, crop_name, growth_stage, soil_type, last_irrigation_date,
          timing_recommendation, watering_advice, rainfall_note, explanation, weather_source, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        log.farmerId,
        log.cropName,
        log.growthStage,
        log.soilType,
        log.lastIrrigationDate || '',
        log.timingRecommendation,
        log.wateringAdvice,
        log.rainfallNote,
        log.explanation,
        log.weatherSource || 'demo',
        now
      );
    const logs = await this.listIrrigationLogs(log.farmerId);
    return logs.find((l) => l.id === id);
  }

  async listSeedPlans(farmerId) {
    const rows = this.db
      .prepare('SELECT * FROM seed_plans WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(farmerId);
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      cropName: r.crop_name,
      soilType: r.soil_type,
      farmSizeAcres: Number(r.farm_size_acres),
      season: r.season,
      growthStage: r.growth_stage,
      recommendedVarieties: safeJsonParse(r.recommended_varieties, []),
      nutrientGuidance: safeJsonParse(r.nutrient_guidance, []),
      estimatedInputs: safeJsonParse(r.estimated_inputs, {}),
      disclaimer: r.disclaimer,
      createdAt: r.created_at,
    }));
  }

  async createSeedPlan(plan) {
    const id = plan.id || `seed_${crypto.randomUUID().slice(0, 8)}`;
    const now = plan.createdAt || new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO seed_plans (
          id, farmer_id, crop_name, soil_type, farm_size_acres, season, growth_stage,
          recommended_varieties, nutrient_guidance, estimated_inputs, disclaimer, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        plan.farmerId,
        plan.cropName,
        plan.soilType,
        Number(plan.farmSizeAcres),
        plan.season,
        plan.growthStage,
        JSON.stringify(plan.recommendedVarieties || []),
        JSON.stringify(plan.nutrientGuidance || []),
        JSON.stringify(plan.estimatedInputs || {}),
        plan.disclaimer,
        now
      );
    const plans = await this.listSeedPlans(plan.farmerId);
    return plans.find((p) => p.id === id);
  }

  async listActivities(farmerId) {
    const rows = this.db
      .prepare('SELECT * FROM farming_activities WHERE farmer_id = ? ORDER BY activity_date DESC, created_at DESC LIMIT 50')
      .all(farmerId);
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      activityType: r.activity_type,
      title: r.title,
      cropName: r.crop_name,
      notes: r.notes,
      activityDate: r.activity_date,
      syncedFromOffline: Boolean(r.synced_from_offline),
      createdAt: r.created_at,
    }));
  }

  async createActivity(act) {
    const id = act.id || `act_${crypto.randomUUID().slice(0, 8)}`;
    const now = act.createdAt || new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO farming_activities (
          id, farmer_id, activity_type, title, crop_name, notes,
          activity_date, synced_from_offline, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        act.farmerId,
        act.activityType,
        act.title,
        act.cropName || '',
        act.notes || '',
        act.activityDate || now.slice(0, 10),
        act.syncedFromOffline ? 1 : 0,
        now
      );
    const list = await this.listActivities(act.farmerId);
    return list.find((a) => a.id === id);
  }

  async listSavedRecommendations(farmerId) {
    const rows = this.db
      .prepare('SELECT * FROM saved_recommendations WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 30')
      .all(farmerId);
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      category: r.category,
      title: r.title,
      summary: r.summary,
      payload: safeJsonParse(r.payload, {}),
      createdAt: r.created_at,
    }));
  }

  async createSavedRecommendation(rec) {
    const id = rec.id || `rec_${crypto.randomUUID().slice(0, 8)}`;
    const now = rec.createdAt || new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO saved_recommendations (id, farmer_id, category, title, summary, payload, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, rec.farmerId, rec.category, rec.title, rec.summary, JSON.stringify(rec.payload || {}), now);
    const list = await this.listSavedRecommendations(rec.farmerId);
    return list.find((r) => r.id === id);
  }

  async listChatMessages(farmerId) {
    const rows = this.db
      .prepare('SELECT * FROM chat_messages WHERE farmer_id = ? ORDER BY created_at ASC LIMIT 50')
      .all(farmerId);
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      role: r.role,
      content: r.content,
      mode: r.mode,
      createdAt: r.created_at,
    }));
  }

  async createChatMessage(msg) {
    const id = msg.id || `msg_${crypto.randomUUID().slice(0, 8)}`;
    const now = msg.createdAt || new Date().toISOString();
    this.db
      .prepare(
        'INSERT INTO chat_messages (id, farmer_id, role, content, mode, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(id, msg.farmerId, msg.role, msg.content, msg.mode || 'demo', now);
    return { ...msg, id, createdAt: now };
  }

  async createContactMessage(entry) {
    const id = `cnt_${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    this.db
      .prepare(
        'INSERT INTO contact_messages (id, name, contact, district, message, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(id, entry.name, entry.contact, entry.district || '', entry.message, now);
    return { id, ...entry, createdAt: now };
  }
}

class PostgresAdapter {
  constructor(connectionString) {
    this.pool = new Pool({
      connectionString,
      ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
    });
    this.engine = 'postgres';
  }

  async init() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS farmers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        pin_hash TEXT NOT NULL,
        district TEXT NOT NULL,
        village TEXT DEFAULT '',
        preferred_language TEXT DEFAULT 'en',
        farm_size_acres DOUBLE PRECISION DEFAULT 2.0,
        soil_type TEXT DEFAULT 'Alluvial Loam',
        irrigation_method TEXT DEFAULT 'Diesel / Electric Tubewell',
        main_crops JSONB DEFAULT '[]'::jsonb,
        is_demo BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS crop_health_reports (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        crop_name TEXT NOT NULL,
        image_label TEXT DEFAULT '',
        disease_name TEXT NOT NULL,
        confidence DOUBLE PRECISION NOT NULL,
        is_uncertain BOOLEAN DEFAULT FALSE,
        uncertainty_warning TEXT DEFAULT '',
        symptoms JSONB DEFAULT '[]'::jsonb,
        preventive_measures JSONB DEFAULT '[]'::jsonb,
        next_steps JSONB DEFAULT '[]'::jsonb,
        mode TEXT DEFAULT 'demo',
        notes TEXT DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS irrigation_logs (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        crop_name TEXT NOT NULL,
        growth_stage TEXT NOT NULL,
        soil_type TEXT NOT NULL,
        last_irrigation_date TEXT DEFAULT '',
        timing_recommendation TEXT NOT NULL,
        watering_advice TEXT NOT NULL,
        rainfall_note TEXT NOT NULL,
        explanation TEXT NOT NULL,
        weather_source TEXT DEFAULT 'demo',
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS seed_plans (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        crop_name TEXT NOT NULL,
        soil_type TEXT NOT NULL,
        farm_size_acres DOUBLE PRECISION NOT NULL,
        season TEXT NOT NULL,
        growth_stage TEXT NOT NULL,
        recommended_varieties JSONB DEFAULT '[]'::jsonb,
        nutrient_guidance JSONB DEFAULT '[]'::jsonb,
        estimated_inputs JSONB DEFAULT '{}'::jsonb,
        disclaimer TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS farming_activities (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        activity_type TEXT NOT NULL,
        title TEXT NOT NULL,
        crop_name TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        activity_date TEXT NOT NULL,
        synced_from_offline BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS saved_recommendations (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        payload JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        mode TEXT DEFAULT 'demo',
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS contact_messages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact TEXT NOT NULL,
        district TEXT DEFAULT '',
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL
      );
    `);
  }

  normalizeFarmer(row) {
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      district: row.district,
      village: row.village,
      preferredLanguage: row.preferred_language,
      farmSizeAcres: Number(row.farm_size_acres),
      soilType: row.soil_type,
      irrigationMethod: row.irrigation_method,
      mainCrops: row.main_crops || [],
      isDemo: Boolean(row.is_demo),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async getFarmerById(id) {
    const { rows } = await this.pool.query('SELECT * FROM farmers WHERE id = $1', [id]);
    return this.normalizeFarmer(rows[0]);
  }

  async getFarmerByPhone(phone) {
    const { rows } = await this.pool.query('SELECT * FROM farmers WHERE phone = $1', [phone]);
    return rows[0] ? { ...this.normalizeFarmer(rows[0]), pinHash: rows[0].pin_hash } : null;
  }

  async getDemoFarmer() {
    const { rows } = await this.pool.query('SELECT * FROM farmers WHERE is_demo = TRUE LIMIT 1');
    return this.normalizeFarmer(rows[0]);
  }

  async createFarmer(farmer) {
    const now = new Date().toISOString();
    const id = farmer.id || `frm_${crypto.randomUUID().slice(0, 8)}`;
    await this.pool.query(
      `INSERT INTO farmers (
        id, name, phone, pin_hash, district, village, preferred_language,
        farm_size_acres, soil_type, irrigation_method, main_crops, is_demo, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        id,
        farmer.name,
        farmer.phone,
        hashPin(farmer.pin || '1234'),
        farmer.district,
        farmer.village || '',
        farmer.preferredLanguage || 'en',
        Number(farmer.farmSizeAcres) || 2.0,
        farmer.soilType || 'Alluvial Loam',
        farmer.irrigationMethod || 'Diesel / Electric Tubewell',
        JSON.stringify(farmer.mainCrops || []),
        Boolean(farmer.isDemo),
        now,
        now,
      ]
    );
    return this.getFarmerById(id);
  }

  async updateFarmer(id, patch) {
    const existing = await this.getFarmerById(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    await this.pool.query(
      `UPDATE farmers SET name=$1, district=$2, village=$3, preferred_language=$4,
       farm_size_acres=$5, soil_type=$6, irrigation_method=$7, main_crops=$8, updated_at=$9 WHERE id=$10`,
      [
        patch.name ?? existing.name,
        patch.district ?? existing.district,
        patch.village ?? existing.village,
        patch.preferredLanguage ?? existing.preferredLanguage,
        patch.farmSizeAcres !== undefined ? Number(patch.farmSizeAcres) : existing.farmSizeAcres,
        patch.soilType ?? existing.soilType,
        patch.irrigationMethod ?? existing.irrigationMethod,
        JSON.stringify(patch.mainCrops ?? existing.mainCrops),
        now,
        id,
      ]
    );
    return this.getFarmerById(id);
  }

  async listReports(farmerId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM crop_health_reports WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 30',
      [farmerId]
    );
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      cropName: r.crop_name,
      imageLabel: r.image_label,
      diseaseName: r.disease_name,
      confidence: Number(r.confidence),
      isUncertain: Boolean(r.is_uncertain),
      uncertaintyWarning: r.uncertainty_warning,
      symptoms: r.symptoms || [],
      preventiveMeasures: r.preventive_measures || [],
      nextSteps: r.next_steps || [],
      mode: r.mode,
      notes: r.notes,
      createdAt: r.created_at,
    }));
  }

  async createReport(report) {
    const id = report.id || `rep_${crypto.randomUUID().slice(0, 8)}`;
    const now = report.createdAt || new Date().toISOString();
    await this.pool.query(
      `INSERT INTO crop_health_reports (
        id, farmer_id, crop_name, image_label, disease_name, confidence,
        is_uncertain, uncertainty_warning, symptoms, preventive_measures,
        next_steps, mode, notes, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        id,
        report.farmerId,
        report.cropName,
        report.imageLabel || '',
        report.diseaseName,
        Number(report.confidence),
        Boolean(report.isUncertain),
        report.uncertaintyWarning || '',
        JSON.stringify(report.symptoms || []),
        JSON.stringify(report.preventiveMeasures || []),
        JSON.stringify(report.nextSteps || []),
        report.mode || 'demo',
        report.notes || '',
        now,
      ]
    );
    const list = await this.listReports(report.farmerId);
    return list.find((r) => r.id === id);
  }

  async deleteReport(farmerId, reportId) {
    const { rowCount } = await this.pool.query(
      'DELETE FROM crop_health_reports WHERE id = $1 AND farmer_id = $2',
      [reportId, farmerId]
    );
    return rowCount > 0;
  }

  async listIrrigationLogs(farmerId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM irrigation_logs WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 20',
      [farmerId]
    );
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      cropName: r.crop_name,
      growthStage: r.growth_stage,
      soilType: r.soil_type,
      lastIrrigationDate: r.last_irrigation_date,
      timingRecommendation: r.timing_recommendation,
      wateringAdvice: r.watering_advice,
      rainfallNote: r.rainfall_note,
      explanation: r.explanation,
      weatherSource: r.weather_source,
      createdAt: r.created_at,
    }));
  }

  async createIrrigationLog(log) {
    const id = log.id || `irr_${crypto.randomUUID().slice(0, 8)}`;
    const now = log.createdAt || new Date().toISOString();
    await this.pool.query(
      `INSERT INTO irrigation_logs (
        id, farmer_id, crop_name, growth_stage, soil_type, last_irrigation_date,
        timing_recommendation, watering_advice, rainfall_note, explanation, weather_source, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        id,
        log.farmerId,
        log.cropName,
        log.growthStage,
        log.soilType,
        log.lastIrrigationDate || '',
        log.timingRecommendation,
        log.wateringAdvice,
        log.rainfallNote,
        log.explanation,
        log.weatherSource || 'demo',
        now,
      ]
    );
    const list = await this.listIrrigationLogs(log.farmerId);
    return list.find((l) => l.id === id);
  }

  async listSeedPlans(farmerId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM seed_plans WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 20',
      [farmerId]
    );
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      cropName: r.crop_name,
      soilType: r.soil_type,
      farmSizeAcres: Number(r.farm_size_acres),
      season: r.season,
      growthStage: r.growth_stage,
      recommendedVarieties: r.recommended_varieties || [],
      nutrientGuidance: r.nutrient_guidance || [],
      estimatedInputs: r.estimated_inputs || {},
      disclaimer: r.disclaimer,
      createdAt: r.created_at,
    }));
  }

  async createSeedPlan(plan) {
    const id = plan.id || `seed_${crypto.randomUUID().slice(0, 8)}`;
    const now = plan.createdAt || new Date().toISOString();
    await this.pool.query(
      `INSERT INTO seed_plans (
        id, farmer_id, crop_name, soil_type, farm_size_acres, season, growth_stage,
        recommended_varieties, nutrient_guidance, estimated_inputs, disclaimer, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        id,
        plan.farmerId,
        plan.cropName,
        plan.soilType,
        Number(plan.farmSizeAcres),
        plan.season,
        plan.growthStage,
        JSON.stringify(plan.recommendedVarieties || []),
        JSON.stringify(plan.nutrientGuidance || []),
        JSON.stringify(plan.estimatedInputs || {}),
        plan.disclaimer,
        now,
      ]
    );
    const list = await this.listSeedPlans(plan.farmerId);
    return list.find((p) => p.id === id);
  }

  async listActivities(farmerId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM farming_activities WHERE farmer_id = $1 ORDER BY activity_date DESC, created_at DESC LIMIT 50',
      [farmerId]
    );
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      activityType: r.activity_type,
      title: r.title,
      cropName: r.crop_name,
      notes: r.notes,
      activityDate: r.activity_date,
      syncedFromOffline: Boolean(r.synced_from_offline),
      createdAt: r.created_at,
    }));
  }

  async createActivity(act) {
    const id = act.id || `act_${crypto.randomUUID().slice(0, 8)}`;
    const now = act.createdAt || new Date().toISOString();
    await this.pool.query(
      `INSERT INTO farming_activities (
        id, farmer_id, activity_type, title, crop_name, notes,
        activity_date, synced_from_offline, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        id,
        act.farmerId,
        act.activityType,
        act.title,
        act.cropName || '',
        act.notes || '',
        act.activityDate || now.slice(0, 10),
        Boolean(act.syncedFromOffline),
        now,
      ]
    );
    const list = await this.listActivities(act.farmerId);
    return list.find((a) => a.id === id);
  }

  async listSavedRecommendations(farmerId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM saved_recommendations WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 30',
      [farmerId]
    );
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      category: r.category,
      title: r.title,
      summary: r.summary,
      payload: r.payload || {},
      createdAt: r.created_at,
    }));
  }

  async createSavedRecommendation(rec) {
    const id = rec.id || `rec_${crypto.randomUUID().slice(0, 8)}`;
    const now = rec.createdAt || new Date().toISOString();
    await this.pool.query(
      `INSERT INTO saved_recommendations (id, farmer_id, category, title, summary, payload, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [id, rec.farmerId, rec.category, rec.title, rec.summary, JSON.stringify(rec.payload || {}), now]
    );
    const list = await this.listSavedRecommendations(rec.farmerId);
    return list.find((r) => r.id === id);
  }

  async listChatMessages(farmerId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM chat_messages WHERE farmer_id = $1 ORDER BY created_at ASC LIMIT 50',
      [farmerId]
    );
    return rows.map((r) => ({
      id: r.id,
      farmerId: r.farmer_id,
      role: r.role,
      content: r.content,
      mode: r.mode,
      createdAt: r.created_at,
    }));
  }

  async createChatMessage(msg) {
    const id = msg.id || `msg_${crypto.randomUUID().slice(0, 8)}`;
    const now = msg.createdAt || new Date().toISOString();
    await this.pool.query(
      'INSERT INTO chat_messages (id, farmer_id, role, content, mode, created_at) VALUES ($1,$2,$3,$4,$5,$6)',
      [id, msg.farmerId, msg.role, msg.content, msg.mode || 'demo', now]
    );
    return { ...msg, id, createdAt: now };
  }

  async createContactMessage(entry) {
    const id = `cnt_${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    await this.pool.query(
      'INSERT INTO contact_messages (id, name, contact, district, message, created_at) VALUES ($1,$2,$3,$4,$5,$6)',
      [id, entry.name, entry.contact, entry.district || '', entry.message, now]
    );
    return { id, ...entry, createdAt: now };
  }
}

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;
  if (config.databaseUrl) {
    try {
      const pgAdapter = new PostgresAdapter(config.databaseUrl);
      await pgAdapter.init();
      dbInstance = pgAdapter;
      return dbInstance;
    } catch (err) {
      console.warn('PostgreSQL unavailable, falling back to SQLite:', err.message);
    }
  }
  const sqliteAdapter = new SqliteAdapter(config.sqlitePath);
  await sqliteAdapter.init();
  dbInstance = sqliteAdapter;
  return dbInstance;
}
