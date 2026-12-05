import { Router } from 'express';
import { buildSeedFertilizerPlan } from '../services/advisorService.js';

export function createSeedsRouter(db) {
  const router = Router();

  router.post('/seeds/advise', async (req, res, next) => {
    try {
      const {
        farmerId,
        cropName = 'Wheat',
        soilType = 'Alluvial Loam',
        farmSizeAcres = 2,
        season = 'Rabi',
        growthStage = 'Pre-Sowing / Basal',
        savePlan = true,
      } = req.body || {};

      const plan = buildSeedFertilizerPlan({
        cropName,
        soilType,
        farmSizeAcres,
        season,
        growthStage,
      });

      let saved = null;
      if (savePlan && farmerId) {
        saved = await db.createSeedPlan({ farmerId, ...plan });
        await db.createActivity({
          farmerId,
          activityType: 'inputs',
          title: `Seed & Nutrient Plan: ${plan.cropName} (${plan.season})`,
          cropName: plan.cropName,
          notes: `${plan.farmSizeAcres} acres • ${plan.soilType}`,
        });
      }

      res.json({ plan: saved || plan });
    } catch (err) {
      next(err);
    }
  });

  router.get('/seeds/plans/:farmerId', async (req, res, next) => {
    try {
      const plans = await db.listSeedPlans(req.params.farmerId);
      res.json({ plans });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
