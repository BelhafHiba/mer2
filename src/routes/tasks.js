import express from 'express';
import Task from '../models/Task.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all tasks for user
router.get('/', authenticate, async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user.userId }).sort({ date: 1 });
    res.json({
      success: true,
      tasks,
    });
  } catch (error) {
    next(error);
  }
});

// Get tasks for specific date
router.get('/date/:date', authenticate, async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    const tasks = await Task.find({
      userId: req.user.userId,
      date: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999)),
      },
    });
    res.json({
      success: true,
      tasks,
    });
  } catch (error) {
    next(error);
  }
});

// Get tasks for specific month
router.get('/month/:month', authenticate, async (req, res, next) => {
  try {
    const tasks = await Task.find({
      userId: req.user.userId,
      month: req.params.month,
    }).sort({ date: 1 });

    res.json({
      success: true,
      tasks,
    });
  } catch (error) {
    next(error);
  }
});

// Create task
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { title, description, day, month, date, time, priority } = req.body;

    if (!title || !day || !month || !date) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    const task = new Task({
      userId: req.user.userId,
      title,
      description,
      day,
      month,
      date: new Date(date),
      time,
      priority,
    });

    await task.save();

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
});

// Update task
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      req.body,
      { new: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found',
      });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
});

// Mark task as completed
router.patch('/:id/complete', authenticate, async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { completed: true },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found',
      });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
});

// Delete task
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found',
      });
    }

    res.json({
      success: true,
      message: 'Task deleted',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
