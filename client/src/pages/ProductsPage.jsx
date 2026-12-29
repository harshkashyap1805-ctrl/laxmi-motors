import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import { LiquidReveal } from '../animations/LiquidEffects';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';

const CATEGORIES = [
  'All',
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

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'name_asc', label: 'Alphabetical (A–Z)' },
  { value: 'name_desc', label: 'Alphabetical (Z–A)' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Recently Added' },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [packaging, setPackaging] = useState(searchParams.get('packaging') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [products, setProducts] = useState([]);
  const [packagingOptions, setPackagingOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCatalogue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getProducts({ search, category, packaging, sort });
      setProducts(data.products || []);
      setPackagingOptions(data.meta?.packagingOptions || []);
    } catch (err) {
      setError(err.message || 'Unable to load product catalogue. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  }, [search, category, packaging, sort]);

  useEffect(() => {
    const id = setTimeout(fetchCatalogue, 220);
    return () => clearTimeout(id);
  }, [fetchCatalogue]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (category && category !== 'All') next.set('category', category);
    if (packaging && packaging !== 'All') next.set('packaging', packaging);
    if (sort && sort !== 'featured') next.set('sort', sort);
    setSearchParams(next, { replace: true });
  }, [search, category, packaging, sort, setSearchParams]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setPackaging('All');
    setSort('featured');
  };

  const hasActiveFilters = search || category !== 'All' || packaging !== 'All' || sort !== 'featured';

  return (
    <div className="pt-20 bg-ivory min-h-screen">
      {/* Header Banner */}
      <section className="fluid-gradient-bg text-ivory py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LiquidReveal>
            <span className="text-xs font-grotesk font-semibold uppercase tracking-[0.24em] text-gold">
              Balmerol Product Catalogue
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
              Automotive &amp; Industrial Lubricants
            </h1>
            <p className="mt-4 max-w-2xl text-ivory/78 text-sm sm:text-base leading-relaxed">
              Browse verified Balmerol engine oils, gear oils, and greases stocked by Laxmi Motors. Products without owner-supplied pricing display “Contact for Price”.
            </p>
          </LiquidReveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search & Filter Control Panel */}
        <div className="rounded-2xl bg-white border border-forest/10 shadow-card p-5 sm:p-6 mb-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="h-4 w-4 text-forest/50 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Race 4T, Ultima Plus, 15W-40, grease..."
                className="w-full rounded-xl border border-forest/15 bg-ivory/70 pl-11 pr-9 py-3 text-sm focus:outline-none focus:border-racing focus:ring-2 focus:ring-racing/15"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian/40 hover:text-obsidian"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Packaging Filter */}
            <div className="md:col-span-3 relative">
              <Filter className="h-4 w-4 text-forest/50 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={packaging}
                onChange={(e) => setPackaging(e.target.value)}
                aria-label="Filter by packaging"
                className="w-full rounded-xl border border-forest/15 bg-ivory/70 pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-racing"
              >
                <option value="All">All Packaging</option>
                {packagingOptions.map((pkg) => (
                  <option key={pkg} value={pkg}>
                    {pkg}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-3 relative">
              <SlidersHorizontal className="h-4 w-4 text-forest/50 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="w-full rounded-xl border border-forest/15 bg-ivory/70 pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-racing"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear */}
            <div className="md:col-span-1 flex">
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="w-full rounded-xl border border-forest/15 px-3 py-3 text-xs font-grotesk font-semibold uppercase tracking-wider text-forest hover:bg-forest hover:text-ivory disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Clear all filters"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-grotesk font-medium uppercase tracking-[0.12em] transition-all border ${
                    active
                      ? 'bg-forest text-gold border-forest shadow-sm'
                      : 'bg-ivory text-obsidian/70 border-forest/15 hover:border-racing hover:text-racing'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Count Bar */}
        <div className="flex items-center justify-between mb-6 text-xs text-obsidian/65 font-grotesk uppercase tracking-[0.14em]">
          <span>{loading ? 'Updating catalogue...' : `Showing ${products.length} product${products.length === 1 ? '' : 's'}`}</span>
          {error && (
            <button
              type="button"
              onClick={fetchCatalogue}
              className="inline-flex items-center gap-1.5 text-balmerol hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          )}
        </div>

        {/* Results */}
        {error ? (
          <div className="rounded-2xl border border-balmerol/25 bg-balmerol/5 p-8 text-center">
            <p className="font-manrope font-semibold text-balmerol">{error}</p>
            <button
              type="button"
              onClick={fetchCatalogue}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-grotesk uppercase tracking-wider text-ivory"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="rounded-2xl bg-white border border-forest/10 h-[440px] animate-pulse p-5">
                <div className="w-full h-52 rounded-xl bg-forest/10 mb-4" />
                <div className="h-4 w-1/3 bg-forest/10 rounded mb-3" />
                <div className="h-6 w-2/3 bg-forest/10 rounded mb-3" />
                <div className="h-12 w-full bg-forest/10 rounded" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-forest/10 bg-white p-14 text-center">
            <h3 className="font-manrope font-bold text-xl text-obsidian">No matching products found</h3>
            <p className="mt-2 text-sm text-obsidian/65">
              Try clearing your filters or searching another viscosity grade, pack size, or product name.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-forest px-6 py-2.5 text-xs font-grotesk uppercase tracking-[0.14em] text-ivory hover:bg-racing transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product, index) => (
              <ProductCard key={product._id || product.slug} product={product} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
