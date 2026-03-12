import logger from '../config/logger.js';
import bcrypt from 'bcryptjs';
import { User } from '../models/user.model.js';
import { generateToken } from '../utils/authUtils.js';
import { signupSchema, loginSchema } from '../utils/validation.js';
import config from '../config/config.js';
import asyncHandler from '../utils/asyncHandler.js';

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: config.env !== 'development',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
};

//   Register a new user
export const registerUser = asyncHandler(async (req, res) => {
  const validation = signupSchema.safeParse(req.body);

  if (!validation.success) {
    throw validation.error;
  }

  const { name, email, password, role } = validation.data;
  if (role === "SUPER_ADMIN") {
    throw new Error("You cannot register as SUPER_ADMIN");
  }
  logger.info(`Signup attempt for email: ${email}`);

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });

  if (user) {
    const token = generateToken({ id: user._id, role: user.role });
    setTokenCookie(res, token);

    logger.info(`User registered: ${email}`);
    res.status(201).json({
      message: "User registered successfully"
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

//  Authenticate user & get token
export const loginUser = asyncHandler(async (req, res) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    throw validation.error;
  }

  const { email, password } = validation.data;

  logger.info(`Login attempt for email: ${email}`);

  const user = await User.findOne({ email }).select('+password');

  if (user && (await bcrypt.compare(password, user.password))) {
    const token = generateToken({ id: user._id, role: user.role });
    setTokenCookie(res, token);

    logger.info(`User logged in: ${email}`);
    res.json({
      message: "User logged in successfully",
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

//   Get user profile
export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});
