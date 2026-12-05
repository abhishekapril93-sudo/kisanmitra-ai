import { Router } from 'express';

export function createContactRouter(db) {
  const router = Router();

  router.post('/contact', async (req, res, next) => {
    try {
      const { name, contact, district = '', message } = req.body || {};
      if (!name || !contact || !message) {
        return res.status(400).json({ error: 'Name, contact details, and message are required.' });
      }
      const saved = await db.createContactMessage({
        name: String(name).trim(),
        contact: String(contact).trim(),
        district: String(district).trim(),
        message: String(message).trim(),
      });
      res.status(201).json({
        saved,
        confirmation: 'Thank you. Your inquiry has been recorded by KisanMitra AI support.',
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
