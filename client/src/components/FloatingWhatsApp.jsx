import React from 'react';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../services/whatsapp';

export default function FloatingWhatsApp() {
  const { settings } = useStore();
  const href = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Laxmi Motors on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 220, damping: 18 }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-6 z-40 group flex items-center gap-2.5 rounded-full bg-[#1f9d55] text-white pl-4 pr-5 py-3.5 shadow-2xl shadow-[#1f9d55]/40 border border-white/20"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/40 opacity-75" />
        <MessageCircle className="relative h-5 w-5" />
      </span>
      <span className="hidden sm:inline font-grotesk text-xs font-semibold uppercase tracking-[0.14em]">
        WhatsApp
      </span>
    </motion.a>
  );
}
