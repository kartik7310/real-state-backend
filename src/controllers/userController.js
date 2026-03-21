import logger from '../config/logger.js';
import bcrypt from 'bcryptjs';
import { User, UserStatus } from '../models/user.model.js';
import { generateToken } from '../utils/authUtils.js';
import { signupSchema, loginSchema } from '../utils/validation.js';
import config from '../config/config.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  notifyAdminNewUser,
  notifyUserApproval,
  notifyUserRejection
} from '../utils/emailUtils.js';

const setTokenCookie = (res, token) => {
  const isProduction = config.env === "production";

  res.cookie("token", token, {
    httpOnly: true,
    path: "/",
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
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

  // Set approval status: Builders and Sellers require admin approval
  const status = role === "BUYER" ? UserStatus.APPROVED : UserStatus.PENDING;

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
    status,
  });

  if (user) {
    if (status === UserStatus.APPROVED) {
      const token = generateToken({ id: user._id, role: user.role });
      setTokenCookie(res, token);
      logger.info(`User registered and logged in: ${email}`);
      res.status(201).json({
        message: "User registered successfully",
        token,
        user: { _id: user._id, name: user.name, email: user.email, role: user.role }
      });
    } else {
      logger.info(`User registered, pending approval: ${email}`);
      // Notify Admin
      notifyAdminNewUser(user);
      res.status(201).json({
        message: "Registration successful. Your account is pending admin approval."
      });
    }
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
    // Admin and Buyers don't need approval (Buyers are auto-approved on registration, Admin skips check)
    if (user.role !== "SUPER_ADMIN" && user.status !== UserStatus.APPROVED) {
      if (user.status === UserStatus.REJECTED) {
        res.status(403);
        throw new Error('Your account application has been rejected');
      }
      res.status(403);
      throw new Error('Your account is pending admin approval');
    }

    const token = generateToken({ id: user._id, role: user.role });
    setTokenCookie(res, token);

    logger.info(`User logged in: ${email}`);
    res.json({
      message: "User logged in successfully",
      token,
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

// Admin: Get all users pending approval
export const getPendingUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ status: UserStatus.PENDING });
  res.json(users);
});

// Admin: Approve a user
export const approveUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById({
    _id: id,
    status: UserStatus.PENDING
  });

  if (user && user.status === UserStatus.APPROVED) {
    logger.info(`User already approved: ${user.email}`);
    res.json({ message: 'User already approved' });
  }
  else if (user) {
    user.status = UserStatus.APPROVED;
    await user.save();

    logger.info(`User approved: ${user.email}`);
    // Notify User
    notifyUserApproval(user);
    res.json({ message: 'User approved successfully' });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// Admin: Reject a user (delete their account or mark as rejected)
export const rejectUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById({
    _id: id,
    status: UserStatus.PENDING
  });

  if (user && user.status === UserStatus.REJECTED) {
    logger.info(`User already rejected: ${user.email}`);
    res.json({ message: 'User already rejected' });
  }
  else if (user) {
    user.status = UserStatus.REJECTED;
    await user.save();

    logger.info(`User rejected: ${user.email}`);
    // Notify User
    notifyUserRejection(user.email, user.name);
    res.json({ message: 'User rejected successfully' });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

