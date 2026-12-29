import mongoose from 'mongoose';

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true },
    section: {
      type: String,
      enum: ['Shop Exterior', 'Shop Interior', 'Product Inventory', 'Balmerol Stock', 'Distributor Certificate'],
      default: 'Balmerol Stock',
    },
    featuredInHero: { type: Boolean, default: false },
  },
  { _id: true }
);

const businessSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'primary' },
    businessName: { type: String, default: 'LAXMI MOTORS', trim: true },
    brand: { type: String, default: 'Balmerol Lubricants', trim: true },
    tagline: { type: String, default: 'Power Your Drive. Protect Your Engine.', trim: true },
    contactNumber: { type: String, default: '+91 6299-204326', trim: true },
    whatsappNumber: { type: String, default: '+91 94316-20842', trim: true },
    address: { type: String, default: 'Muzaffarpur, Bihar, India', trim: true },
    streetAddressPlaceholder: {
      type: String,
      default: 'Full street address to be updated by owner in Admin Dashboard',
      trim: true,
    },
    openingHours: {
      type: String,
      default: 'Opening hours to be updated by owner (Contact us to confirm)',
      trim: true,
    },
    mapEmbedUrl: { type: String, default: '', trim: true },
    certificate: {
      title: { type: String, default: 'Authorised Automotive Distributor Certificate' },
      issuer: { type: String, default: 'Balmer Lawrie & Co. Ltd. (A Government of India Enterprise)' },
      recipient: { type: String, default: 'LAXMI MOTORS, MUZAFFARPUR, BIHAR' },
      designation: { type: String, default: 'Authorised Automotive Distributor for Balmerol Lubricants' },
      validFrom: { type: String, default: '1st April 2026' },
      validTo: { type: String, default: '31st March 2027' },
      signatory: { type: String, default: 'Raj Maitee, Chief Operating Officer (SBU : Greases & Lubricants)' },
      imageUrl: { type: String, default: '/uploads/certificate/distributor-certificate.jpg' },
    },
    galleryImages: { type: [galleryItemSchema], default: [] },
  },
  { timestamps: true }
);

export const BusinessSettings =
  mongoose.models.BusinessSettings || mongoose.model('BusinessSettings', businessSettingsSchema);
