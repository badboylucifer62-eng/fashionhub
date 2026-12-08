import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { DEPARTMENT_CATEGORIES } from '../data/catalog';
import { KIDS_AGE_GROUPS, MEN_TAXONOMY, SEASONAL_COLLECTIONS, WOMEN_TAXONOMY } from '../data/taxonomy';
import { useStore } from '../context/StoreContext';
import type { Department, KidsAgeGroup } from '../types/store';

interface CatalogPageProps {
  mode: 'men' | 'women' | 'kids' | 'new-arrivals' | 'collections' | 'offers';
}

type SortKey = 'popular' | 'newest' | 'price-asc' | 'price-desc';

const PAGE_STEP = 24;

const COLOR_FAMILIES = [
  { label: 'Black & Charcoal', keys: ['black', 'noir', 'onyx', 'charcoal', 'anthracite', 'graphite'] },
  { label: 'Ivory & Ecru', keys: ['ivory', 'white', 'chalk', 'ecru', 'alabaster', 'bone', 'oatmeal'] },
  { label: 'Navy & Indigo', keys: ['navy', 'indigo', 'midnight', 'blue', 'sky', 'chambray', 'stone'] },
  { label: 'Emerald & Sage', keys: ['emerald', 'forest', 'pine', 'sage', 'olive'] },
  { label: 'Tan & Espresso', keys: ['camel', 'tan', 'espresso', 'cognac', 'tortoise', 'sand', 'taupe', 'beige'] },
  { label: 'Rosewood & Crimson', keys: ['rose', 'crimson', 'cedar', 'burgundy', 'blush', 'pink', 'red', 'coral'] },
];

export const CatalogPage: React.FC<CatalogPageProps> = ({ mode }) => {
  const {
    products,
    customCategories,
    searchQuery,
    setSearchQuery,
    catalogPreset,
    clearCatalogPreset,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<KidsAgeGroup | 'all'>('all');
  const [selectedSeason, setSelectedSeason] = useState<string>('All Seasons');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColorFamily, setSelectedColorFamily] = useState<string>('All');
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [sortBy, setSortBy] = useState<SortKey>(mode === 'new-arrivals' ? 'newest' : 'popular');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_STEP);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync department / route changes + apply any Mega Menu or Spotlight preset cleanly
  useEffect(() => {
    setSelectedCategory(catalogPreset?.category || 'All');
    setSelectedSubcategory(catalogPreset?.subcategory || 'All');
    setSelectedAgeGroup(catalogPreset?.ageGroup || 'all');
    setSelectedSeason(catalogPreset?.season || 'All Seasons');
    setSelectedSize('All');
    setSelectedCollection('All');
    setSelectedBrand('All');
    setSelectedColorFamily('All');
    setVisibleCount(PAGE_STEP);
    setSortBy(mode === 'new-arrivals' ? 'newest' : 'popular');
    if (catalogPreset) {
      clearCatalogPreset();
    }
  }, [mode, catalogPreset]);

  const baseProducts = useMemo(() => {
    if (mode === 'men' || mode === 'women' || mode === 'kids') {
      return products.filter((p) => p.department === mode);
    }
    if (mode === 'new-arrivals') {
      return products.filter((p) => p.isNewArrival);
    }
    if (mode === 'offers') {
      return products.filter((p) => p.offerTag || p.originalPrice > p.price);
    }
    return products;
  }, [mode, products]);

  const categories = useMemo(() => {
    if (mode === 'men' || mode === 'women' || mode === 'kids') {
      const defaults = DEPARTMENT_CATEGORIES[mode as Department];
      const extras = customCategories
        .filter((c) => c.department === mode)
        .map((c) => c.name);
      return ['All', ...Array.from(new Set([...defaults, ...extras]))];
    }
    const set = new Set<string>(baseProducts.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [mode, baseProducts, customCategories]);

  const subcategories = useMemo(() => {
    if (selectedCategory === 'All') return [];
    const fromTax =
      mode === 'men'
        ? MEN_TAXONOMY.find((t) => t.category === selectedCategory)?.subcategories || []
        : mode === 'women'
        ? WOMEN_TAXONOMY.find((t) => t.category === selectedCategory)?.subcategories || []
        : [];
    const fromProducts = baseProducts
      .filter((p) => p.category === selectedCategory && p.subcategory)
      .map((p) => p.subcategory as string);
    const merged = Array.from(new Set([...fromTax, ...fromProducts]));
    return merged.length > 0 ? ['All', ...merged] : [];
  }, [mode, selectedCategory, baseProducts]);

  const brands = useMemo(() => {
    return ['All', ...Array.from(new Set(baseProducts.map((p) => p.brand)))];
  }, [baseProducts]);

  const sizes = useMemo(() => {
    const set = new Set<string>();
    baseProducts.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return ['All', ...Array.from(set)];
  }, [baseProducts]);

  const collections = useMemo(() => {
    const set = new Set<string>();
    baseProducts.forEach((p) => {
      if (p.collectionName) set.add(p.collectionName);
    });
    return ['All', ...Array.from(set)];
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = baseProducts.filter((p) => {
      if (q) {
        const matchesQuery =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subcategory || '').toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedSubcategory !== 'All' && p.subcategory !== selectedSubcategory) return false;
      if (selectedAgeGroup !== 'all' && p.ageGroup !== selectedAgeGroup) return false;
      if (selectedSeason !== 'All Seasons') {
        const matchesSeason =
          (p.seasonalCollections && p.seasonalCollections.includes(selectedSeason)) ||
          (p.seasonalEdit || '').toLowerCase().includes(selectedSeason.toLowerCase());
        if (!matchesSeason) return false;
      }
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (selectedSize !== 'All' && !p.sizes.includes(selectedSize)) return false;
      if (selectedCollection !== 'All' && p.collectionName !== selectedCollection) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (selectedColorFamily !== 'All') {
        const fam = COLOR_FAMILIES.find((f) => f.label === selectedColorFamily);
        if (fam) {
          const matchesColor = p.colors.some((c) =>
            fam.keys.some((k) => c.name.toLowerCase().includes(k))
          );
          if (!matchesColor) return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'newest') return b.createdAtOrder - a.createdAtOrder;
      return b.popularityScore - a.popularityScore;
    });
  }, [
    baseProducts,
    searchQuery,
    selectedCategory,
    selectedSubcategory,
    selectedAgeGroup,
    selectedSeason,
    selectedBrand,
    selectedSize,
    selectedColorFamily,
    selectedCollection,
    maxPrice,
    minRating,
    sortBy,
  ]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedSubcategory('All');
    setSelectedAgeGroup('all');
    setSelectedSeason('All Seasons');
    setSelectedBrand('All');
    setSelectedSize('All');
    setSelectedColorFamily('All');
    setSelectedCollection('All');
    setMinRating(0);
    setMaxPrice(25000);
    setVisibleCount(PAGE_STEP);
  };

  const pageMeta: Record<CatalogPageProps['mode'], { kicker: string; title: string; copy: string }> = {
    men: {
      kicker: 'Menswear Department · 9 Signature Categories',
      title: 'Men’s Collection',
      copy: 'Tailored blazers, Supima cotton essentials, Japanese selvedge denim, festive kurtas, activewear, footwear, and accessories.',
    },
    women: {
      kicker: 'Womenswear Department · 20 Signature Categories',
      title: 'Women’s Collection',
      copy: 'Western, maxi, mini & midi dresses, handloom Chanderi sarees, bridal lehengas, kurtis, blazers, footwear, handbags, and 22K vermeil jewellery.',
    },
    kids: {
      kicker: 'Junior Atelier · Ages 0–18 Years',
      title: 'Kids’ Collection',
      copy: 'Structured collections for Baby Boys & Baby Girls (0–2Y), Boys & Girls (2–12Y), and Teen Boys & Teen Girls (13–18Y).',
    },
    'new-arrivals': {
      kicker: 'Just Landed · Daily Drops',
      title: 'New Arrivals',
      copy: 'The latest studio releases across our Autumn/Winter tailoring, Summer Resort Linen, and Wedding capsules.',
    },
    collections: {
      kicker: 'Complete Archive',
      title: 'Curated Collections',
      copy: 'Browse all seasonal and signature collections—Summer, Winter, Wedding, Festival, Party Wear, and Luxury.',
    },
    offers: {
      kicker: 'Seasonal Privilege',
      title: 'Special Offers & Markdowns',
      copy: 'Curated wardrobe investments with seasonal savings. Stack with FASHION15 or ATELIER20 at checkout.',
    },
  };

  const meta = pageMeta[mode];

  const filterPanel = (
    <div className="space-y-6">
      {mode === 'kids' && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
            Kids Age Group
          </label>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedAgeGroup('all')}
              className={`text-left text-sm py-1 cursor-pointer ${
                selectedAgeGroup === 'all'
                  ? 'font-semibold text-neutral-950 underline underline-offset-4'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              All Age Groups (0–18Y)
            </button>
            {KIDS_AGE_GROUPS.map((ag) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => setSelectedAgeGroup(ag.id)}
                className={`text-left text-sm py-1 cursor-pointer ${
                  selectedAgeGroup === ag.id
                    ? 'font-semibold text-neutral-950 underline underline-offset-4'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                {ag.label} <span className="text-xs text-neutral-400">({ag.ageRange})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={mode === 'kids' ? 'pt-5 border-t border-neutral-200' : ''}>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
          Seasonal Collection
        </label>
        <select
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(e.target.value)}
          className="w-full px-3 py-2 border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:border-neutral-950"
        >
          {SEASONAL_COLLECTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-5 border-t border-neutral-200">
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
          Category
        </label>
        <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedSubcategory('All');
              }}
              className={`text-left text-sm py-1 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'font-semibold text-neutral-950 underline underline-offset-4'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {collections.length > 2 && (
        <div className="pt-5 border-t border-neutral-200">
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
            Atelier Capsule
          </label>
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:border-neutral-950"
          >
            {collections.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="pt-5 border-t border-neutral-200">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
            Max Price
          </label>
          <span className="text-xs font-semibold text-neutral-900 tabular-nums">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={25000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-neutral-900 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-neutral-500 mt-1 tabular-nums">
          <span>₹1,000</span>
          <span>₹25,000</span>
        </div>
      </div>

      <div className="pt-5 border-t border-neutral-200">
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
          Size
        </label>
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
          {sizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                selectedSize === sz
                  ? 'border-neutral-950 bg-neutral-950 text-white font-medium'
                  : 'border-neutral-300 text-neutral-700 hover:border-neutral-900'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-neutral-200">
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
          Color Palette
        </label>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedColorFamily('All')}
            className={`text-left text-sm py-0.5 cursor-pointer ${
              selectedColorFamily === 'All'
                ? 'font-semibold text-neutral-950'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            All Shades
          </button>
          {COLOR_FAMILIES.map((cf) => (
            <button
              key={cf.label}
              type="button"
              onClick={() => setSelectedColorFamily(cf.label)}
              className={`text-left text-sm py-0.5 cursor-pointer ${
                selectedColorFamily === cf.label
                  ? 'font-semibold text-neutral-950 underline underline-offset-4'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              {cf.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-neutral-200">
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
          Brand
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full px-3 py-2 border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:border-neutral-950"
        >
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-5 border-t border-neutral-200">
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2.5">
          Minimum Rating
        </label>
        <div className="flex flex-col gap-1.5">
          {[
            { label: 'All Ratings', value: 0 },
            { label: '4.5 ★ & above', value: 4.5 },
            { label: '4.8 ★ & above', value: 4.8 },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMinRating(opt.value)}
              className={`text-left text-sm py-0.5 cursor-pointer ${
                minRating === opt.value
                  ? 'font-semibold text-neutral-950'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full py-2.5 border border-neutral-300 text-xs font-medium uppercase tracking-wider text-neutral-700 hover:border-neutral-950 hover:text-neutral-950 transition-colors cursor-pointer"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Department Header */}
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-12">
          <p className="text-xs tracking-[0.18em] uppercase text-[#8A6C3A] font-semibold mb-2">
            {meta.kicker}
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl lg:text-5xl font-semibold text-neutral-950 mb-2">
                {meta.title}
              </h1>
              <p className="text-sm text-neutral-600 leading-relaxed">{meta.copy}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, brand..."
                  aria-label="Filter products"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort products"
                className="px-3.5 py-2 bg-white border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-neutral-950 cursor-pointer"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="newest">Sort: Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 border border-neutral-900 text-xs font-medium uppercase tracking-wider cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Horizontal Kids Age Group Strip (when in Kids mode) */}
          {mode === 'kids' && (
            <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedAgeGroup('all')}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  selectedAgeGroup === 'all'
                    ? 'bg-[#C6A76E] text-[#0F0F10] border-[#C6A76E] font-semibold'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                }`}
              >
                All Kids (0–18Y)
              </button>
              {KIDS_AGE_GROUPS.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setSelectedAgeGroup(ag.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    selectedAgeGroup === ag.id
                      ? 'bg-[#C6A76E] text-[#0F0F10] border-[#C6A76E] font-semibold'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                  }`}
                >
                  {ag.label} ({ag.ageRange})
                </button>
              ))}
            </div>
          )}

          {/* Horizontal Category Strip */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedSubcategory('All');
                  setVisibleCount(PAGE_STEP);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Subcategory Refinement Strip */}
          {subcategories.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold shrink-0 pr-1">
                Styles:
              </span>
              {subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`px-3 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    selectedSubcategory === sub
                      ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]'
                      : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-600'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Catalog Split */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex items-start gap-10">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-60 shrink-0 sticky top-24">
            {filterPanel}
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6 text-xs text-neutral-500">
              <p className="tabular-nums">
                Showing{' '}
                <span className="font-semibold text-neutral-900">
                  {Math.min(visibleProducts.length, filteredProducts.length)}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-neutral-900">
                  {filteredProducts.length}
                </span>{' '}
                {filteredProducts.length === 1 ? 'item' : 'items'}
                {selectedSeason !== 'All Seasons' ? ` · ${selectedSeason}` : ''}
              </p>
              {(selectedCategory !== 'All' ||
                selectedSubcategory !== 'All' ||
                selectedAgeGroup !== 'all' ||
                selectedSeason !== 'All Seasons' ||
                selectedBrand !== 'All' ||
                selectedSize !== 'All' ||
                selectedColorFamily !== 'All' ||
                minRating > 0 ||
                maxPrice < 25000 ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="underline underline-offset-4 text-neutral-800 hover:text-neutral-950 cursor-pointer"
                >
                  Clear active filters
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="border border-neutral-200 py-16 px-6 text-center">
                <p className="font-display text-2xl font-semibold text-neutral-900 mb-2">
                  No matching pieces found
                </p>
                <p className="text-sm text-neutral-600 mb-6">
                  Try widening your price range, clearing the subcategory or size filter, or browsing all collections.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 bg-[#111111] text-white text-xs font-medium uppercase tracking-wider cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {visibleProducts.length < filteredProducts.length && (
                  <div className="mt-12 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + PAGE_STEP)}
                      className="px-8 py-3.5 border border-[#0F0F10] text-neutral-950 hover:bg-[#0F0F10] hover:text-[#C6A76E] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Show More Pieces ({filteredProducts.length - visibleProducts.length} Remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative ml-auto w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-200">
              <span className="text-sm font-semibold uppercase tracking-wider">Filter Catalog</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-neutral-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
