import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MapPin, ShieldCheck, ZoomIn } from 'lucide-react';
import { LiquidReveal, LiquidWaveDivider, RippleButton } from '../animations/LiquidEffects';
import ImageZoomModal from '../components/ImageZoomModal';
import { useStore } from '../context/StoreContext';

export default function AboutPage() {
  const { settings } = useStore();
  const [lightboxImage, setLightboxImage] = useState(null);
  const cert = settings.certificate || {};

  return (
    <div className="pt-20 bg-ivory min-h-screen">
      {/* Banner */}
      <section className="fluid-gradient-bg text-ivory py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LiquidReveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-gold">
              <Award className="h-4 w-4" />
              About Laxmi Motors
            </span>
            <h1 className="mt-4 font-display text-4xl sm:text-6xl font-semibold leading-tight">
              Trust Built on Quality.<br />
              <span className="text-gold italic">Powered by Experience.</span>
            </h1>
            <p className="mt-5 text-ivory/80 text-base leading-relaxed">
              Laxmi Motors is an automotive lubricants business in Muzaffarpur, Bihar, authorised to distribute Balmerol Lubricants manufactured by Balmer Lawrie &amp; Co. Ltd. (A Government of India Enterprise).
            </p>
          </LiquidReveal>
        </div>
      </section>

      <LiquidWaveDivider topColor="#062A20" bottomColor="#F7F8F5" />

      {/* Store Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <LiquidReveal className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-obsidian">
              Genuine Balmerol Stock in Muzaffarpur
            </h2>
            <p className="text-obsidian/75 leading-relaxed">
              Serving vehicle owners, mechanics, workshops, and commercial buyers in Muzaffarpur, Bihar, Laxmi Motors stocks a focused portfolio of genuine Balmerol automotive and industrial lubricants — from 4-stroke motorcycle oils and CNG engine oils to heavy-duty diesel engine oils, GL-4 gear oils, and lithium complex greases.
            </p>
            <ul className="space-y-3 text-sm text-obsidian/80 pt-2">
              {[
                'Authorised Automotive Distributor for Balmerol Lubricants',
                'Backed by Balmer Lawrie & Co. Ltd. (A Government of India Enterprise)',
                'Direct retail & bulk pack enquiries via phone and WhatsApp',
                'Owner-controlled transparent pricing and stock availability',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-racing shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4 flex items-center gap-2 text-xs font-grotesk uppercase tracking-[0.16em] text-forest">
              <MapPin className="h-4 w-4 text-balmerol" />
              {settings.address}
            </div>
          </LiquidReveal>

          <LiquidReveal delay={0.12} className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden shadow-card aspect-[4/5]">
              <img
                src="/uploads/shop/shop-interior-office.jpg"
                alt="Laxmi Motors interior office and counter"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden shadow-card aspect-[4/5] mt-8">
              <img
                src="/uploads/shop/shop-inventory-wide.jpg"
                alt="Laxmi Motors Balmerol inventory shelves"
                className="w-full h-full object-cover"
              />
            </div>
          </LiquidReveal>
        </div>
      </section>

      {/* Authorised Distributor Certificate */}
      <section className="bg-white border-y border-forest/10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <LiquidReveal className="lg:col-span-5">
              <div
                onClick={() =>
                  setLightboxImage({
                    url: cert.imageUrl,
                    title: cert.title,
                    caption: `${cert.recipient} — Valid from ${cert.validFrom} to ${cert.validTo}`,
                  })
                }
                className="group relative rounded-2xl p-3 bg-gradient-to-br from-gold via-gold/30 to-forest cursor-zoom-in shadow-luxury"
              >
                <img
                  src={cert.imageUrl}
                  alt="Balmer Lawrie Authorised Automotive Distributor Certificate"
                  className="w-full h-auto rounded-xl"
                />
                <span className="absolute bottom-6 right-6 inline-flex items-center gap-1.5 rounded-full bg-obsidian/80 text-ivory px-3 py-1.5 text-[10px] font-grotesk uppercase tracking-[0.14em]">
                  <ZoomIn className="h-3.5 w-3.5 text-gold" />
                  Zoom Certificate
                </span>
              </div>
            </LiquidReveal>

            <LiquidReveal delay={0.1} className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.22em] text-racing">
                <ShieldCheck className="h-4 w-4" />
                Supplied Distributor Certificate
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-obsidian">
                {cert.title}
              </h2>
              <p className="text-sm text-obsidian/70 leading-relaxed">
                Presented exactly as supplied by the owner. Laxmi Motors claims only the distributor status and validity period supported by this certificate.
              </p>

              <dl className="divide-y divide-forest/10 border-y border-forest/10 text-sm">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-grotesk font-semibold text-forest">Issued By</dt>
                  <dd className="sm:col-span-2 text-obsidian/80">{cert.issuer}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-grotesk font-semibold text-forest">Certified Business</dt>
                  <dd className="sm:col-span-2 text-obsidian/80">{cert.recipient}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-grotesk font-semibold text-forest">Designation</dt>
                  <dd className="sm:col-span-2 text-obsidian/80">{cert.designation}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-grotesk font-semibold text-forest">Validity Period</dt>
                  <dd className="sm:col-span-2 font-semibold text-racing">
                    {cert.validFrom} to {cert.validTo}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="font-grotesk font-semibold text-forest">Signatory</dt>
                  <dd className="sm:col-span-2 text-obsidian/80">{cert.signatory}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3">
                <Link to="/products">
                  <RippleButton variant="racing">Explore Product Range</RippleButton>
                </Link>
                <Link to="/contact">
                  <RippleButton variant="outlineDark">Contact Us</RippleButton>
                </Link>
              </div>
            </LiquidReveal>
          </div>
        </div>
      </section>

      <ImageZoomModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
