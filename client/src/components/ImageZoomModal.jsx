import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

export default function ImageZoomModal({ image, onClose }) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!image) return;
    setZoomed(false);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [image, onClose]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-obsidian/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          {/* Top bar */}
          <div
            className="w-full max-w-6xl flex items-center justify-between gap-4 mb-4 text-ivory"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-manrope font-semibold text-base sm:text-lg">{image.title}</h3>
              {image.caption && <p className="text-xs sm:text-sm text-ivory/70">{image.caption}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="p-2.5 rounded-full bg-ivory/10 hover:bg-gold hover:text-obsidian transition-colors"
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              >
                {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-full bg-ivory/10 hover:bg-balmerol hover:text-white transition-colors"
                aria-label="Close viewer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            className="relative max-w-6xl max-h-[82vh] w-full flex items-center justify-center overflow-auto rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.img
              src={image.url}
              alt={image.title || 'Laxmi Motors image'}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: zoomed ? 1.85 : 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-[80vh] w-auto object-contain rounded-xl select-none transition-cursor ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
