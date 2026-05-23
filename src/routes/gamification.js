import express from 'express';
import User from '../models/User.js';
import Quiz from '../models/Quiz.js';
import ChatMessage from '../models/ChatMessage.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get user stats
router.get('/stats', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Get quiz stats
    const quizzes = await Quiz.find({ userId: req.user.userId });
    const avgScore = quizzes.length > 0
      ? Math.round(quizzes.reduce((sum, q) => sum + q.percentage, 0) / quizzes.length)
      : 0;

    // Get chat messages count
    const chatMessages = await ChatMessage.countDocuments({
      userId: req.user.userId,
      role: 'user',
    });

    // Calculate study hours from chat (rough estimate: 1 message ≈ 5 min)
    const studyHoursChat = Math.round((chatMessages * 5) / 60);

    res.json({
      success: true,
      stats: {
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        badges: user.badges,
        averageQuizScore: avgScore,
        quizzesCompleted: quizzes.length,
        chatMessagesCount: chatMessages,
        studyHours: studyHoursChat,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get leaderboard
router.get('/leaderboard', authenticate, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const topUsers = await User.find()
      .select('firstName lastName level xp badges')
      .sort({ xp: -1 })
      .limit(limit);

    res.json({
      success: true,
      leaderboard: topUsers,
    });
  } catch (error) {
    next(error);
  }
});

// Get quiz performance over time
router.get('/performance/quizzes', authenticate, async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user.userId })
      .select('createdAt percentage title')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      performance: quizzes,
    });
  } catch (error) {
    next(error);
  }
});

// Get study progress
router.get('/progress', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);

    // XP to next level
    const currentLevelXP = (user.level - 1) * 100;
    const nextLevelXP = user.level * 100;
    const xpInCurrentLevel = user.xp - currentLevelXP;
    const xpToNextLevel = nextLevelXP - user.xp;
    const progressPercentage = Math.round((xpInCurrentLevel / 100) * 100);

    res.json({
      success: true,
      progress: {
        level: user.level,
        xp: user.xp,
        xpToNextLevel,
        progressPercentage,
        nextMilestone: nextLevelXP,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Manually update streak (called daily)
router.post('/update-streak', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    const lastActivity = user.lastActivityDate;
    const today = new Date().toDateString();

    // If user was active today, no update needed
    if (lastActivity && lastActivity.toDateString() === today) {
      return res.json({
        success: true,
        streak: user.streak,
        message: 'Already counted today',
      });
    }

    // Check if last activity was yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (lastActivity && lastActivity.toDateString() === yesterday.toDateString()) {
      user.streak += 1;
    } else {
      user.streak = 1;
    }

    user.lastActivityDate = new Date();

    // Award streak badges
    if (user.streak === 7) {
      if (!user.badges.includes('week_streak')) {
        user.badges.push('week_streak');
      }
    } else if (user.streak === 30) {
      if (!user.badges.includes('month_streak')) {
        user.badges.push('month_streak');
      }
    }

    await user.save();

    res.json({
      success: true,
      streak: user.streak,
      badges: user.badges,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
