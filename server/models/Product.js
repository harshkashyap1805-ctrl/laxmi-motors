import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    packaging: { type: String, required: true, trim: true },
    sellingPrice: { type: Number, default: null, min: 0 },
    mrp: { type: Number, default: null, min: 0 },
    stockStatus: {
      type: String,
      enum: ['in_stock', 'low_stock', 'out_of_stock', 'on_order'],
      default: 'in_stock',
    },
    stockQuantity: { type: Number, default: null, min: 0 },
  },
  { _id: false }
);

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, default: 'Balmerol', trim: true },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    category: {
      type: String,
      required: true,
      enum: [
        'Engine Oils',
        'Gear Oils',
        'Hydraulic Oils',
        'Transmission Oils',
        'Automotive Lubricants',
        'Industrial Lubricants',
        'Greases',
        'Coolants',
        'Other Verified Products',
      ],
    },
    viscosityGrade: { type: String, default: '', trim: true },
    images: { type: [String], default: [] },
    imageSource: {
      type: String,
      enum: ['official', 'owner_upload', 'pending'],
      default: 'owner_upload',
    },
    imageCaption: { type: String, default: '', trim: true },
    variants: { type: [variantSchema], default: [] },
    sellingPrice: { type: Number, default: null, min: 0 },
    mrp: { type: Number, default: null, min: 0 },
    specifications: { type: [specificationSchema], default: [] },
    applications: { type: [String], default: [] },
    manufacturer: { type: String, default: 'Balmer Lawrie & Co. Ltd.' },
    sourceUrl: { type: String, default: '', trim: true },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pending_review', 'unverified'],
      default: 'pending_review',
    },
    availability: {
      type: String,
      enum: ['in_stock', 'low_stock', 'out_of_stock', 'on_order'],
      default: 'in_stock',
    },
    featured: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', category: 'text', viscosityGrade: 'text', tags: 'text' });
productSchema.index({ category: 1, availability: 1 });
productSchema.index({ sellingPrice: 1 });

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
