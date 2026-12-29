import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Database,
  ExternalLink,
  Inbox,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { RippleButton } from '../animations/LiquidEffects';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';
import { availabilityMeta, buildWhatsAppUrl, formatINR } from '../services/whatsapp';

const CATEGORIES = [
  'Engine Oils',
  'Gear Oils',
  'Hydraulic Oils',
  'Transmission Oils',
  'Automotive Lubricants',
  'Industrial Lubricants',
  'Greases',
  'Coolants',
  'Other Verified Products',
];

const GALLERY_SECTIONS = [
  'Shop Exterior',
  'Shop Interior',
  'Product Inventory',
  'Balmerol Stock',
  'Distributor Certificate',
];

const EMPTY_PRODUCT = {
  name: '',
  brand: 'Balmerol',
  category: 'Engine Oils',
  viscosityGrade: '',
  description: '',
  images: [],
  imageSource: 'pending',
  imageCaption: '',
  sellingPrice: '',
  mrp: '',
  availability: 'in_stock',
  verificationStatus: 'pending_review',
  sourceUrl: '',
  featured: false,
  variants: [{ packaging: '1 L', sellingPrice: '', mrp: '', stockStatus: 'in_stock', stockQuantity: '' }],
  specifications: [],
  applicationsText: '',
};

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const { settings, refreshSettings } = useStore();
  const [tab, setTab] = useState('products');
  const [health, setHealth] = useState(null);

  // Products
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [enrichMsg, setEnrichMsg] = useState('');

  // Enquiries
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryFilter, setEnquiryFilter] = useState('All');

  // Settings form
  const [settingsForm, setSettingsForm] = useState(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    caption: '',
    section: 'Balmerol Stock',
    featuredInHero: false,
    file: null,
  });
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadProducts = useCallback(async () => {
    const data = await api.getProducts({ search });
    setProducts(data.products || []);
  }, [search]);

  const loadEnquiries = useCallback(async () => {
    const data = await api.getEnquiries(enquiryFilter);
    setEnquiries(data.enquiries || []);
  }, [enquiryFilter]);

  useEffect(() => {
    api.getHealth().then(setHealth).catch(() => null);
  }, []);

  useEffect(() => {
    loadProducts().catch(() => null);
  }, [loadProducts]);

  useEffect(() => {
    if (tab === 'enquiries') loadEnquiries().catch(() => null);
  }, [tab, loadEnquiries]);

  useEffect(() => {
    if (settings) setSettingsForm(JSON.parse(JSON.stringify(settings)));
  }, [settings]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setEnrichMsg('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      brand: product.brand || 'Balmerol',
      category: product.category || 'Engine Oils',
      viscosityGrade: product.viscosityGrade || '',
      description: product.description || '',
      images: product.images || [],
      imageSource: product.imageSource || 'pending',
      imageCaption: product.imageCaption || '',
      sellingPrice: product.sellingPrice ?? '',
      mrp: product.mrp ?? '',
      availability: product.availability || 'in_stock',
      verificationStatus: product.verificationStatus || 'pending_review',
      sourceUrl: product.sourceUrl || '',
      featured: Boolean(product.featured),
      variants: product.variants?.length
        ? product.variants.map((v) => ({
            packaging: v.packaging || '',
            sellingPrice: v.sellingPrice ?? '',
            mrp: v.mrp ?? '',
            stockStatus: v.stockStatus || 'in_stock',
            stockQuantity: v.stockQuantity ?? '',
          }))
        : [{ packaging: '', sellingPrice: '', mrp: '', stockStatus: 'in_stock', stockQuantity: '' }],
      specifications: product.specifications || [],
      applicationsText: (product.applications || []).join('\n'),
    });
    setEnrichMsg('');
    setModalOpen(true);
  };

  const handleEnrichWithPython = async () => {
    if (!form.name.trim()) {
      setEnrichMsg('Enter a product name first.');
      return;
    }
    setEnrichMsg('Contacting Python enrichment service...');
    try {
      const { enriched } = await api.enrichProduct({
        name: form.name,
        description: form.description,
        category: form.category,
        viscosityGrade: form.viscosityGrade,
        sourceUrl: form.sourceUrl,
      });
      setForm((prev) => ({
        ...prev,
        name: enriched.normalizedName || prev.name,
        category: enriched.suggestedCategory || prev.category,
        viscosityGrade: enriched.viscosityGrade || prev.viscosityGrade,
        description: prev.description || enriched.suggestedDescription,
        specifications: enriched.formattedSpecs?.length ? enriched.formattedSpecs : prev.specifications,
        applicationsText:
          prev.applicationsText || (enriched.applications || []).join('\n'),
        sourceUrl: prev.sourceUrl || enriched.sourceUrl,
        verificationStatus: enriched.verificationStatus || prev.verificationStatus,
      }));
      setEnrichMsg(`Enriched! ${enriched.notes?.join(' ') || ''}`);
    } catch (err) {
      setEnrichMsg(err.message || 'Python service not reachable.');
    }
  };

  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadProductImage(file);
      setForm((prev) => ({
        ...prev,
        images: [res.url, ...prev.images],
        imageSource: 'owner_upload',
      }));
      showToast('Product image uploaded successfully.');
    } catch (err) {
      showToast(err.message || 'Upload failed.');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        sellingPrice: form.sellingPrice === '' ? null : Number(form.sellingPrice),
        mrp: form.mrp === '' ? null : Number(form.mrp),
        variants: form.variants
          .filter((v) => v.packaging.trim())
          .map((v) => ({
            packaging: v.packaging.trim(),
            sellingPrice: v.sellingPrice === '' ? null : Number(v.sellingPrice),
            mrp: v.mrp === '' ? null : Number(v.mrp),
            stockStatus: v.stockStatus,
            stockQuantity: v.stockQuantity === '' ? null : Number(v.stockQuantity),
          })),
        applications: form.applicationsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
      };
      delete payload.applicationsText;

      if (editingId) {
        await api.updateProduct(editingId, payload);
        showToast('Product updated.');
      } else {
        await api.createProduct(payload);
        showToast('Product created.');
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the catalogue?`)) return;
    try {
      await api.deleteProduct(id);
      showToast('Product deleted.');
      await loadProducts();
    } catch (err) {
      showToast(err.message || 'Delete failed.');
    }
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      await api.updateEnquiry(id, { status });
      await loadEnquiries();
      showToast('Enquiry status updated.');
    } catch (err) {
      showToast(err.message || 'Update failed.');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings(settingsForm);
      await refreshSettings();
      showToast('Business settings saved.');
    } catch (err) {
      showToast(err.message || 'Failed to save settings.');
    }
  };

  const handleGalleryUpload = async (e) => {
    e.preventDefault();
    if (!galleryForm.file) {
      showToast('Please select an image file first.');
      return;
    }
    const fd = new FormData();
    fd.append('image', galleryForm.file);
    fd.append('title', galleryForm.title || 'Laxmi Motors Photo');
    fd.append('caption', galleryForm.caption || '');
    fd.append('section', galleryForm.section);
    fd.append('featuredInHero', String(galleryForm.featuredInHero));
    try {
      await api.uploadGalleryImage(fd);
      await refreshSettings();
      setGalleryForm({ title: '', caption: '', section: 'Balmerol Stock', featuredInHero: false, file: null });
      showToast('Gallery image added.');
    } catch (err) {
      showToast(err.message || 'Upload failed.');
    }
  };

  const handleCertificateUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await api.uploadCertificate(file);
      await refreshSettings();
      showToast('Distributor certificate updated.');
    } catch (err) {
      showToast(err.message || 'Upload failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f4f0] text-obsidian">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-forest text-ivory border-b border-gold/25 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-racing border border-gold/50 flex items-center justify-center font-display font-bold text-gold">
              L
            </span>
            <div className="leading-tight">
              <div className="font-grotesk font-bold text-sm tracking-[0.14em]">
                LAXMI MOTORS ADMIN
              </div>
              <div className="text-[10px] text-gold uppercase tracking-[0.18em]">
                {admin?.email}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-ivory/25 px-3.5 py-1.5 text-xs font-grotesk hover:border-gold hover:text-gold transition-colors"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full bg-balmerol/90 hover:bg-balmerol px-3.5 py-1.5 text-xs font-grotesk font-semibold text-white transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-forest text-gold border border-gold/40 px-5 py-3 shadow-luxury text-sm font-medium">
            {toast}
          </div>
        )}

        {/* System Health Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-forest/10 p-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">Products</div>
              <div className="font-grotesk font-bold text-2xl text-forest">{products.length}</div>
            </div>
            <Package className="h-8 w-8 text-racing/40" />
          </div>
          <div className="rounded-2xl bg-white border border-forest/10 p-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">Database Mode</div>
              <div className="font-grotesk font-semibold text-sm text-forest mt-1">
                {health?.database || 'Checking...'}
              </div>
            </div>
            <Database className="h-7 w-7 text-gold" />
          </div>
          <div className="rounded-2xl bg-white border border-forest/10 p-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-grotesk uppercase tracking-[0.18em] text-obsidian/55">Python Service</div>
              <div
                className={`font-grotesk font-semibold text-sm mt-1 ${
                  health?.pythonService?.reachable ? 'text-racing' : 'text-balmerol'
                }`}
              >
                {health?.pythonService?.reachable ? 'Online (FastAPI)' : 'Offline (Optional)'}
              </div>
            </div>
            <Sparkles className="h-7 w-7 text-racing/40" />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-forest/15 pb-3">
          {[
            { id: 'products', label: 'Products & Inventory', icon: Package },
            { id: 'enquiries', label: 'Customer Enquiries', icon: Inbox },
            { id: 'business', label: 'Business, Gallery & Cert', icon: Building2 },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-grotesk font-semibold uppercase tracking-[0.14em] transition-all ${
                  active
                    ? 'bg-forest text-gold shadow-sm'
                    : 'bg-white text-obsidian/70 border border-forest/10 hover:border-racing'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ==================== TAB: PRODUCTS ==================== */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-obsidian/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search catalogue..."
                  className="w-full rounded-xl border border-forest/15 bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-racing"
                />
              </div>
              <RippleButton variant="gold" onClick={openCreateModal}>
                <Plus className="h-4 w-4" /> Add Product
              </RippleButton>
            </div>

            <div className="rounded-2xl bg-white border border-forest/10 overflow-x-auto shadow-card">
              <table className="w-full text-left text-sm min-w-[760px]">
                <thead className="bg-forest/5 border-b border-forest/10 text-[11px] font-grotesk uppercase tracking-[0.16em] text-forest">
                  <tr>
                    <th className="px-4 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Packaging</th>
                    <th className="px-4 py-3.5">Selling Price</th>
                    <th className="px-4 py-3.5">Availability</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {products.map((p) => {
                    const avail = availabilityMeta(p.availability);
                    const price = formatINR(p.sellingPrice);
                    return (
                      <tr key={p._id} className="hover:bg-ivory/70">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            {p.images?.[0] ? (
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-11 w-11 rounded-lg object-cover border border-forest/10"
                              />
                            ) : (
                              <div className="h-11 w-11 rounded-lg bg-forest/10" />
                            )}
                            <div>
                              <div className="font-semibold text-obsidian">{p.brand} {p.name}</div>
                              <div className="text-xs text-obsidian/55">{p.viscosityGrade || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium">{p.category}</td>
                        <td className="px-4 py-3.5 text-xs text-obsidian/70">
                          {(p.variants || []).map((v) => v.packaging).join(', ') || '—'}
                        </td>
                        <td className="px-4 py-3.5 font-grotesk font-semibold text-forest">
                          {price || <span className="text-obsidian/50 font-normal">Contact for Price</span>}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-grotesk uppercase tracking-wider ${avail.className}`}>
                            {avail.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="inline-flex items-center gap-1 rounded-lg border border-forest/20 px-2.5 py-1.5 text-xs hover:bg-forest hover:text-ivory transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p._id, p.name)}
                            className="inline-flex items-center gap-1 rounded-lg border border-balmerol/30 px-2.5 py-1.5 text-xs text-balmerol hover:bg-balmerol hover:text-white transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB: ENQUIRIES ==================== */}
        {tab === 'enquiries' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['All', 'new', 'contacted', 'quoted', 'closed'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setEnquiryFilter(s)}
                  className={`rounded-full px-4 py-1.5 text-xs font-grotesk uppercase tracking-wider border ${
                    enquiryFilter === s
                      ? 'bg-forest text-gold border-forest'
                      : 'bg-white text-obsidian/70 border-forest/15'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {enquiries.length === 0 ? (
              <div className="rounded-2xl bg-white border border-forest/10 p-12 text-center text-obsidian/60">
                No customer enquiries in this status yet.
              </div>
            ) : (
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div
                    key={enq._id}
                    className="rounded-2xl bg-white border border-forest/10 p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-obsidian">{enq.customerName}</span>
                        <span className="text-xs font-grotesk text-racing">{enq.phone}</span>
                        {enq.packaging && (
                          <span className="rounded bg-gold/20 px-2 py-0.5 text-[10px] font-grotesk">
                            {enq.packaging}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-medium text-forest">
                        Product: {enq.productName}
                      </div>
                      {enq.message && <p className="text-sm text-obsidian/70">{enq.message}</p>}
                      <div className="text-[11px] text-obsidian/45">
                        {new Date(enq.createdAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={enq.status}
                        onChange={(e) => handleEnquiryStatus(enq._id, e.target.value)}
                        className="rounded-lg border border-forest/20 bg-ivory px-3 py-1.5 text-xs font-grotesk"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="quoted">Quoted</option>
                        <option value="closed">Closed</option>
                      </select>
                      <a
                        href={buildWhatsAppUrl({
                          whatsappNumber: enq.phone,
                          customMessage: `Hello ${enq.customerName}, thank you for contacting Laxmi Motors regarding ${enq.productName}.`,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-[#1f9d55] p-2 text-white hover:bg-[#198647]"
                        title="Reply on WhatsApp"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: BUSINESS, GALLERY & CERT ==================== */}
        {tab === 'business' && settingsForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-6 rounded-2xl bg-white border border-forest/10 p-6 shadow-card space-y-4"
            >
              <h2 className="font-display text-2xl font-semibold text-obsidian">
                Business Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Business Name</label>
                  <input
                    value={settingsForm.businessName || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Contact Number</label>
                  <input
                    value={settingsForm.contactNumber || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, contactNumber: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">WhatsApp Number</label>
                  <input
                    value={settingsForm.whatsappNumber || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Location</label>
                  <input
                    value={settingsForm.address || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Full Street Address</label>
                <input
                  value={settingsForm.streetAddressPlaceholder || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, streetAddressPlaceholder: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Opening Hours</label>
                <input
                  value={settingsForm.openingHours || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, openingHours: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Google Maps Embed URL</label>
                <input
                  value={settingsForm.mapEmbedUrl || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, mapEmbedUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/embed?..."
                  className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                />
              </div>

              <div className="pt-3 border-t border-forest/10 space-y-3">
                <h3 className="text-xs font-grotesk font-semibold uppercase tracking-wider text-racing">
                  Distributor Certificate Details
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={settingsForm.certificate?.validFrom || ''}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        certificate: { ...settingsForm.certificate, validFrom: e.target.value },
                      })
                    }
                    placeholder="Valid From"
                    className="rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  />
                  <input
                    value={settingsForm.certificate?.validTo || ''}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        certificate: { ...settingsForm.certificate, validTo: e.target.value },
                      })
                    }
                    placeholder="Valid To"
                    className="rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-2 rounded-lg border border-forest/20 px-3 py-2 text-xs font-grotesk cursor-pointer hover:bg-forest/5">
                  <Upload className="h-3.5 w-3.5" />
                  Replace Certificate Image
                  <input type="file" accept="image/*" onChange={handleCertificateUpload} className="hidden" />
                </label>
              </div>

              <RippleButton type="submit" variant="forest">Save Business Settings</RippleButton>
            </form>

            {/* Gallery Management */}
            <div className="lg:col-span-6 space-y-5">
              <form
                onSubmit={handleGalleryUpload}
                className="rounded-2xl bg-white border border-forest/10 p-6 shadow-card space-y-3"
              >
                <h2 className="font-display text-2xl font-semibold text-obsidian">
                  Upload Shop Photograph
                </h2>
                <input
                  required
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  placeholder="Photo title"
                  className="w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                />
                <input
                  value={galleryForm.caption}
                  onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                  placeholder="Short caption"
                  className="w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3 items-center">
                  <select
                    value={galleryForm.section}
                    onChange={(e) => setGalleryForm({ ...galleryForm, section: e.target.value })}
                    className="rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-sm"
                  >
                    {GALLERY_SECTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={galleryForm.featuredInHero}
                      onChange={(e) =>
                        setGalleryForm({ ...galleryForm, featuredInHero: e.target.checked })
                      }
                    />
                    Show in Hero Slideshow
                  </label>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setGalleryForm({ ...galleryForm, file: e.target.files?.[0] || null })}
                  className="block w-full text-xs"
                />
                <RippleButton type="submit" variant="gold">
                  <Upload className="h-4 w-4" /> Upload to Gallery
                </RippleButton>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(settings.galleryImages || []).map((g) => (
                  <div key={g._id} className="relative rounded-xl overflow-hidden bg-white border border-forest/10">
                    <img src={g.url} alt={g.title} className="h-28 w-full object-cover" />
                    <div className="p-2 text-[11px] font-medium truncate">{g.title}</div>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteGalleryImage(g._id);
                        await refreshSettings();
                        showToast('Image removed from gallery.');
                      }}
                      className="absolute top-1.5 right-1.5 rounded-full bg-obsidian/75 text-white p-1 hover:bg-balmerol"
                      aria-label="Remove image"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== PRODUCT MODAL ==================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-obsidian/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-8">
          <div className="w-full max-w-3xl rounded-3xl bg-white shadow-luxury p-6 sm:p-8 my-6">
            <div className="flex items-center justify-between border-b border-forest/10 pb-4 mb-5">
              <h2 className="font-display text-2xl font-semibold text-obsidian">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-forest/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Product Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Race 4T 20W-40"
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleEnrichWithPython}
                  className="inline-flex items-center gap-1.5 rounded-full bg-racing/10 text-racing border border-racing/25 px-4 py-1.5 text-xs font-grotesk font-semibold hover:bg-racing hover:text-ivory transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Enrich via Python Service
                </button>
                {enrichMsg && <span className="text-xs text-obsidian/70">{enrichMsg}</span>}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Viscosity / Grade</label>
                  <input
                    value={form.viscosityGrade}
                    onChange={(e) => setForm({ ...form, viscosityGrade: e.target.value })}
                    placeholder="15W-40"
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Net Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                    placeholder="Leave blank"
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">MRP (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Availability</label>
                  <select
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="on_order">On Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2"
                />
              </div>

              {/* Variants */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">Packaging Variants</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: [
                          ...prev.variants,
                          { packaging: '', sellingPrice: '', mrp: '', stockStatus: 'in_stock', stockQuantity: '' },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-racing hover:underline"
                  >
                    + Add Variant
                  </button>
                </div>
                {form.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      value={v.packaging}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], packaging: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="Size (e.g. 900 ml)"
                      className="col-span-4 rounded-lg border border-forest/15 bg-ivory px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min="0"
                      value={v.sellingPrice}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], sellingPrice: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="Price ₹"
                      className="col-span-3 rounded-lg border border-forest/15 bg-ivory px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min="0"
                      value={v.mrp}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], mrp: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="MRP ₹"
                      className="col-span-2 rounded-lg border border-forest/15 bg-ivory px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min="0"
                      value={v.stockQuantity}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx] = { ...next[idx], stockQuantity: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="Qty"
                      className="col-span-2 rounded-lg border border-forest/15 bg-ivory px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.filter((_, i) => i !== idx),
                        }))
                      }
                      className="col-span-1 text-balmerol hover:opacity-70"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Image Upload */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <label className="inline-flex items-center gap-2 rounded-lg border border-forest/20 px-3 py-2 text-xs font-grotesk cursor-pointer hover:bg-forest/5">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Product Image
                  <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
                </label>
                {form.images.map((url, idx) => (
                  <div key={url + idx} className="relative">
                    <img src={url} alt="" className="h-12 w-12 rounded-lg object-cover border" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, i) => i !== idx),
                        }))
                      }
                      className="absolute -top-1.5 -right-1.5 rounded-full bg-balmerol text-white p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-[11px] font-grotesk uppercase tracking-wider text-forest">
                  Applications (one per line)
                </label>
                <textarea
                  rows={2}
                  value={form.applicationsText}
                  onChange={(e) => setForm({ ...form, applicationsText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <input
                  value={form.sourceUrl}
                  onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                  placeholder="Official Balmerol source URL"
                  className="rounded-xl border border-forest/15 bg-ivory px-3 py-2 text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Feature on Homepage
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-forest/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-forest/20 px-5 py-2.5 text-xs font-grotesk uppercase tracking-wider"
                >
                  Cancel
                </button>
                <RippleButton type="submit" disabled={saving} variant="forest">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </RippleButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
