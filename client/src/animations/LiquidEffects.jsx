import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Smooth SVG liquid wave divider for transitions between dark racing-green and ivory sections.
 */
export function LiquidWaveDivider({ topColor = '#062A20', bottomColor = '#F7F8F5', flip = false }) {
  return (
    <div
      className={`relative w-full overflow-hidden leading-none select-none pointer-events-none ${flip ? 'rotate-180' : ''}`}
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="w-[104%] -ml-[2%] h-12 sm:h-16 md:h-20 block animate-wave-slow"
      >
        <path
          d="M0,64 C240,118 480,10 720,62 C960,114 1200,18 1440,68 L1440,120 L0,120 Z"
          fill={bottomColor}
          fillOpacity="0.32"
        />
        <path
          d="M0,78 C280,26 560,122 840,70 C1120,18 1280,96 1440,56 L1440,120 L0,120 Z"
          fill={bottomColor}
        />
      </svg>
    </div>
  );
}

/**
 * Tasteful water-ripple button with subtle magnetic hover pull.
 */
export function RippleButton({
  children,
  onClick,
  className = '',
  variant = 'gold',
  type = 'button',
  as = 'button',
  href,
  target,
  rel,
  disabled = false,
  ...rest
}) {
  const [ripples, setRipples] = useState([]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  const variantClasses = {
    gold: 'bg-gold text-obsidian hover:bg-gold-soft shadow-gold',
    racing: 'bg-racing text-ivory hover:bg-[#09724a] shadow-luxury',
    forest: 'bg-forest text-ivory hover:bg-racing',
    outlineLight: 'border border-ivory/35 text-ivory hover:bg-ivory/10 backdrop-blur-sm',
    outlineDark: 'border border-forest/25 text-forest hover:bg-forest hover:text-ivory',
    whatsapp: 'bg-[#1f9d55] text-white hover:bg-[#198647] shadow-lg shadow-[#1f9d55]/25',
    danger: 'bg-balmerol text-white hover:bg-[#a92022]',
  };

  const triggerRipple = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x, y, size }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 750);
  };

  const handleMouseMove = (e) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({ x: relX * 3.5, y: relY * 3 });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const sharedClasses = `relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-xs sm:text-sm font-grotesk font-semibold uppercase tracking-[0.14em] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${variantClasses[variant] || variantClasses.gold} ${className}`;

  const content = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="liquid-ripple-circle"
          style={{ width: r.size, height: r.size, left: r.x, top: r.y }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (as === 'a') {
    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={rel}
        onClick={(e) => {
          triggerRipple(e);
          onClick?.(e);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        className={sharedClasses}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={(e) => {
        triggerRipple(e);
        onClick?.(e);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={sharedClasses}
      {...rest}
    >
      {content}
    </button>
  );
}

/**
 * Scroll-triggered liquid reveal wrapper.
 */
export function LiquidReveal({ children, className = '', delay = 0, y = 26 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle ambient oil/water droplets — lightweight CSS transforms only (mobile-friendly).
 */
export function FloatingDroplets({ count = 6 }) {
  const dots = [
    { left: '10%', top: '26%', size: 10, delay: '0s', duration: '6.5s' },
    { left: '22%', top: '72%', size: 7, delay: '1.2s', duration: '7.2s' },
    { left: '46%', top: '18%', size: 6, delay: '0.6s', duration: '8s' },
    { left: '68%', top: '68%', size: 11, delay: '2.1s', duration: '6.8s' },
    { left: '84%', top: '28%', size: 8, delay: '1.6s', duration: '7.5s' },
    { left: '92%', top: '62%', size: 6, delay: '0.4s', duration: '6.2s' },
  ].slice(0, count);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {dots.map((d, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-gradient-to-br from-gold/50 via-gold/20 to-transparent animate-droplet"
          style={{
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            animationDelay: d.delay,
            animationDuration: d.duration,
          }}
        />
      ))}
    </div>
  );
}
