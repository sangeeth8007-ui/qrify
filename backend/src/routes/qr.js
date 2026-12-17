import { Router } from 'express';
import { qrRateLimiter } from '../middleware/rateLimiter.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { generate, history, deleteQr, generateValidators, deleteValidators } from '../controllers/qr.js';

const router = Router();

// Generate – open to guests, but saves to DB if authenticated
router.post('/generate', qrRateLimiter, optionalAuth, generateValidators, generate);

// History – authenticated only
router.get('/history', authenticate, history);

// Delete – authenticated only
router.delete('/:id', authenticate, deleteValidators, deleteQr);

export default router;
