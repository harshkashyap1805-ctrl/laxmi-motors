import { Router } from 'express';
import { body } from 'express-validator';
import {
  classifyProduct,
  createProduct,
  enrichProduct,
  getProductDetail,
  getProducts,
  removeProduct,
  updateProduct,
  uploadProductImage,
  validateProductImport,
} from '../controllers/productController.js';
import { requireAdmin } from '../middleware/auth.js';
import { createImageUploader } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
const upload = createImageUploader('products');

const validCategories = [
  'Engine Oils',
  'Gear Oils',
  'Hydraulic Oils',
  'Transmission Oils',
  'Automotive Lubricants',
  'Industrial Lubricants',
  'Greases',
  'Coolants',
  'Other Verified Products',
];

// Public catalogue endpoints
router.get('/', getProducts);
router.get('/:slugOrId', getProductDetail);

// Protected admin endpoints
router.post(
  '/',
  requireAdmin,
  [
    body('name').isString().trim().isLength({ min: 2, max: 160 }).withMessage('Product name is required'),
    body('category').isIn(validCategories).withMessage('Select a valid product category'),
  ],
  handleValidation,
  createProduct
);

router.put('/:id', requireAdmin, updateProduct);
router.delete('/:id', requireAdmin, removeProduct);
router.post('/upload-image', requireAdmin, upload.single('image'), uploadProductImage);

// Python microservice integration endpoints (admin only)
router.post('/python/enrich', requireAdmin, enrichProduct);
router.post('/python/validate', requireAdmin, validateProductImport);
router.post('/python/classify', requireAdmin, classifyProduct);

export default router;
