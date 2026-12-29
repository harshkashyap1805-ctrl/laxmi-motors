import { Router } from 'express';
import { body } from 'express-validator';
import { getCurrentAdmin, loginAdmin } from '../controllers/authController.js';
import { requireAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().isLength({ min: 6 }).withMessage('Password is required'),
  ],
  handleValidation,
  loginAdmin
);

router.get('/me', requireAdmin, getCurrentAdmin);

export default router;
