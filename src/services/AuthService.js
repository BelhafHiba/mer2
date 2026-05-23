import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

export class AuthService {
  static async signup(email, password, firstName, lastName, schoolName, grade, field) {
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Create new user
    const user = new User({
      email,
      password,
      firstName,
      lastName,
      schoolName,
      grade,
      field,
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.email);

    return {
      user: user.toJSON(),
      token,
    };
  }

  static async login(email, password) {
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error('User not found');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Update last activity
    user.lastActivityDate = new Date();
    await user.save();

    const token = generateToken(user._id, user.email);

    return {
      user: user.toJSON(),
      token,
    };
  }

  static async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user.toJSON();
  }

  static async updateProfile(userId, data) {
    const user = await User.findByIdAndUpdate(userId, data, { new: true });
    if (!user) {
      throw new Error('User not found');
    }
    return user.toJSON();
  }
}
