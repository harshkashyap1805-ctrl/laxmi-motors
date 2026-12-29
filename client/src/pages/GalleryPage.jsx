import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';
import { LiquidReveal } from '../animations/LiquidEffects';
import ImageZoomModal from '../components/ImageZoomModal';
import { useStore } from '../context/StoreContext';

const SECTIONS = [
  'All',
  'Shop Exterior',
  'Shop Interior',
  'Product Inventory',
  'Balmerol Stock',
  'Distributor Certificate',
];

export default function GalleryPage() {
  const { settings } = useStore();
  const [activeSection, setActiveSection] = useState('All');
  const [lightboxImage, setLightboxImage] = useState(null);

  const images = settings.galleryImages || [];
  const filtered =
    activeSection === 'All' ? images : images.filter((img) => img.section === activeSection);

  return (
    <div className="pt-20 bg-ivory min-h-screen">
      <section className="fluid-gradient-bg text-ivory py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LiquidReveal>
            <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-gold">
              Authentic Photography
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
              Shop &amp; Stock Gallery
            </h1>
            <p className="mt-4 max-w-2xl text-ivory/80 text-sm sm:text-base">
              Actual photographs of Laxmi Motors, our Balmerol inventory shelves, bulk drums, office, and authorised distributor certificate.
            </p>
          </LiquidReveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {SECTIONS.map((sec) => {
            const active = activeSection === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setActiveSection(sec)}
                className={`rounded-full px-4 py-2 text-xs font-grotesk font-medium uppercase tracking-[0.12em] border transition-all ${
                  active
                    ? 'bg-forest text-gold border-forest shadow-sm'
                    : 'bg-white text-obsidian/70 border-forest/15 hover:border-racing hover:text-racing'
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>

        {/* Responsive Masonry Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((item, idx) => (
            <motion.button
              key={item._id || item.url}
              type="button"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
              onClick={() => setLightboxImage(item)}
              className="group relative break-inside-avoid block w-full overflow-hidden rounded-2xl bg-white border border-forest/10 shadow-card hover:shadow-luxury transition-shadow text-left"
            >
              <img
                src={item.url}
                alt={item.title}
                loading="lazy"
                className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
              <div className="absolute top-3 right-3 h-9 w-9 rounded-full bg-obsidian/65 backdrop-blur-md text-gold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="h-4 w-4" />
              </div>
              <div className="absolute bottom-0 inset-x-0 p-5 text-ivory">
                <span className="text-[10px] font-grotesk uppercase tracking-[0.2em] text-gold">
                  {item.section}
                </span>
                <h3 className="mt-1 font-manrope font-semibold text-base">{item.title}</h3>
                {item.caption && (
                  <p className="mt-1 text-xs text-ivory/75 line-clamp-2">{item.caption}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white border border-forest/10 p-12 text-center text-obsidian/60">
            No images uploaded in this section yet.
          </div>
        )}
      </section>

      <ImageZoomModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
