import { Router } from 'express';
import { analyzeCropImage } from '../services/geminiService.js';

export function createCropDoctorRouter(db) {
  const router = Router();

  router.post('/crop-doctor/analyze', async (req, res, next) => {
    try {
      const {
        farmerId,
        cropName = 'Paddy',
        imageBase64 = '',
        mimeType = 'image/jpeg',
        sampleId = '',
        imageLabel = '',
        notes = '',
        saveReport = true,
      } = req.body || {};

      if (!imageBase64 && !sampleId) {
        return res.status(400).json({ error: 'Please upload a leaf photo or select a sample leaf image.' });
      }

      const analysis = await analyzeCropImage({
        imageBase64,
        mimeType,
        cropName,
        sampleId,
        imageLabel,
        notes,
      });

      let saved = null;
      if (saveReport && farmerId) {
        saved = await db.createReport({
          farmerId,
          ...analysis,
          notes,
        });
        await db.createActivity({
          farmerId,
          activityType: 'crop-doctor',
          title: `AI Crop Check: ${analysis.diseaseName}`,
          cropName: analysis.cropName,
          notes: `Confidence ${Math.round(analysis.confidence * 100)}% (${analysis.mode})`,
        });
      }

      res.json({ analysis: saved || analysis });
    } catch (err) {
      next(err);
    }
  });

  router.get('/crop-doctor/reports/:farmerId', async (req, res, next) => {
    try {
      const reports = await db.listReports(req.params.farmerId);
      res.json({ reports });
    } catch (err) {
      next(err);
    }
  });

  router.post('/crop-doctor/reports', async (req, res, next) => {
    try {
      const payload = req.body || {};
      if (!payload.farmerId || !payload.diseaseName) {
        return res.status(400).json({ error: 'farmerId and diseaseName are required.' });
      }
      const report = await db.createReport(payload);
      res.status(201).json({ report });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/crop-doctor/reports/:farmerId/:reportId', async (req, res, next) => {
    try {
      const deleted = await db.deleteReport(req.params.farmerId, req.params.reportId);
      res.json({ deleted });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
