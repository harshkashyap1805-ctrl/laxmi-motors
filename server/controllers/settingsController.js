import {
  addGalleryItemRecord,
  getSettingsRecord,
  removeGalleryItemRecord,
  updateSettingsRecord,
} from '../services/store.js';

export async function getSettings(_req, res, next) {
  try {
    const settings = await getSettingsRecord();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const body = req.body || {};
    const updates = {};
    const allowedFields = [
      'businessName',
      'brand',
      'tagline',
      'contactNumber',
      'whatsappNumber',
      'address',
      'streetAddressPlaceholder',
      'openingHours',
      'mapEmbedUrl',
      'certificate',
    ];
    for (const key of allowedFields) {
      if (body[key] !== undefined) updates[key] = body[key];
    }
    const settings = await updateSettingsRecord(updates);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

export async function uploadGalleryImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded.' });
    }
    const item = {
      url: `/uploads/shop/${req.file.filename}`,
      title: String(req.body.title || 'Laxmi Motors Photo').trim(),
      caption: String(req.body.caption || '').trim(),
      section: req.body.section || 'Balmerol Stock',
      featuredInHero: req.body.featuredInHero === 'true' || req.body.featuredInHero === true,
    };
    const settings = await addGalleryItemRecord(item);
    res.status(201).json({ settings, uploaded: item });
  } catch (err) {
    next(err);
  }
}

export async function deleteGalleryImage(req, res, next) {
  try {
    const settings = await removeGalleryItemRecord(req.params.itemId);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

export async function uploadCertificateImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No certificate image uploaded.' });
    }
    const current = await getSettingsRecord();
    const url = `/uploads/certificate/${req.file.filename}`;
    const settings = await updateSettingsRecord({
      certificate: {
        ...current.certificate,
        imageUrl: url,
      },
    });
    res.status(201).json({ settings, url });
  } catch (err) {
    next(err);
  }
}
