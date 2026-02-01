import express from 'express';
import {
  register,
  verifyOtp,
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPassword,
} from '../controllers/auth.controller.js';
import { login, googleAuth, countUsers } from '../controllers/auth.controller.js';
import { auth } from '../middlewares/auth.middleware.js';
import { profile, updateProfile } from '../controllers/auth.controller.js';
import { logout } from '../controllers/auth.controller.js';
import { uploadAvatar } from '../middlewares/upload.middleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.post('/password/otp', requestPasswordReset);
router.post('/password/verify-otp', verifyPasswordResetOtp);
router.post('/password/reset', resetPassword);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/count', countUsers);
router.post('/logout', auth, logout);
router.get('/profile', auth, profile);
router.patch('/profile', auth, uploadAvatar.single('avatar'), updateProfile);

export default router;
