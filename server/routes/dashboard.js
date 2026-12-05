import { Router } from 'express';
import { getDistrictWeather } from '../services/weatherService.js';
import { getMandiPrices } from '../services/mandiService.js';
import { BIHAR_DISTRICTS, BIHAR_CROPS, SOIL_TYPES, IRRIGATION_METHODS } from '../data/biharAgriData.js';

export function createDashboardRouter(db) {
  const router = Router();

  router.get('/meta/bihar', (_req, res) => {
    res.json({
      districts: BIHAR_DISTRICTS,
      crops: BIHAR_CROPS,
      soilTypes: SOIL_TYPES,
      irrigationMethods: IRRIGATION_METHODS,
    });
  });

  router.get('/dashboard/:farmerId', async (req, res, next) => {
    try {
      let farmer = await db.getFarmerById(req.params.farmerId);
      if (!farmer) {
        farmer = await db.getDemoFarmer();
      }
      if (!farmer) {
        return res.status(404).json({ error: 'Farmer profile not found.' });
      }

      const primaryCrop = farmer.mainCrops?.[0] || 'Paddy';

      const [weather, mandi, reports, irrigationLogs, activities, savedRecommendations] =
        await Promise.all([
          getDistrictWeather(farmer.district),
          getMandiPrices({ crop: primaryCrop }),
          db.listReports(farmer.id),
          db.listIrrigationLogs(farmer.id),
          db.listActivities(farmer.id),
          db.listSavedRecommendations(farmer.id),
        ]);

      res.json({
        farmer,
        weather,
        mandiHighlight: {
          crop: primaryCrop,
          bestOpportunity: mandi.bestOpportunity,
          items: mandi.items.slice(0, 4),
          isDemo: mandi.isDemo,
          sourceLabel: mandi.sourceLabel,
        },
        recentReports: reports.slice(0, 3),
        recentIrrigation: irrigationLogs.slice(0, 2),
        recentActivities: activities.slice(0, 5),
        savedRecommendations: savedRecommendations.slice(0, 4),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
