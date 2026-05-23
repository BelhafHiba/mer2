import express from 'express';
import Course from '../models/Course.js';
import Quiz from '../models/Quiz.js';
import { AIService } from '../services/AIService.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all courses for user
router.get('/', authenticate, async (req, res, next) => {
  try {
    const courses = await Course.find({ userId: req.user.userId })
      .populate('quizzes')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      courses,
    });
  } catch (error) {
    next(error);
  }
});

// Get single course
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    }).populate('quizzes');

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found',
      });
    }

    res.json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
});

// Create course
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { title, module, description, fileUrl, fileName, fileType, coverImage, tags } = req.body;

    if (!title || !module) {
      return res.status(400).json({
        success: false,
        error: 'Title and module are required',
      });
    }

    const course = new Course({
      userId: req.user.userId,
      title,
      module,
      description,
      fileUrl,
      fileName,
      fileType,
      coverImage,
      tags,
    });

    await course.save();

    res.status(201).json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
});

// Generate AI summary for course
router.post('/:id/generate-summary', authenticate, async (req, res, next) => {
  try {
    const { courseContent } = req.body;

    if (!courseContent) {
      return res.status(400).json({
        success: false,
        error: 'Course content is required',
      });
    }

    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found',
      });
    }

    // Generate summary
    const summary = await AIService.generateCourseSummary(courseContent);

    // Update course
    course.aiSummary = summary;
    course.summaryGeneratedAt = new Date();
    await course.save();

    res.json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
});

// Generate AI quiz for course
router.post('/:id/generate-quiz', authenticate, async (req, res, next) => {
  try {
    const { courseContent, count = 5 } = req.body;

    if (!courseContent) {
      return res.status(400).json({
        success: false,
        error: 'Course content is required',
      });
    }

    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found',
      });
    }

    // Generate quiz questions
    const questions = await AIService.generateQuizQuestions(courseContent, count);

    // Create quiz
    const quiz = new Quiz({
      userId: req.user.userId,
      courseId: req.params.id,
      title: `Quiz - ${course.title}`,
      questions: questions.map(q => ({
        _id: new (require('mongoose')).Types.ObjectId(),
        ...q,
      })),
      maxScore: questions.length,
      aiGenerated: true,
    });

    await quiz.save();

    // Add quiz to course
    course.quizzes.push(quiz._id);
    await course.save();

    res.status(201).json({
      success: true,
      quiz,
    });
  } catch (error) {
    next(error);
  }
});

// Delete course
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const course = await Course.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found',
      });
    }

    // Delete associated quizzes
    await Quiz.deleteMany({ _id: { $in: course.quizzes } });

    res.json({
      success: true,
      message: 'Course deleted',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
