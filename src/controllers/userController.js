import logger from '../config/logger.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/authUtils.js';

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  
  logger.info(`Register attempt for email: ${email}`);
  
  // Example logic (no DB connected yet)
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please add all fields');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  res.status(201).json({
    _id: 'sample_id_123',
    name,
    email,
    token: generateToken('sample_id_123'),
  });
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  res.json({
    message: 'User profile fetched',
    user: req.user
  });
};
