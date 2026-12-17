import { Router } from 'express';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { authenticate } from '../middleware/auth.js';
import {
  register,
  login,
  logout,
  me,
  registerValidators,
  loginValidators,
} from '../controllers/auth.js';

const router = Router();

router.post('/register', authRateLimiter, registerValidators, register);
router.post('/login', authRateLimiter, loginValidators, login);
router.post('/logout', logout);
router.get('/me', authenticate, me);

export default router;
