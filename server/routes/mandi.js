import { Router } from 'express';
import { getMandiPrices } from '../services/mandiService.js';

export function createMandiRouter() {
  const router = Router();

  router.get('/mandi/prices', async (req, res, next) => {
    try {
      const { crop = '', district = '' } = req.query;
      const result = await getMandiPrices({
        crop: String(crop),
        district: String(district),
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
