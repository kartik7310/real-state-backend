import express from 'express';
import { registerUser, getUserProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', registerUser);
router.get('/profile', protect, getUserProfile);

export default router;
