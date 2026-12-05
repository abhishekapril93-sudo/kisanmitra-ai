import { Router } from 'express';
import { chatWithAssistant } from '../services/geminiService.js';

export function createChatRouter(db) {
  const router = Router();

  router.get('/chat/:farmerId', async (req, res, next) => {
    try {
      const messages = await db.listChatMessages(req.params.farmerId);
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  });

  router.post('/chat', async (req, res, next) => {
    try {
      const { farmerId, message, language = 'en' } = req.body || {};
      if (!message || !String(message).trim()) {
        return res.status(400).json({ error: 'Please enter a farming question.' });
      }

      const farmer = farmerId ? await db.getFarmerById(farmerId) : await db.getDemoFarmer();
      const history = farmer ? await db.listChatMessages(farmer.id) : [];

      if (farmer) {
        await db.createChatMessage({
          farmerId: farmer.id,
          role: 'user',
          content: String(message).trim(),
          mode: 'user',
        });
      }

      const result = await chatWithAssistant({
        message: String(message).trim(),
        farmer,
        history,
        language: language === 'hi' ? 'hi' : farmer?.preferredLanguage || 'en',
      });

      let savedAssistantMsg = null;
      if (farmer) {
        savedAssistantMsg = await db.createChatMessage({
          farmerId: farmer.id,
          role: 'assistant',
          content: result.reply,
          mode: result.mode,
        });
      }

      res.json({
        reply: result.reply,
        mode: result.mode,
        modeLabel: result.modeLabel,
        message: savedAssistantMsg,
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
