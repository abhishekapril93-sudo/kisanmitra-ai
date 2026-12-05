import { Router } from 'express';
import { getDistrictWeather } from '../services/weatherService.js';
import { buildIrrigationAdvice } from '../services/advisorService.js';

export function createIrrigationRouter(db) {
  const router = Router();

  router.get('/weather/:district', async (req, res, next) => {
    try {
      const weather = await getDistrictWeather(req.params.district);
      res.json({ weather });
    } catch (err) {
      next(err);
    }
  });

  router.post('/irrigation/advise', async (req, res, next) => {
    try {
      const {
        farmerId,
        district = 'Nalanda',
        cropName = 'Wheat',
        growthStage = 'Crown Root Initiation (CRI — 21 DAS)',
        soilType = 'Alluvial Loam',
        lastIrrigationDate = '',
        observedRainfallMm = 0,
        saveLog = true,
      } = req.body || {};

      const weather = await getDistrictWeather(district);
      const advice = buildIrrigationAdvice({
        cropName,
        growthStage,
        soilType,
        lastIrrigationDate,
        observedRainfallMm,
        weather,
      });

      let saved = null;
      if (saveLog && farmerId) {
        saved = await db.createIrrigationLog({
          farmerId,
          cropName: advice.cropName,
          growthStage: advice.growthStage,
          soilType: advice.soilType,
          lastIrrigationDate: advice.lastIrrigationDate,
          timingRecommendation: advice.timingRecommendation,
          wateringAdvice: advice.wateringAdvice,
          rainfallNote: advice.rainfallNote,
          explanation: advice.explanation,
          weatherSource: advice.weatherSource,
        });
        await db.createActivity({
          farmerId,
          activityType: 'irrigation',
          title: `Irrigation Advisory: ${advice.cropName}`,
          cropName: advice.cropName,
          notes: advice.timingRecommendation,
        });
      }

      res.json({ advice: { ...advice, id: saved?.id }, weather });
    } catch (err) {
      next(err);
    }
  });

  router.get('/irrigation/logs/:farmerId', async (req, res, next) => {
    try {
      const logs = await db.listIrrigationLogs(req.params.farmerId);
      res.json({ logs });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
