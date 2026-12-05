import { Router } from 'express';
import { hashPin } from '../db/index.js';

export function createAuthRouter(db) {
  const router = Router();

  router.post('/auth/demo', async (_req, res, next) => {
    try {
      const farmer = await db.getDemoFarmer();
      if (!farmer) return res.status(404).json({ error: 'Demo farmer not initialized.' });
      res.json({ farmer });
    } catch (err) {
      next(err);
    }
  });

  router.post('/auth/register', async (req, res, next) => {
    try {
      const {
        name,
        phone,
        pin = '1234',
        district,
        village = '',
        preferredLanguage = 'en',
        farmSizeAcres = 2,
        soilType = 'Alluvial Loam',
        irrigationMethod = 'Diesel / Electric Tubewell',
        mainCrops = ['Paddy', 'Wheat'],
      } = req.body || {};

      if (!name || String(name).trim().length < 2) {
        return res.status(400).json({ error: 'Please enter a valid farmer name.' });
      }
      const cleanPhone = String(phone || '').replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      }
      if (!district) {
        return res.status(400).json({ error: 'Please select your Bihar district.' });
      }

      const existing = await db.getFarmerByPhone(cleanPhone);
      if (existing) {
        return res.status(409).json({
          error: 'An account with this mobile number already exists. Please log in instead.',
        });
      }

      const farmer = await db.createFarmer({
        name: String(name).trim(),
        phone: cleanPhone,
        pin: String(pin).trim() || '1234',
        district: String(district).trim(),
        village: String(village).trim(),
        preferredLanguage,
        farmSizeAcres: Number(farmSizeAcres) || 2,
        soilType,
        irrigationMethod,
        mainCrops: Array.isArray(mainCrops) && mainCrops.length ? mainCrops : ['Paddy'],
        isDemo: false,
      });

      await db.createActivity({
        farmerId: farmer.id,
        activityType: 'onboarding',
        title: `Registered KisanMitra AI profile (${farmer.district})`,
        cropName: farmer.mainCrops[0] || '',
        notes: `${farmer.farmSizeAcres} acres • ${farmer.soilType}`,
      });

      res.status(201).json({ farmer });
    } catch (err) {
      next(err);
    }
  });

  router.post('/auth/login', async (req, res, next) => {
    try {
      const { phone, pin = '1234' } = req.body || {};
      const cleanPhone = String(phone || '').replace(/\D/g, '');
      if (!cleanPhone) {
        return res.status(400).json({ error: 'Mobile number is required.' });
      }
      const record = await db.getFarmerByPhone(cleanPhone);
      if (!record) {
        return res.status(404).json({ error: 'No farmer account found for that mobile number.' });
      }
      if (record.pinHash !== hashPin(String(pin).trim())) {
        return res.status(401).json({ error: 'Incorrect PIN. Demo account PIN is 1234.' });
      }
      const { pinHash: _omit, ...farmer } = record;
      res.json({ farmer });
    } catch (err) {
      next(err);
    }
  });

  router.get('/farmers/:id', async (req, res, next) => {
    try {
      const farmer = await db.getFarmerById(req.params.id);
      if (!farmer) return res.status(404).json({ error: 'Farmer profile not found.' });
      res.json({ farmer });
    } catch (err) {
      next(err);
    }
  });

  router.put('/farmers/:id', async (req, res, next) => {
    try {
      const updated = await db.updateFarmer(req.params.id, req.body || {});
      if (!updated) return res.status(404).json({ error: 'Farmer profile not found.' });
      res.json({ farmer: updated });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
