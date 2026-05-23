import express from 'express';
import ChatMessage from '../models/ChatMessage.js';
import { AIService } from '../services/AIService.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Send message to AI
router.post('/message', authenticate, async (req, res, next) => {
  try {
    const { message, language = 'fr' } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Message cannot be empty',
      });
    }

    const response = await AIService.chat(req.user.userId, message, language);

    res.json({
      success: true,
      response,
    });
  } catch (error) {
    next(error);
  }
});

// Get chat history
router.get('/history', authenticate, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const messages = await ChatMessage.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({
      success: true,
      messages: messages.reverse(),
    });
  } catch (error) {
    next(error);
  }
});

// Clear chat history
router.delete('/history', authenticate, async (req, res, next) => {
  try {
    await ChatMessage.deleteMany({ userId: req.user.userId });

    res.json({
      success: true,
      message: 'Chat history cleared',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
