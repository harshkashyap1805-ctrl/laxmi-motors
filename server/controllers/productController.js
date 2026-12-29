import {
  classifyProductViaPython,
  enrichProductViaPython,
  processImageMetadataViaPython,
  validateProductViaPython,
} from '../services/pythonClient.js';
import {
  createProductRecord,
  deleteProductRecord,
  getProductBySlugOrId,
  getProductFacetMeta,
  listProducts,
  updateProductRecord,
} from '../services/store.js';

function sanitizeNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function normalizeVariants(variants) {
  if (!Array.isArray(variants)) return [];
  return variants
    .filter((v) => v && String(v.packaging || '').trim())
    .map((v) => ({
      packaging: String(v.packaging).trim(),
      sellingPrice: sanitizeNumber(v.sellingPrice),
      mrp: sanitizeNumber(v.mrp),
      stockStatus: ['in_stock', 'low_stock', 'out_of_stock', 'on_order'].includes(v.stockStatus)
        ? v.stockStatus
        : 'in_stock',
      stockQuantity: sanitizeNumber(v.stockQuantity),
    }));
}

function normalizeSpecs(specs) {
  if (!Array.isArray(specs)) return [];
  return specs
    .filter((s) => s && String(s.label || '').trim() && String(s.value || '').trim())
    .map((s) => ({
      label: String(s.label).trim(),
      value: String(s.value).trim(),
    }));
}

export async function getProducts(req, res, next) {
  try {
    const items = await listProducts(req.query);
    const meta = await getProductFacetMeta();
    res.json({ products: items, meta });
  } catch (err) {
    next(err);
  }
}

export async function getProductDetail(req, res, next) {
  try {
    const product = await getProductBySlugOrId(req.params.slugOrId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const body = req.body || {};
    const payload = {
      name: String(body.name || '').trim(),
      brand: String(body.brand || 'Balmerol').trim(),
      category: body.category,
      viscosityGrade: String(body.viscosityGrade || '').trim(),
      description: String(body.description || '').trim(),
      images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
      imageSource: ['official', 'owner_upload', 'pending'].includes(body.imageSource)
        ? body.imageSource
        : body.images?.length
        ? 'owner_upload'
        : 'pending',
      imageCaption: String(body.imageCaption || '').trim(),
      variants: normalizeVariants(body.variants),
      sellingPrice: sanitizeNumber(body.sellingPrice),
      mrp: sanitizeNumber(body.mrp),
      specifications: normalizeSpecs(body.specifications),
      applications: Array.isArray(body.applications)
        ? body.applications.map((a) => String(a).trim()).filter(Boolean)
        : [],
      manufacturer: String(body.manufacturer || 'Balmer Lawrie & Co. Ltd.').trim(),
      sourceUrl: String(body.sourceUrl || '').trim(),
      verificationStatus: ['verified', 'pending_review', 'unverified'].includes(body.verificationStatus)
        ? body.verificationStatus
        : 'pending_review',
      availability: ['in_stock', 'low_stock', 'out_of_stock', 'on_order'].includes(body.availability)
        ? body.availability
        : 'in_stock',
      featured: Boolean(body.featured),
      tags: Array.isArray(body.tags) ? body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean) : [],
    };
    const product = await createProductRecord(payload);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const body = req.body || {};
    const updates = {};
    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.brand !== undefined) updates.brand = String(body.brand).trim();
    if (body.category !== undefined) updates.category = body.category;
    if (body.viscosityGrade !== undefined) updates.viscosityGrade = String(body.viscosityGrade).trim();
    if (body.description !== undefined) updates.description = String(body.description).trim();
    if (body.images !== undefined && Array.isArray(body.images)) updates.images = body.images.filter(Boolean);
    if (body.imageSource !== undefined) updates.imageSource = body.imageSource;
    if (body.imageCaption !== undefined) updates.imageCaption = String(body.imageCaption).trim();
    if (body.variants !== undefined) updates.variants = normalizeVariants(body.variants);
    if (body.sellingPrice !== undefined) updates.sellingPrice = sanitizeNumber(body.sellingPrice);
    if (body.mrp !== undefined) updates.mrp = sanitizeNumber(body.mrp);
    if (body.specifications !== undefined) updates.specifications = normalizeSpecs(body.specifications);
    if (body.applications !== undefined && Array.isArray(body.applications)) {
      updates.applications = body.applications.map((a) => String(a).trim()).filter(Boolean);
    }
    if (body.manufacturer !== undefined) updates.manufacturer = String(body.manufacturer).trim();
    if (body.sourceUrl !== undefined) updates.sourceUrl = String(body.sourceUrl).trim();
    if (body.verificationStatus !== undefined) updates.verificationStatus = body.verificationStatus;
    if (body.availability !== undefined) updates.availability = body.availability;
    if (body.featured !== undefined) updates.featured = Boolean(body.featured);
    if (body.tags !== undefined && Array.isArray(body.tags)) {
      updates.tags = body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
    }

    const updated = await updateProductRecord(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
}

export async function removeProduct(req, res, next) {
  try {
    const deleted = await deleteProductRecord(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ deleted: true, id: deleted._id });
  } catch (err) {
    next(err);
  }
}

export async function uploadProductImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }
    const url = `/uploads/products/${req.file.filename}`;
    let imageMeta = null;
    try {
      imageMeta = await processImageMetadataViaPython({
        filename: req.file.filename,
        relative_path: `products/${req.file.filename}`,
        mime_type: req.file.mimetype,
        size_bytes: req.file.size,
      });
    } catch {
      imageMeta = { note: 'Python metadata service unavailable; image saved successfully.' };
    }
    res.status(201).json({ url, imageMeta });
  } catch (err) {
    next(err);
  }
}

export async function enrichProduct(req, res) {
  try {
    const result = await enrichProductViaPython(req.body);
    res.json({ enriched: result });
  } catch (err) {
    res.status(502).json({
      error: 'Python enrichment service is currently unreachable.',
      detail: err.message,
    });
  }
}

export async function validateProductImport(req, res) {
  try {
    const result = await validateProductViaPython(req.body);
    res.json({ validation: result });
  } catch (err) {
    res.status(502).json({
      error: 'Python validation service is currently unreachable.',
      detail: err.message,
    });
  }
}

export async function classifyProduct(req, res) {
  try {
    const result = await classifyProductViaPython(req.body);
    res.json({ classification: result });
  } catch (err) {
    res.status(502).json({
      error: 'Python classification service is currently unreachable.',
      detail: err.message,
    });
  }
}
