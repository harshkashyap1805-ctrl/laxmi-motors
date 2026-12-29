import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  ChevronDown,
  Droplets,
  Gauge,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  FloatingDroplets,
  LiquidReveal,
  LiquidWaveDivider,
  RippleButton,
} from '../animations/LiquidEffects';
import ImageZoomModal from '../components/ImageZoomModal';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';
import { buildTelUrl, buildWhatsAppUrl } from '../services/whatsapp';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_CARDS = [
  {
    title: 'Engine Oils',
    desc: '4-stroke motorcycle, CNG/LPG & heavy-duty diesel engine oils.',
    icon: Gauge,
    filter: 'Engine Oils',
  },
  {
    title: 'Gear Oils',
    desc: 'Extreme-pressure GL-4 hypoid gear oils for manual transmissions & axles.',
    icon: Wrench,
    filter: 'Gear Oils',
  },
  {
    title: 'Greases',
    desc: 'Lithium complex wheel bearing and multipurpose automotive greases.',
    icon: Droplets,
    filter: 'Greases',
  },
  {
    title: 'Industrial Lubricants',
    desc: 'Reliable lubrication solutions for commercial and industrial equipment.',
    icon: ShieldCheck,
    filter: 'Industrial Lubricants',
  },
];

export default function HomePage() {
  const { settings } = useStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [lightboxImage, setLightboxImage] = useState(null);
  const heroRef = useRef(null);

  const heroSlides =
    settings.galleryImages?.filter((g) => g.featuredInHero)?.length > 0
      ? settings.galleryImages.filter((g) => g.featuredInHero)
      : [
          { url: '/uploads/shop/shop-signboard.jpg', title: 'Laxmi Motors Balmerol Signboard' },
          { url: '/uploads/shop/shop-exterior-entrance.jpg', title: 'Laxmi Motors Entrance' },
          { url: '/uploads/shop/balmerol-hp-drums.jpg', title: 'Balmerol HP Gear Oil Drums' },
          { url: '/uploads/shop/balmerol-shelves-closeup.jpg', title: 'Balmerol Stock Shelves' },
        ];

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    let active = true;
    api
      .getProducts({ featured: 'true' })
      .then((data) => {
        if (active) setFeaturedProducts((data.products || []).slice(0, 6));
      })
      .catch(() => {
        if (active) setFeaturedProducts([]);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Subtle GSAP parallax on hero background wrapper
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.hero-parallax-layer', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="bg-ivory">
      {/* ==================== CINEMATIC FULL-SCREEN HERO ==================== */}
      <section ref={heroRef} className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-obsidian text-ivory">
        {/* Background Slideshow */}
        <div className="hero-parallax-layer absolute inset-0 overflow-hidden">
          <AnimatePresence mode="sync">
            <motion.img
              key={heroSlides[slideIndex]?.url}
              src={heroSlides[slideIndex]?.url}
              alt={heroSlides[slideIndex]?.title || 'Laxmi Motors Muzaffarpur'}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.35, ease: 'easeInOut' }}
              className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
            />
          </AnimatePresence>
        </div>

        {/* Rich Luxury Dark Forest & Matte Black Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-forest/70 to-obsidian/92" />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/85 via-transparent to-forest/65" />
        <FloatingDroplets count={6} />

        {/* Hero Copy */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-forest/70 backdrop-blur-md px-4 py-1.5 text-[11px] font-grotesk uppercase tracking-[0.22em] text-gold mb-7"
          >
            <Award className="h-3.5 w-3.5" />
            Authorised Balmerol Automotive Distributor • Muzaffarpur, Bihar
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="font-grotesk font-bold text-4xl sm:text-6xl lg:text-7xl tracking-[0.06em] text-ivory leading-[1.05]"
          >
            {settings.businessName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.25 }}
            className="mt-5 font-display italic text-2xl sm:text-4xl lg:text-[2.8rem] text-gold leading-tight"
          >
            Power Your Drive. Protect Your Engine.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.38 }}
            className="mt-5 max-w-2xl mx-auto font-manrope text-base sm:text-lg text-ivory/82 leading-relaxed"
          >
            Your Trusted Destination for Balmerol Automotive &amp; Industrial Lubricants.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/products">
              <RippleButton variant="gold" className="px-8 py-4 text-xs sm:text-sm">
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </RippleButton>
            </Link>
            <Link to="/contact">
              <RippleButton variant="outlineLight" className="px-8 py-4 text-xs sm:text-sm">
                Contact Us
                <Phone className="h-4 w-4" />
              </RippleButton>
            </Link>
          </motion.div>

          {/* Slide Indicators */}
          <div className="mt-12 flex items-center justify-center gap-2">
            {heroSlides.map((slide, i) => (
              <button
                key={slide.url}
                type="button"
                onClick={() => setSlideIndex(i)}
                aria-label={`Show slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === slideIndex ? 'w-9 bg-gold' : 'w-2.5 bg-ivory/35 hover:bg-ivory/65'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.a
          href="#categories"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Scroll down"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-[10px] font-grotesk uppercase tracking-[0.25em] text-ivory/65 hover:text-gold transition-colors"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4" />
        </motion.a>
      </section>

      {/* ==================== TRUST STRIP ==================== */}
      <section className="bg-forest text-ivory border-y border-gold/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-gold/20">
            <div className="flex items-center gap-4 pt-2 md:pt-0">
              <div className="h-12 w-12 rounded-2xl bg-racing/80 border border-gold/30 flex items-center justify-center shrink-0">
                <Award className="h-6 w-6 text-gold" />
              </div>
              <div>
                <div className="font-grotesk text-xs uppercase tracking-[0.2em] text-gold">Authorised Distributor</div>
                <div className="text-sm text-ivory/85 mt-0.5">Balmer Lawrie &amp; Co. Ltd. (Balmerol)</div>
              </div>
            </div>
            <div className="flex items-center gap-4 pt-6 md:pt-0 md:pl-6">
              <div className="h-12 w-12 rounded-2xl bg-racing/80 border border-gold/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-6 w-6 text-gold" />
              </div>
              <div>
                <div className="font-grotesk text-xs uppercase tracking-[0.2em] text-gold">Certificate Validity</div>
                <div className="text-sm text-ivory/85 mt-0.5">
                  {settings.certificate?.validFrom} – {settings.certificate?.validTo}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 pt-6 md:pt-0 md:pl-6">
              <div className="h-12 w-12 rounded-2xl bg-racing/80 border border-gold/30 flex items-center justify-center shrink-0">
                <MapPin className="h-6 w-6 text-gold" />
              </div>
              <div>
                <div className="font-grotesk text-xs uppercase tracking-[0.2em] text-gold">Serving From</div>
                <div className="text-sm text-ivory/85 mt-0.5">{settings.address}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LiquidWaveDivider topColor="#062A20" bottomColor="#F7F8F5" />

      {/* ==================== CATEGORIES SECTION ==================== */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <LiquidReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-racing">
              Lubricant Portfolio
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-obsidian">
              Engineered for Every Drive
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.18em] text-forest hover:text-gold transition-colors"
          >
            View Complete Catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </LiquidReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <LiquidReveal key={cat.title} delay={idx * 0.08}>
                <Link
                  to={`/products?category=${encodeURIComponent(cat.filter)}`}
                  className="group flex flex-col h-full rounded-2xl bg-white p-7 border border-forest/10 shadow-card hover:bg-forest hover:text-ivory hover:border-gold/40 hover:shadow-luxury transition-all duration-500"
                >
                  <div className="h-12 w-12 rounded-2xl bg-racing/10 text-racing group-hover:bg-gold/20 group-hover:text-gold flex items-center justify-center transition-colors mb-6">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-manrope font-bold text-xl">{cat.title}</h3>
                  <p className="mt-2 text-sm text-obsidian/65 group-hover:text-ivory/75 leading-relaxed flex-1">
                    {cat.desc}
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.16em] text-racing group-hover:text-gold">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </LiquidReveal>
            );
          })}
        </div>
      </section>

      {/* ==================== FEATURED PRODUCTS ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <LiquidReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-balmerol">
              Verified Stock Highlights
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-obsidian">
              Featured Balmerol Range
            </h2>
            <p className="mt-3 text-sm sm:text-base text-obsidian/65 max-w-2xl">
              Featuring authentic Balmerol products photographed in our Muzaffarpur store. Contact us for exact net selling prices and bulk availability.
            </p>
          </div>
          <Link to="/products">
            <RippleButton variant="racing">Browse All Products</RippleButton>
          </Link>
        </LiquidReveal>

        {loadingProducts ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl bg-white border border-forest/10 h-[440px] animate-pulse p-5">
                <div className="w-full h-52 rounded-xl bg-forest/10 mb-5" />
                <div className="h-4 w-24 bg-forest/10 rounded mb-3" />
                <div className="h-6 w-3/4 bg-forest/10 rounded mb-3" />
                <div className="h-12 w-full bg-forest/10 rounded mt-auto" />
              </div>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product._id || product.slug} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-forest/15 bg-white p-10 text-center">
            <p className="text-obsidian/70">
              Start the Express API server to load the live product catalogue, or visit the Products page.
            </p>
            <Link to="/products" className="mt-4 inline-flex items-center gap-2 text-racing font-semibold">
              Open Catalogue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      <LiquidWaveDivider topColor="#F7F8F5" bottomColor="#062A20" />

      {/* ==================== CERTIFICATE & TRUST SPOTLIGHT ==================== */}
      <section className="fluid-gradient-bg text-ivory relative overflow-hidden">
        <FloatingDroplets count={4} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <LiquidReveal className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-gold">
                <Award className="h-4 w-4" />
                Verified Credentials
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold leading-tight">
                Trust Built on Quality.<br />
                <span className="text-gold italic">Powered by Experience.</span>
              </h2>
              <p className="text-ivory/80 leading-relaxed text-base">
                {settings.businessName} is certified by{' '}
                <strong className="text-ivory">{settings.certificate?.issuer}</strong> as an{' '}
                <strong className="text-gold">{settings.certificate?.designation}</strong> in Muzaffarpur, Bihar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl bg-obsidian/45 border border-gold/25 p-4">
                  <div className="text-[10px] font-grotesk uppercase tracking-[0.2em] text-gold">Valid From</div>
                  <div className="mt-1 font-manrope font-semibold text-base">{settings.certificate?.validFrom}</div>
                </div>
                <div className="rounded-xl bg-obsidian/45 border border-gold/25 p-4">
                  <div className="text-[10px] font-grotesk uppercase tracking-[0.2em] text-gold">Valid To</div>
                  <div className="mt-1 font-manrope font-semibold text-base">{settings.certificate?.validTo}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-3">
                <Link to="/about">
                  <RippleButton variant="gold">View Credentials &amp; Story</RippleButton>
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      url: settings.certificate?.imageUrl,
                      title: settings.certificate?.title,
                      caption: `Valid from ${settings.certificate?.validFrom} to ${settings.certificate?.validTo} — ${settings.certificate?.issuer}`,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/35 px-6 py-3 text-xs font-grotesk uppercase tracking-[0.16em] text-ivory hover:bg-ivory/10 transition-colors"
                >
                  Inspect Certificate
                </button>
              </div>
            </LiquidReveal>

            <LiquidReveal delay={0.14} className="lg:col-span-6">
              <div
                onClick={() =>
                  setLightboxImage({
                    url: settings.certificate?.imageUrl,
                    title: settings.certificate?.title,
                    caption: `Valid from ${settings.certificate?.validFrom} to ${settings.certificate?.validTo}`,
                  })
                }
                className="group relative max-w-md mx-auto cursor-zoom-in rounded-2xl p-3 bg-gradient-to-br from-gold/50 via-gold/15 to-racing/40 shadow-luxury"
              >
                <div className="overflow-hidden rounded-xl bg-obsidian">
                  <img
                    src={settings.certificate?.imageUrl}
                    alt="Balmerol Authorised Automotive Distributor Certificate for Laxmi Motors"
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <span className="mt-3 block text-center text-[11px] font-grotesk uppercase tracking-[0.18em] text-gold/90">
                  Click to view full-resolution certificate
                </span>
              </div>
            </LiquidReveal>
          </div>
        </div>
      </section>

      <LiquidWaveDivider topColor="#062A20" bottomColor="#F7F8F5" />

      {/* ==================== AUTHENTIC SHOP GALLERY STRIP ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <LiquidReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-racing">
              Inside Our Store
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-obsidian">
              Real Stock. Real Storefront.
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.18em] text-forest hover:text-gold transition-colors"
          >
            Open Full Gallery
            <ArrowRight className="h-4 w-4" />
          </Link>
        </LiquidReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(settings.galleryImages || []).slice(0, 4).map((item, idx) => (
            <LiquidReveal key={item._id || item.url} delay={idx * 0.07}>
              <button
                type="button"
                onClick={() => setLightboxImage(item)}
                className="group relative block w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-card text-left"
              >
                <img
                  src={item.url}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-4 text-ivory">
                  <div className="text-[10px] font-grotesk uppercase tracking-[0.18em] text-gold">
                    {item.section}
                  </div>
                  <div className="mt-1 font-manrope font-semibold text-sm leading-snug">
                    {item.title}
                  </div>
                </div>
              </button>
            </LiquidReveal>
          ))}
        </div>
      </section>

      {/* ==================== CTA BANNER ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="rounded-3xl bg-forest text-ivory p-10 sm:p-14 relative overflow-hidden shadow-luxury">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-gold">
                Need Pricing or Bulk Stock?
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
                Speak Directly With Laxmi Motors
              </h2>
              <p className="mt-3 text-ivory/75 text-sm sm:text-base">
                Get verified Balmerol engine oils, gear oils, and greases for retail, workshops, fleets, and commercial supply across Muzaffarpur, Bihar.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <RippleButton
                as="a"
                href={buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber })}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Now
              </RippleButton>
              <RippleButton as="a" href={buildTelUrl(settings.contactNumber)} variant="gold">
                <Phone className="h-4 w-4" />
                Call Now
              </RippleButton>
            </div>
          </div>
        </div>
      </section>

      <ImageZoomModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
