import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import slugify from 'slugify';
import { getDbMode } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { BusinessSettings } from '../models/BusinessSettings.js';
import { Enquiry } from '../models/Enquiry.js';
import { Product } from '../models/Product.js';
import { INITIAL_BUSINESS_SETTINGS, INITIAL_PRODUCTS } from './seedData.js';

// Dev-only in-memory store used strictly when MONGODB_URI is not configured/reachable in non-production.
const mem = {
  products: [],
  admins: [],
  enquiries: [],
  settings: null,
};

function makeId() {
  return crypto.randomBytes(12).toString('hex');
}

function nowIso() {
  return new Date().toISOString();
}

function isMongo() {
  return getDbMode() === 'mongodb';
}

export function createSlug(name) {
  return slugify(name || 'product', { lower: true, strict: true, trim: true });
}

export async function initializeData() {
  const defaultAdminPassword = env.ADMIN_PASSWORD || 'Laxmi@2026!';
  const passwordHash = await bcrypt.hash(defaultAdminPassword, 12);

  if (isMongo()) {
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany(INITIAL_PRODUCTS);
      console.log(`[Seed] Inserted ${INITIAL_PRODUCTS.length} verified Balmerol products into MongoDB.`);
    }

    const existingSettings = await BusinessSettings.findOne({ key: 'primary' });
    if (!existingSettings) {
      await BusinessSettings.create(INITIAL_BUSINESS_SETTINGS);
      console.log('[Seed] Created default Laxmi Motors BusinessSettings in MongoDB.');
    }

    const existingAdmin = await Admin.findOne({ email: env.ADMIN_EMAIL.toLowerCase() });
    if (!existingAdmin) {
      await Admin.create({
        name: env.ADMIN_NAME,
        email: env.ADMIN_EMAIL.toLowerCase(),
        passwordHash,
        role: 'owner',
      });
      console.log(`[Seed] Created initial admin account (${env.ADMIN_EMAIL}) in MongoDB.`);
      if (!env.ADMIN_PASSWORD) {
        console.warn('[Seed] Using default dev ADMIN_PASSWORD. Set ADMIN_PASSWORD in .env for production.');
      }
    }
    return;
  }

  // In-memory fallback initialization
  if (mem.products.length === 0) {
    mem.products = INITIAL_PRODUCTS.map((p) => ({
      _id: makeId(),
      ...p,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }));
  }
  if (!mem.settings) {
    mem.settings = {
      _id: 'primary-settings',
      ...INITIAL_BUSINESS_SETTINGS,
      galleryImages: INITIAL_BUSINESS_SETTINGS.galleryImages.map((g) => ({ _id: makeId(), ...g })),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
  }
  if (mem.admins.length === 0) {
    mem.admins.push({
      _id: makeId(),
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'owner',
      lastLoginAt: null,
      createdAt: nowIso(),
    });
    if (!env.ADMIN_PASSWORD) {
      console.warn('[Seed] Dev fallback admin initialized. Set ADMIN_EMAIL & ADMIN_PASSWORD in .env before deployment.');
    }
  }
}

/* ==================== PRODUCTS ==================== */
function getEffectivePrice(product) {
  if (typeof product.sellingPrice === 'number') return product.sellingPrice;
  const priced = (product.variants || []).map((v) => v.sellingPrice).filter((v) => typeof v === 'number');
  return priced.length ? Math.min(...priced) : null;
}

export async function listProducts(query = {}) {
  const { search = '', category = '', packaging = '', availability = '', sort = 'featured', featured } = query;

  let items;
  if (isMongo()) {
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (availability && availability !== 'All') filter.availability = availability;
    if (featured === 'true') filter.featured = true;
    if (packaging && packaging !== 'All') {
      filter['variants.packaging'] = { $regex: packaging, $options: 'i' };
    }
    if (search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: rx },
        { description: rx },
        { category: rx },
        { viscosityGrade: rx },
        { tags: rx },
        { 'variants.packaging': rx },
      ];
    }
    items = await Product.find(filter).lean();
  } else {
    items = [...mem.products];
    if (category && category !== 'All') items = items.filter((p) => p.category === category);
    if (availability && availability !== 'All') items = items.filter((p) => p.availability === availability);
    if (featured === 'true') items = items.filter((p) => p.featured);
    if (packaging && packaging !== 'All') {
      const pkgLower = packaging.toLowerCase();
      items = items.filter((p) => (p.variants || []).some((v) => v.packaging.toLowerCase().includes(pkgLower)));
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((p) =>
        [
          p.name,
          p.description,
          p.category,
          p.viscosityGrade,
          ...(p.tags || []),
          ...(p.variants || []).map((v) => v.packaging),
        ]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      );
    }
  }

  switch (sort) {
    case 'name_asc':
      items.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name_desc':
      items.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case 'price_asc':
      items.sort((a, b) => {
        const pa = getEffectivePrice(a);
        const pb = getEffectivePrice(b);
        if (pa === null && pb === null) return a.name.localeCompare(b.name);
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      });
      break;
    case 'price_desc':
      items.sort((a, b) => {
        const pa = getEffectivePrice(a);
        const pb = getEffectivePrice(b);
        if (pa === null && pb === null) return a.name.localeCompare(b.name);
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pb - pa;
      });
      break;
    case 'newest':
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    default:
      items.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name));
  }

  return items;
}

export async function getProductBySlugOrId(identifier) {
  if (isMongo()) {
    const bySlug = await Product.findOne({ slug: identifier }).lean();
    if (bySlug) return bySlug;
    if (/^[0-9a-fA-F]{24}$/.test(identifier)) {
      return Product.findById(identifier).lean();
    }
    return null;
  }
  return mem.products.find((p) => p.slug === identifier || p._id === identifier) || null;
}

export async function createProductRecord(data) {
  const baseSlug = createSlug(data.slug || data.name);
  if (isMongo()) {
    let slug = baseSlug;
    let i = 1;
    while (await Product.findOne({ slug })) {
      slug = `${baseSlug}-${i++}`;
    }
    const created = await Product.create({ ...data, slug });
    return created.toObject();
  }
  let slug = baseSlug;
  let i = 1;
  while (mem.products.some((p) => p.slug === slug)) {
    slug = `${baseSlug}-${i++}`;
  }
  const doc = {
    _id: makeId(),
    brand: 'Balmerol',
    manufacturer: 'Balmer Lawrie & Co. Ltd.',
    images: [],
    variants: [],
    specifications: [],
    applications: [],
    tags: [],
    sellingPrice: null,
    mrp: null,
    featured: false,
    imageSource: 'pending',
    verificationStatus: 'pending_review',
    availability: 'in_stock',
    ...data,
    slug,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  mem.products.unshift(doc);
  return doc;
}

export async function updateProductRecord(id, updates) {
  if (isMongo()) {
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    return updated;
  }
  const idx = mem.products.findIndex((p) => p._id === id || p.slug === id);
  if (idx === -1) return null;
  mem.products[idx] = { ...mem.products[idx], ...updates, updatedAt: nowIso() };
  return mem.products[idx];
}

export async function deleteProductRecord(id) {
  if (isMongo()) {
    return Product.findByIdAndDelete(id).lean();
  }
  const idx = mem.products.findIndex((p) => p._id === id || p.slug === id);
  if (idx === -1) return null;
  const [removed] = mem.products.splice(idx, 1);
  return removed;
}

export async function getProductFacetMeta() {
  const all = await listProducts({});
  const categories = [...new Set(all.map((p) => p.category))].sort();
  const packagingSet = new Set();
  for (const p of all) {
    for (const v of p.variants || []) {
      if (v.packaging) packagingSet.add(v.packaging);
    }
  }
  return {
    categories,
    packagingOptions: [...packagingSet].sort(),
    totalProducts: all.length,
    inStockCount: all.filter((p) => p.availability === 'in_stock').length,
  };
}

/* ==================== ADMINS ==================== */
export async function findAdminByEmail(email) {
  const normalized = String(email || '').toLowerCase().trim();
  if (isMongo()) {
    return Admin.findOne({ email: normalized }).lean();
  }
  return mem.admins.find((a) => a.email === normalized) || null;
}

export async function findAdminById(id) {
  if (isMongo()) {
    return Admin.findById(id).select('-passwordHash').lean();
  }
  const admin = mem.admins.find((a) => a._id === id);
  if (!admin) return null;
  const { passwordHash, ...safe } = admin;
  return safe;
}

export async function touchAdminLogin(id) {
  const now = new Date();
  if (isMongo()) {
    await Admin.findByIdAndUpdate(id, { lastLoginAt: now });
    return;
  }
  const admin = mem.admins.find((a) => a._id === id);
  if (admin) admin.lastLoginAt = now.toISOString();
}

/* ==================== ENQUIRIES ==================== */
export async function createEnquiryRecord(data) {
  if (isMongo()) {
    const created = await Enquiry.create(data);
    return created.toObject();
  }
  const doc = {
    _id: makeId(),
    status: 'new',
    notes: '',
    email: '',
    packaging: '',
    message: '',
    productId: null,
    productName: 'General Enquiry',
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  mem.enquiries.unshift(doc);
  return doc;
}

export async function listEnquiries(statusFilter = '') {
  if (isMongo()) {
    const filter = statusFilter && statusFilter !== 'All' ? { status: statusFilter } : {};
    return Enquiry.find(filter).sort({ createdAt: -1 }).lean();
  }
  const items = statusFilter && statusFilter !== 'All'
    ? mem.enquiries.filter((e) => e.status === statusFilter)
    : [...mem.enquiries];
  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function updateEnquiryRecord(id, updates) {
  if (isMongo()) {
    return Enquiry.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  }
  const idx = mem.enquiries.findIndex((e) => e._id === id);
  if (idx === -1) return null;
  mem.enquiries[idx] = { ...mem.enquiries[idx], ...updates, updatedAt: nowIso() };
  return mem.enquiries[idx];
}

export async function deleteEnquiryRecord(id) {
  if (isMongo()) {
    return Enquiry.findByIdAndDelete(id).lean();
  }
  const idx = mem.enquiries.findIndex((e) => e._id === id);
  if (idx === -1) return null;
  const [removed] = mem.enquiries.splice(idx, 1);
  return removed;
}

/* ==================== BUSINESS SETTINGS ==================== */
export async function getSettingsRecord() {
  if (isMongo()) {
    let settings = await BusinessSettings.findOne({ key: 'primary' }).lean();
    if (!settings) {
      const created = await BusinessSettings.create(INITIAL_BUSINESS_SETTINGS);
      settings = created.toObject();
    }
    return settings;
  }
  return mem.settings;
}

export async function updateSettingsRecord(updates) {
  if (isMongo()) {
    return BusinessSettings.findOneAndUpdate(
      { key: 'primary' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    ).lean();
  }
  mem.settings = {
    ...mem.settings,
    ...updates,
    certificate: updates.certificate
      ? { ...mem.settings.certificate, ...updates.certificate }
      : mem.settings.certificate,
    updatedAt: nowIso(),
  };
  return mem.settings;
}

export async function addGalleryItemRecord(item) {
  if (isMongo()) {
    return BusinessSettings.findOneAndUpdate(
      { key: 'primary' },
      { $push: { galleryImages: item } },
      { new: true, upsert: true }
    ).lean();
  }
  mem.settings.galleryImages.push({ _id: makeId(), ...item });
  mem.settings.updatedAt = nowIso();
  return mem.settings;
}

export async function removeGalleryItemRecord(itemId) {
  if (isMongo()) {
    return BusinessSettings.findOneAndUpdate(
      { key: 'primary' },
      { $pull: { galleryImages: { _id: itemId } } },
      { new: true }
    ).lean();
  }
  mem.settings.galleryImages = mem.settings.galleryImages.filter((g) => String(g._id) !== String(itemId));
  mem.settings.updatedAt = nowIso();
  return mem.settings;
}
