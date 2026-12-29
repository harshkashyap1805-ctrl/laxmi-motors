import React from 'react';
import { Link } from 'react-router-dom';
import { Award, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildTelUrl, buildWhatsAppUrl } from '../services/whatsapp';

export default function Footer() {
  const { settings } = useStore();

  return (
    <footer className="bg-obsidian text-ivory/85 border-t border-gold/20 relative overflow-hidden">
      <div className="absolute inset-0 bg-racing-radial opacity-40 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-racing border border-gold/50 flex items-center justify-center">
                <span className="font-display font-bold text-lg text-gold">L</span>
              </div>
              <div>
                <h3 className="font-grotesk font-bold text-lg tracking-[0.14em] text-ivory">
                  {settings.businessName}
                </h3>
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  {settings.brand}
                </p>
              </div>
            </div>
            <p className="text-sm text-ivory/70 leading-relaxed">
              Your trusted destination for genuine Balmerol automotive and industrial lubricants in Muzaffarpur, Bihar.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg bg-forest/80 border border-gold/25 px-3 py-2 text-[11px] text-ivory/90">
              <Award className="h-4 w-4 text-gold shrink-0" />
              <span>
                Authorised Automotive Distributor ({settings.certificate?.validFrom} – {settings.certificate?.validTo})
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-grotesk text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-5">
              Navigation
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="hover:text-gold transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-gold transition-colors">Product Catalogue</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-gold transition-colors">About & Certificate</Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-gold transition-colors">Shop Gallery</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-gold transition-colors">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h4 className="font-grotesk text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-5">
              Categories
            </h4>
            <ul className="space-y-3 text-sm">
              {['Engine Oils', 'Gear Oils', 'Greases', 'Automotive Lubricants', 'Industrial Lubricants'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="hover:text-gold transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-grotesk text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-5">
              Direct Contact
            </h4>
            <div className="space-y-3 text-sm">
              <a
                href={buildTelUrl(settings.contactNumber)}
                className="flex items-center gap-3 hover:text-gold transition-colors"
              >
                <Phone className="h-4 w-4 text-gold shrink-0" />
                <span>{settings.contactNumber}</span>
              </a>
              <a
                href={buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-[#4ade80] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#4ade80] shrink-0" />
                <span>WhatsApp: {settings.whatsappNumber}</span>
              </a>
              <div className="flex items-start gap-3 text-ivory/75">
                <MapPin className="h-4 w-4 text-balmerol shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-ivory/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Authorised Automotive Distributor of Balmerol Lubricants (Balmer Lawrie & Co. Ltd.).
          </p>
          <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-gold transition-colors">
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
