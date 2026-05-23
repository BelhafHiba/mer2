import express from 'express';
import { AuthService } from '../services/AuthService.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Signup
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, schoolName, grade, field } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    const result = await AuthService.signup(email, password, firstName, lastName, schoolName, grade, field);

    res.status(201).json({
      success: true,
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    const result = await AuthService.login(email, password);

    res.json({
      success: true,
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
});

// Get profile
router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const user = await AuthService.getProfile(req.user.userId);
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
});

// Update profile
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { firstName, lastName, schoolName, grade, field, profileImage } = req.body;

    const user = await AuthService.updateProfile(req.user.userId, {
      firstName,
      lastName,
      schoolName,
      grade,
      field,
      profileImage,
    });

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
