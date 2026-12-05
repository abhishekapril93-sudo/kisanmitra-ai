import { Router } from 'express';

export function createHistoryRouter(db) {
  const router = Router();

  router.get('/history/:farmerId', async (req, res, next) => {
    try {
      const { farmerId } = req.params;
      const [activities, savedRecommendations, reports, irrigationLogs, seedPlans] =
        await Promise.all([
          db.listActivities(farmerId),
          db.listSavedRecommendations(farmerId),
          db.listReports(farmerId),
          db.listIrrigationLogs(farmerId),
          db.listSeedPlans(farmerId),
        ]);

      res.json({
        activities,
        savedRecommendations,
        reports,
        irrigationLogs,
        seedPlans,
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/history/activity', async (req, res, next) => {
    try {
      const { farmerId, activityType = 'note', title, cropName = '', notes = '', activityDate } =
        req.body || {};
      if (!farmerId || !title) {
        return res.status(400).json({ error: 'farmerId and title are required.' });
      }
      const activity = await db.createActivity({
        farmerId,
        activityType,
        title: String(title).trim(),
        cropName,
        notes,
        activityDate,
      });
      res.status(201).json({ activity });
    } catch (err) {
      next(err);
    }
  });

  router.post('/history/recommendation', async (req, res, next) => {
    try {
      const { farmerId, category = 'general', title, summary, payload = {} } = req.body || {};
      if (!farmerId || !title || !summary) {
        return res.status(400).json({ error: 'farmerId, title, and summary are required.' });
      }
      const recommendation = await db.createSavedRecommendation({
        farmerId,
        category,
        title,
        summary,
        payload,
      });
      res.status(201).json({ recommendation });
    } catch (err) {
      next(err);
    }
  });

  router.post('/sync', async (req, res, next) => {
    try {
      const { actions = [] } = req.body || {};
      if (!Array.isArray(actions)) {
        return res.status(400).json({ error: 'actions must be an array.' });
      }

      const results = [];
      for (const item of actions) {
        try {
          if (item.type === 'activity' && item.payload?.farmerId && item.payload?.title) {
            const created = await db.createActivity({
              ...item.payload,
              syncedFromOffline: true,
            });
            results.push({ queueId: item.queueId, status: 'synced', data: created });
          } else if (item.type === 'profile' && item.payload?.farmerId) {
            const updated = await db.updateFarmer(item.payload.farmerId, item.payload.patch || {});
            results.push({ queueId: item.queueId, status: 'synced', data: updated });
          } else if (item.type === 'recommendation' && item.payload?.farmerId) {
            const created = await db.createSavedRecommendation(item.payload);
            results.push({ queueId: item.queueId, status: 'synced', data: created });
          } else if (item.type === 'contact' && item.payload?.name && item.payload?.message) {
            const created = await db.createContactMessage(item.payload);
            results.push({ queueId: item.queueId, status: 'synced', data: created });
          } else {
            results.push({ queueId: item.queueId, status: 'skipped', reason: 'Unsupported payload' });
          }
        } catch (err) {
          results.push({ queueId: item.queueId, status: 'failed', reason: err.message });
        }
      }

      res.json({ syncedCount: results.filter((r) => r.status === 'synced').length, results });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
