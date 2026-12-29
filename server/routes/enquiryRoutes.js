import { Router } from 'express';
import { body } from 'express-validator';
import {
  getEnquiries,
  removeEnquiry,
  submitEnquiry,
  updateEnquiry,
} from '../controllers/enquiryController.js';
import { requireAdmin } from '../middleware/auth.js';
import { enquiryLimiter } from '../middleware/rateLimit.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  enquiryLimiter,
  [
    body('customerName').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Please enter your name'),
    body('phone').isString().trim().isLength({ min: 7, max: 25 }).withMessage('Please enter a valid phone number'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Please enter a valid email'),
    body('message').optional().isString().isLength({ max: 1500 }),
  ],
  handleValidation,
  submitEnquiry
);

router.get('/', requireAdmin, getEnquiries);
router.patch(
  '/:id',
  requireAdmin,
  [body('status').optional().isIn(['new', 'contacted', 'quoted', 'closed'])],
  handleValidation,
  updateEnquiry
);
router.delete('/:id', requireAdmin, removeEnquiry);

export default router;
