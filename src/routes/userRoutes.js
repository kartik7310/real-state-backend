import express from 'express';
import { registerUser, loginUser, getUserProfile } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { UserRole } from '../models/user.model.js';

const router = express.Router();

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);

// Admin only route example
router.get('/admin-data', protect, authorize(UserRole.ADMIN), (req, res) => {
  res.json({ message: 'Welcome Admin, this is sensitive data.' });
});

export default router;
