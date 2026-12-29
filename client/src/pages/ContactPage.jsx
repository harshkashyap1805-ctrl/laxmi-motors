import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { LiquidReveal, RippleButton } from '../animations/LiquidEffects';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';
import { buildTelUrl, buildWhatsAppUrl } from '../services/whatsapp';

export default function ContactPage() {
  const { settings } = useStore();
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    productName: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ ok: false, error: '' });

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.businessName}, ${settings.address}`
  )}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ ok: false, error: '' });
    try {
      await api.submitEnquiry({
        ...form,
        productName: form.productName || 'General Enquiry',
      });
      setStatus({ ok: true, error: '' });
      setForm({ customerName: '', phone: '', email: '', productName: '', message: '' });
    } catch (err) {
      setStatus({ ok: false, error: err.message || 'Unable to submit enquiry right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-20 bg-ivory min-h-screen">
      <section className="fluid-gradient-bg text-ivory py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LiquidReveal>
            <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-gold">
              Get In Touch
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
              Contact Laxmi Motors
            </h1>
            <p className="mt-4 max-w-2xl text-ivory/80 text-sm sm:text-base">
              Reach out for Balmerol lubricant pricing, pack availability, workshop supply, or bulk distributor enquiries in Muzaffarpur, Bihar.
            </p>
          </LiquidReveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-white border border-forest/10 p-6 shadow-card space-y-5">
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 rounded-xl bg-racing/10 text-racing flex items-center justify-center shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">
                    Contact Number
                  </div>
                  <a
                    href={buildTelUrl(settings.contactNumber)}
                    className="mt-1 block font-grotesk font-bold text-xl text-forest hover:text-gold transition-colors"
                  >
                    {settings.contactNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-forest/10">
                <div className="h-11 w-11 rounded-xl bg-[#1f9d55]/10 text-[#1f9d55] flex items-center justify-center shrink-0">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">
                    WhatsApp Business
                  </div>
                  <a
                    href={buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block font-grotesk font-bold text-xl text-[#1f9d55] hover:underline"
                  >
                    {settings.whatsappNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-forest/10">
                <div className="h-11 w-11 rounded-xl bg-balmerol/10 text-balmerol flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">
                    Location
                  </div>
                  <p className="mt-1 font-manrope font-semibold text-base text-obsidian">
                    {settings.address}
                  </p>
                  <p className="mt-1 text-xs text-obsidian/55 italic">
                    {settings.streetAddressPlaceholder}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-forest/10">
                <div className="h-11 w-11 rounded-xl bg-gold/15 text-[#7d5e1f] flex items-center justify-center shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">
                    Opening Hours
                  </div>
                  <p className="mt-1 text-sm text-obsidian/75">
                    {settings.openingHours}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <RippleButton as="a" href={buildTelUrl(settings.contactNumber)} variant="forest">
                  <Phone className="h-4 w-4" />
                  Call Now
                </RippleButton>
                <RippleButton
                  as="a"
                  href={buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber })}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="whatsapp"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </RippleButton>
              </div>
            </div>

            {/* Google Maps Card (No fabricated coordinates) */}
            <div className="rounded-2xl bg-forest text-ivory p-6 shadow-luxury space-y-3">
              <div className="text-xs font-grotesk uppercase tracking-[0.2em] text-gold">
                Find Us in Muzaffarpur
              </div>
              {settings.mapEmbedUrl ? (
                <iframe
                  title="Laxmi Motors Map"
                  src={settings.mapEmbedUrl}
                  className="w-full h-52 rounded-xl border border-gold/25"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="rounded-xl border border-ivory/15 bg-obsidian/40 p-5 text-xs text-ivory/75 leading-relaxed">
                  Exact street address and Google Maps pin coordinates have not been supplied yet. Owner can add a verified Google Maps embed URL in the Admin Dashboard.
                </div>
              )}
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-grotesk font-semibold uppercase tracking-[0.16em] text-gold hover:underline"
              >
                Get Directions on Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-forest/10 p-7 sm:p-10 shadow-card">
              <h2 className="font-display text-3xl font-semibold text-obsidian">
                Send an Enquiry
              </h2>
              <p className="mt-2 text-sm text-obsidian/65">
                Your enquiry is saved directly to the Laxmi Motors admin dashboard for prompt follow-up.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-forest/15 bg-ivory px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 ..."
                      className="w-full rounded-xl border border-forest/15 bg-ivory px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-forest/15 bg-ivory px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
                      Product of Interest
                    </label>
                    <input
                      type="text"
                      value={form.productName}
                      onChange={(e) => setForm({ ...form, productName: e.target.value })}
                      placeholder="e.g. Balmerol Ultima Plus 15W-40"
                      className="w-full rounded-xl border border-forest/15 bg-ivory px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-grotesk uppercase tracking-[0.16em] text-forest mb-1.5">
                    Message / Requirement
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share required pack size, quantity, or vehicle/machinery details..."
                    className="w-full rounded-xl border border-forest/15 bg-ivory px-4 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
                  />
                </div>

                {status.ok && (
                  <div className="rounded-xl bg-racing/10 border border-racing/30 px-4 py-3 text-sm text-racing font-medium">
                    Thank you! Your enquiry has been sent to Laxmi Motors.
                  </div>
                )}
                {status.error && (
                  <div className="rounded-xl bg-balmerol/10 border border-balmerol/30 px-4 py-3 text-sm text-balmerol font-medium">
                    {status.error}
                  </div>
                )}

                <RippleButton type="submit" disabled={submitting} variant="gold" className="w-full sm:w-auto px-10 py-4">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Submit Enquiry'}
                </RippleButton>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
