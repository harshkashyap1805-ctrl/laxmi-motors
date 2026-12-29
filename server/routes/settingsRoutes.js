import { Router } from 'express';
import {
  deleteGalleryImage,
  getSettings,
  updateSettings,
  uploadCertificateImage,
  uploadGalleryImage,
} from '../controllers/settingsController.js';
import { requireAdmin } from '../middleware/auth.js';
import { createImageUploader } from '../middleware/upload.js';

const router = Router();
const uploadShop = createImageUploader('shop');
const uploadCert = createImageUploader('certificate');

router.get('/', getSettings);
router.put('/', requireAdmin, updateSettings);
router.post('/gallery', requireAdmin, uploadShop.single('image'), uploadGalleryImage);
router.delete('/gallery/:itemId', requireAdmin, deleteGalleryImage);
router.post('/certificate', requireAdmin, uploadCert.single('image'), uploadCertificateImage);

export default router;
