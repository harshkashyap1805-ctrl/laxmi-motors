import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildTelUrl } from '../services/whatsapp';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useStore();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const solidNav = scrolled || !isHome;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        solidNav
          ? 'bg-forest/95 backdrop-blur-md shadow-luxury border-b border-gold/15'
          : 'bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-racing to-forest border border-gold/50 flex items-center justify-center shadow-gold">
            <span className="font-display font-bold text-lg text-gold leading-none">L</span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-balmerol border border-obsidian" />
          </div>
          <div className="leading-tight">
            <div className="font-grotesk font-bold text-base sm:text-lg tracking-[0.14em] text-ivory group-hover:text-gold transition-colors">
              {settings.businessName}
            </div>
            <div className="text-[10px] font-manrope uppercase tracking-[0.22em] text-gold/90">
              {settings.brand} • Muzaffarpur
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-xs font-grotesk uppercase tracking-[0.18em] transition-colors ${
                  isActive ? 'text-gold' : 'text-ivory/85 hover:text-ivory'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-gold"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={buildTelUrl(settings.contactNumber)}
            className="inline-flex items-center gap-2 rounded-full border border-gold/35 px-4 py-2 text-xs font-grotesk tracking-[0.12em] text-ivory hover:bg-gold hover:text-obsidian transition-all"
          >
            <Phone className="h-3.5 w-3.5 text-gold" />
            <span>{settings.contactNumber}</span>
          </a>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-ivory/10 border border-ivory/15 px-3.5 py-2 text-[11px] font-grotesk uppercase tracking-[0.14em] text-ivory/90 hover:border-gold/60 hover:text-gold transition-colors"
            title="Admin Dashboard"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-ivory border border-ivory/20 hover:border-gold/50 transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-forest border-t border-gold/20 overflow-hidden"
          >
            <nav className="px-6 py-5 flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `py-2 text-sm font-grotesk uppercase tracking-[0.16em] border-b border-ivory/10 ${
                      isActive ? 'text-gold' : 'text-ivory/85'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/admin"
                className="py-2 text-sm font-grotesk uppercase tracking-[0.16em] text-ivory/75 flex items-center gap-2"
              >
                <ShieldCheck className="h-4 w-4 text-gold" />
                Admin Dashboard
              </Link>
              <a
                href={buildTelUrl(settings.contactNumber)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gold text-obsidian py-3 text-xs font-grotesk font-semibold uppercase tracking-[0.16em]"
              >
                <Phone className="h-4 w-4" />
                Call {settings.contactNumber}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
