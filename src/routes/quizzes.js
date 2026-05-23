import express from 'express';
import Quiz from '../models/Quiz.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get quiz by ID
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        error: 'Quiz not found',
      });
    }

    res.json({
      success: true,
      quiz,
    });
  } catch (error) {
    next(error);
  }
});

// Get quizzes for course
router.get('/course/:courseId', authenticate, async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({
      userId: req.user.userId,
      courseId: req.params.courseId,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      quizzes,
    });
  } catch (error) {
    next(error);
  }
});

// Submit quiz answers
router.post('/:id/submit', authenticate, async (req, res, next) => {
  try {
    const { answers } = req.body; // answers: [{ questionId, selectedOption }]

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        error: 'Quiz not found',
      });
    }

    let score = 0;

    // Check answers and update quiz
    quiz.questions.forEach((question, index) => {
      const answer = answers.find(a => a.questionId === question._id.toString());
      if (answer) {
        question.userAnswer = answer.selectedOption;
        question.isCorrect = answer.selectedOption === question.correctAnswer;
        if (question.isCorrect) {
          score++;
        }
      }
    });

    // Calculate percentage and update attempts
    quiz.score = score;
    quiz.percentage = Math.round((score / quiz.questions.length) * 100);
    quiz.attempts += 1;
    quiz.timeSpent = req.body.timeSpent || 0;

    await quiz.save();

    // Award XP to user based on score
    const xpReward = Math.ceil((quiz.percentage / 100) * 100); // Max 100 XP per quiz
    const user = await User.findById(req.user.userId);
    user.xp += xpReward;

    // Check level up (100 XP per level)
    const newLevel = Math.floor(user.xp / 100) + 1;
    if (newLevel > user.level) {
      user.level = newLevel;
      user.badges.push(`level_${newLevel}`);
    }

    // Check 100% badge
    if (quiz.percentage === 100) {
      if (!user.badges.includes('perfect_score')) {
        user.badges.push('perfect_score');
      }
    }

    await user.save();

    res.json({
      success: true,
      quiz,
      xpAwarded: xpReward,
      userStats: {
        xp: user.xp,
        level: user.level,
        badges: user.badges,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get quiz results history
router.get('/results/:userId', authenticate, async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({
      userId: req.user.userId,
    })
      .select('courseId title score percentage attempts createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      quizzes,
    });
  } catch (error) {
    next(error);
  }
});

// Delete quiz
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const quiz = await Quiz.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        error: 'Quiz not found',
      });
    }

    res.json({
      success: true,
      message: 'Quiz deleted',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
