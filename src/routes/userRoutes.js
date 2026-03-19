import express from 'express';
import {
  registerUser,
  loginUser,
  getUserProfile,
  getPendingUsers,
  approveUser,
  rejectUser
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { UserRole } from '../models/user.model.js';

const router = express.Router();

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);

// Admin only routes
router.get('/admin-data', protect, authorize(UserRole.SUPER_ADMIN), (req, res) => {
  res.json({ message: 'Welcome Admin, this is sensitive data.' });
});

router.get('/admin/pending', protect, authorize(UserRole.SUPER_ADMIN), getPendingUsers);
router.put('/admin/approve/:id', protect, authorize(UserRole.SUPER_ADMIN), approveUser);
router.put('/admin/reject/:id', protect, authorize(UserRole.SUPER_ADMIN), rejectUser);

export default router;


