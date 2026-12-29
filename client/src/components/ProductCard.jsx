import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Image as ImageIcon, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { availabilityMeta, buildWhatsAppUrl, getDisplayPrice } from '../services/whatsapp';

export default function ProductCard({ product, index = 0 }) {
  const { settings } = useStore();
  const primaryVariant = product.variants?.[0] || null;
  const packagingLabel =
    product.variants?.length > 1
      ? product.variants.map((v) => v.packaging).join(' • ')
      : primaryVariant?.packaging || 'Confirm Pack Size';

  const price = getDisplayPrice(product, primaryVariant);
  const avail = availabilityMeta(product.availability);
  const imageUrl = product.images?.[0] || '';
  const fullName = `${product.brand || 'Balmerol'} ${product.name}`.trim();

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: fullName,
    packaging: packagingLabel,
    priceLabel: price.formattedSelling,
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col rounded-2xl bg-white border border-forest/10 overflow-hidden shadow-card hover:shadow-luxury hover:border-gold/45 transition-all duration-500"
    >
      {/* Product Image */}
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] bg-forest/5 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={fullName}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-forest/45 bg-gradient-to-br from-ivory to-forest/5">
            <ImageIcon className="h-10 w-10" />
            <span className="text-[11px] font-grotesk uppercase tracking-[0.16em]">Image Pending</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/65 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Status Pill */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-grotesk font-semibold uppercase tracking-[0.12em] backdrop-blur-md bg-white/90 ${avail.className}`}>
            {avail.label}
          </span>
        </div>

        {/* Verified badge */}
        {product.verificationStatus === 'verified' && (
          <span
            title="Verified against Balmerol manufacturer information"
            className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-forest/90 text-gold border border-gold/40 px-2.5 py-1 text-[10px] font-grotesk uppercase tracking-[0.12em] backdrop-blur-sm"
          >
            <CheckCircle2 className="h-3 w-3" />
            Verified
          </span>
        )}

        {/* Source notice */}
        {product.imageSource === 'owner_upload' && (
          <span className="absolute bottom-3 left-3 rounded-md bg-obsidian/70 backdrop-blur-sm px-2 py-0.5 text-[10px] text-ivory/85 tracking-wide">
            Shop Stock Photo
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] font-grotesk font-semibold uppercase tracking-[0.2em] text-racing">
            {product.category}
          </span>
          {product.viscosityGrade && (
            <span className="rounded bg-gold/15 px-2 py-0.5 text-[10px] font-grotesk font-semibold text-forest">
              {product.viscosityGrade}
            </span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="group/title">
          <h3 className="font-manrope font-bold text-lg text-obsidian leading-snug group-hover/title:text-racing transition-colors">
            <span className="text-balmerol font-grotesk uppercase tracking-wider text-xs block mb-0.5">
              {product.brand || 'Balmerol'}
            </span>
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 text-xs text-obsidian/65 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-forest/10 space-y-1.5 text-xs">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-obsidian/55 font-medium">Category</span>
            <span className="text-obsidian font-medium text-right">{product.category}</span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-obsidian/55 font-medium">Packaging</span>
            <span className="text-obsidian font-medium text-right truncate max-w-[65%]" title={packagingLabel}>
              {packagingLabel}
            </span>
          </div>
        </div>

        {/* Price Block */}
        <div className="mt-4 rounded-xl bg-ivory border border-forest/10 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">
              Net Selling Price
            </span>
            {price.formattedMrp && (
              <span className="text-[11px] text-obsidian/50 line-through">MRP {price.formattedMrp}</span>
            )}
          </div>
          <div className="mt-0.5 font-grotesk font-bold text-lg text-forest">
            {price.formattedSelling}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-forest/25 py-2.5 px-3 text-[11px] font-grotesk font-semibold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-ivory transition-colors"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1f9d55] py-2.5 px-3 text-[11px] font-grotesk font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#198647] transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Enquiry
          </a>
        </div>
      </div>
    </motion.article>
  );
}
