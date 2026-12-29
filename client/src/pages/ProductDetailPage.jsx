import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import { RippleButton } from '../animations/LiquidEffects';
import ImageZoomModal from '../components/ImageZoomModal';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';
import {
  availabilityMeta,
  buildTelUrl,
  buildWhatsAppUrl,
  getDisplayPrice,
} from '../services/whatsapp';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { settings } = useStore();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [hoverZoom, setHoverZoom] = useState({ active: false, x: 50, y: 50 });
  const [lightboxImage, setLightboxImage] = useState(null);

  // Enquiry form
  const [form, setForm] = useState({ customerName: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState({ ok: false, error: '' });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getProduct(slug)
      .then((data) => {
        if (active) {
          setProduct(data.product);
          setSelectedImageIdx(0);
          setSelectedVariantIdx(0);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Product not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-28 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square rounded-3xl bg-forest/10" />
          <div className="space-y-4">
            <div className="h-5 w-32 bg-forest/10 rounded" />
            <div className="h-12 w-3/4 bg-forest/10 rounded" />
            <div className="h-24 w-full bg-forest/10 rounded" />
            <div className="h-20 w-full bg-forest/10 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pt-32 pb-24 max-w-3xl mx-auto px-4 text-center">
        <h1 className="font-display text-3xl font-semibold text-obsidian">Product Not Found</h1>
        <p className="mt-3 text-obsidian/65">{error || 'The requested product could not be located.'}</p>
        <Link to="/products" className="mt-6 inline-block">
          <RippleButton variant="forest">Back to Catalogue</RippleButton>
        </Link>
      </div>
    );
  }

  const fullName = `${product.brand || 'Balmerol'} ${product.name}`.trim();
  const activeImage = product.images?.[selectedImageIdx] || '';
  const activeVariant = product.variants?.[selectedVariantIdx] || null;
  const price = getDisplayPrice(product, activeVariant);
  const avail = availabilityMeta(activeVariant?.stockStatus || product.availability);

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: fullName,
    packaging: activeVariant?.packaging || 'Confirm Pack Size',
    priceLabel: price.formattedSelling,
  });

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitState({ ok: false, error: '' });
    try {
      await api.submitEnquiry({
        customerName: form.customerName,
        phone: form.phone,
        productId: product._id,
        productName: fullName,
        packaging: activeVariant?.packaging || '',
        message: form.message,
      });
      setSubmitState({ ok: true, error: '' });
      setForm({ customerName: '', phone: '', message: '' });
    } catch (err) {
      setSubmitState({ ok: false, error: err.message || 'Could not submit enquiry.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 pb-24 bg-ivory min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-grotesk uppercase tracking-[0.18em] text-forest hover:text-gold transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalogue
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left: Image Zoom Showcase */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className="relative aspect-[4/3] sm:aspect-square rounded-3xl overflow-hidden bg-white border border-forest/10 shadow-luxury cursor-zoom-in"
              onMouseEnter={() => activeImage && setHoverZoom((z) => ({ ...z, active: true }))}
              onMouseLeave={() => setHoverZoom({ active: false, x: 50, y: 50 })}
              onMouseMove={(e) => {
                if (!activeImage) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setHoverZoom({ active: true, x, y });
              }}
              onClick={() =>
                activeImage &&
                setLightboxImage({
                  url: activeImage,
                  title: fullName,
                  caption: product.imageCaption || 'Actual photograph from Laxmi Motors',
                })
              }
            >
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={fullName}
                  style={
                    hoverZoom.active
                      ? { transform: 'scale(1.85)', transformOrigin: `${hoverZoom.x}% ${hoverZoom.y}%` }
                      : { transform: 'scale(1)' }
                  }
                  className="w-full h-full object-cover transition-transform duration-200 ease-out"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-forest/40 gap-2">
                  <ImageIcon className="h-12 w-12" />
                  <span className="text-xs font-grotesk uppercase tracking-[0.18em]">Product Image Pending</span>
                </div>
              )}

              {activeImage && (
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-obsidian/75 backdrop-blur-md text-ivory px-3 py-1.5 text-[10px] font-grotesk uppercase tracking-[0.14em]">
                  <ZoomIn className="h-3.5 w-3.5 text-gold" />
                  Hover or click to zoom
                </span>
              )}
            </div>

            {product.imageCaption && (
              <p className="text-xs text-obsidian/60 italic px-1">{product.imageCaption}</p>
            )}

            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImageIdx(i)}
                    className={`h-20 w-24 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                      i === selectedImageIdx ? 'border-gold shadow-gold' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${fullName} view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info & Packaging Selector */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-full bg-racing/10 text-racing px-3 py-1 text-[11px] font-grotesk font-semibold uppercase tracking-[0.16em]">
                  {product.category}
                </span>
                <span className={`rounded-full border px-3 py-1 text-[11px] font-grotesk font-semibold uppercase tracking-[0.14em] ${avail.className}`}>
                  {avail.label}
                </span>
                {product.verificationStatus === 'verified' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest text-gold px-3 py-1 text-[11px] font-grotesk uppercase tracking-[0.14em]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Info
                  </span>
                )}
              </div>

              <div className="text-sm font-grotesk font-bold uppercase tracking-[0.2em] text-balmerol">
                {product.brand || 'Balmerol'}
              </div>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-obsidian leading-tight">
                {product.name}
              </h1>
              {product.viscosityGrade && (
                <p className="mt-2 text-sm font-grotesk font-semibold text-forest">
                  Grade / Spec: {product.viscosityGrade}
                </p>
              )}
            </div>

            <p className="text-sm sm:text-base text-obsidian/75 leading-relaxed">
              {product.description}
            </p>

            {/* Packaging Selector */}
            {product.variants?.length > 0 && (
              <div>
                <label className="block text-[11px] font-grotesk font-semibold uppercase tracking-[0.2em] text-obsidian/60 mb-2.5">
                  Select Packaging Variant
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant, i) => (
                    <button
                      key={variant.packaging + i}
                      type="button"
                      onClick={() => setSelectedVariantIdx(i)}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-grotesk font-semibold transition-all ${
                        i === selectedVariantIdx
                          ? 'bg-forest text-gold border-forest shadow-md'
                          : 'bg-white text-obsidian border-forest/20 hover:border-racing'
                      }`}
                    >
                      {variant.packaging}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price Card */}
            <div className="rounded-2xl bg-white border border-gold/40 p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-grotesk font-semibold uppercase tracking-[0.2em] text-obsidian/55">
                  Net Selling Price ({activeVariant?.packaging || 'Listed'})
                </span>
                {price.formattedMrp && (
                  <span className="text-sm text-obsidian/50 line-through">MRP {price.formattedMrp}</span>
                )}
              </div>
              <div className="mt-1 font-grotesk font-bold text-3xl text-forest">
                {price.formattedSelling}
              </div>
              <p className="mt-1.5 text-xs text-obsidian/55">
                Prices are controlled directly by Laxmi Motors. Please confirm latest stock &amp; batch availability before pickup.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <RippleButton
                as="a"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                className="flex-1 py-4"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </RippleButton>
              <RippleButton as="a" href={buildTelUrl(settings.contactNumber)} variant="forest" className="flex-1 py-4">
                <Phone className="h-4 w-4" />
                Call {settings.contactNumber}
              </RippleButton>
            </div>

            {/* Manufacturer Box */}
            <div className="rounded-xl bg-forest/5 border border-forest/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-forest">
                <ShieldCheck className="h-4 w-4 text-racing shrink-0" />
                <span>
                  Manufacturer: <strong>{product.manufacturer || 'Balmer Lawrie & Co. Ltd.'}</strong>
                </span>
              </div>
              {product.sourceUrl && (
                <a
                  href={product.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-racing font-semibold hover:underline"
                >
                  Official Source <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Specifications & Applications */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-forest/10 shadow-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-obsidian mb-5">
              Technical Specifications
            </h2>
            {product.specifications?.length > 0 ? (
              <dl className="divide-y divide-forest/10">
                {product.specifications.map((spec, idx) => (
                  <div key={spec.label + idx} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-sm">
                    <dt className="sm:col-span-5 font-grotesk font-semibold text-forest">{spec.label}</dt>
                    <dd className="sm:col-span-7 text-obsidian/80">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-obsidian/60">
                Detailed technical specifications can be requested directly from Laxmi Motors.
              </p>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white border border-forest/10 shadow-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-obsidian mb-5">
              Verified Applications
            </h2>
            {product.applications?.length > 0 ? (
              <ul className="space-y-3 text-sm text-obsidian/80">
                {product.applications.map((app, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-racing shrink-0 mt-0.5" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-obsidian/60">Contact us to confirm compatibility with your vehicle or machinery.</p>
            )}

            {/* Quick In-Page Enquiry Form */}
            <div className="mt-8 pt-6 border-t border-forest/10">
              <h3 className="font-grotesk text-xs font-semibold uppercase tracking-[0.2em] text-forest mb-4">
                Leave a Quick Enquiry
              </h3>
              <form onSubmit={handleEnquirySubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-forest/15 bg-ivory px-3.5 py-2.5 text-sm focus:outline-none focus:border-racing"
                />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="w-full rounded-xl border border-forest/15 bg-ivory px-3.5 py-2.5 text-sm focus:outline-none focus:border-racing"
                />
                <textarea
                  rows={2}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Quantity needed or question..."
                  className="w-full rounded-xl border border-forest/15 bg-ivory px-3.5 py-2.5 text-sm focus:outline-none focus:border-racing"
                />
                {submitState.ok && (
                  <p className="text-xs font-medium text-racing">
                    Enquiry submitted! Laxmi Motors will contact you soon.
                  </p>
                )}
                {submitState.error && (
                  <p className="text-xs font-medium text-balmerol">{submitState.error}</p>
                )}
                <RippleButton type="submit" disabled={submitting} variant="gold" className="w-full">
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Submitting...' : 'Request Callback'}
                </RippleButton>
              </form>
            </div>
          </div>
        </div>
      </div>

      <ImageZoomModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
