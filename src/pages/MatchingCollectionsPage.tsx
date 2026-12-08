import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Layers, ShoppingBag, Sparkles } from 'lucide-react';
import { GarmentVisual } from '../components/GarmentVisual';
import { MATCHING_SETS } from '../data/catalog';
import { MATCHING_CATEGORY_META } from '../data/taxonomy';
import { useStore } from '../context/StoreContext';
import type { MatchingCuratedSet } from '../types/store';

export const MatchingCollectionsPage: React.FC = () => {
  const { products, navigate, addToCart, pushToast } = useStore();
  const [activeType, setActiveType] = useState<'all' | MatchingCuratedSet['type']>('all');

  const visibleSets = useMemo(() => {
    if (activeType === 'all') return MATCHING_SETS;
    return MATCHING_SETS.filter((s) => s.type === activeType);
  }, [activeType]);

  const handleAddCompleteSet = async (setItem: MatchingCuratedSet) => {
    const pieces = setItem.productIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    for (const p of pieces) {
      const sz = p.sizes[Math.min(1, p.sizes.length - 1)] || p.sizes[0];
      const clr = p.colors[0]?.name || 'Default';
      await addToCart(p, sz, clr, 1);
    }
    pushToast(`Added complete "${setItem.title}" (${pieces.length} pieces) to bag.`, 'success');
  };

  return (
    <div className="bg-white min-h-[80vh]">
      {/* Dark Luxury Header */}
      <section className="bg-[#0F0F10] text-white border-b border-[#C6A76E]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C6A76E] font-semibold mb-2">
            Intelligent Wardrobe Curation
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl lg:text-5xl font-semibold text-white mb-3">
                Matching Fashion Collections
              </h1>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Color-harmonized ensembles engineered by Fashion Hub stylists—spanning tailored shirts &amp; trousers, tops &amp; skirts, couple wear, mother-daughter twinning, father-son edits, family capsules, and shoe-bag-jewellery pairings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('ai-studio')}
              className="px-6 py-3 bg-[#C6A76E] text-[#0F0F10] hover:bg-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors self-start lg:self-auto cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Create Custom Look in AI Studio</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveType('all')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              activeType === 'all'
                ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]'
                : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
            }`}
          >
            All Matching Looks ({MATCHING_SETS.length})
          </button>
          {MATCHING_CATEGORY_META.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveType(cat.id)}
              className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                activeType === cat.id
                  ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Matching Ensembles Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-10">
        {visibleSets.map((setItem) => {
          const pieces = setItem.productIds
            .map((id) => products.find((p) => p.id === id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));

          const combinedPrice = pieces.reduce((acc, p) => acc + p.price, 0);
          const categoryLabel =
            MATCHING_CATEGORY_META.find((m) => m.id === setItem.type)?.label || 'Curated Ensemble';

          return (
            <article
              key={setItem.id}
              className="border border-neutral-200 bg-white hover:border-[#C6A76E] transition-colors p-6 lg:p-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-neutral-200">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider text-[#8A6C3A] font-semibold mb-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{categoryLabel}</span>
                    <span>&middot;</span>
                    <span className="text-neutral-500">{setItem.occasion}</span>
                  </div>
                  <h2 className="font-display text-2xl lg:text-3xl font-semibold text-neutral-950">
                    {setItem.title}
                  </h2>
                  <p className="text-sm text-neutral-600 mt-1">{setItem.subtitle}</p>
                  <p className="text-xs text-neutral-500 mt-2">
                    Stylist Note: {setItem.stylingNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 shrink-0">
                  <div className="text-left lg:text-right tabular-nums">
                    <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                      Complete {pieces.length}-Piece Look
                    </p>
                    <p className="text-2xl font-semibold text-neutral-950">
                      ₹{combinedPrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleAddCompleteSet(setItem)}
                    className="px-6 py-3.5 bg-[#0F0F10] hover:bg-[#8A6C3A] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Complete Look</span>
                  </button>
                </div>
              </div>

              {/* Pieces inside the Set */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
                {pieces.map((p) => {
                  const clr = p.colors[0];
                  return (
                    <div
                      key={p.id}
                      className="border border-neutral-200/80 bg-[#FAF9F7] flex flex-col justify-between group"
                    >
                      <button
                        type="button"
                        onClick={() => navigate('product', p.id)}
                        className="aspect-[4/5] w-full overflow-hidden text-left cursor-pointer"
                      >
                        <GarmentVisual
                          silhouette={p.silhouette}
                          colorHex={clr.hex}
                          accentHex={clr.accentHex}
                          pattern={p.pattern}
                          backdropTint={p.backdropTint}
                          imageUrl={p.galleryImages?.[0]}
                        />
                      </button>

                      <div className="p-4 bg-white border-t border-neutral-200/80 space-y-2">
                        <p className="text-[10px] uppercase tracking-wider text-[#8A6C3A] font-semibold">
                          {p.department} &middot; {p.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('product', p.id)}
                          className="text-sm font-medium text-neutral-950 hover:text-[#8A6C3A] text-left line-clamp-1 cursor-pointer"
                        >
                          {p.name}
                        </button>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-sm font-semibold text-neutral-950 tabular-nums">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate('product', p.id)}
                            className="text-xs font-medium text-neutral-700 hover:text-[#8A6C3A] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Inspect</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}

        {/* Guarantee Strip */}
        <div className="bg-[#FAF9F7] border border-neutral-200 p-6 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-600">
          <div className="flex items-center gap-2 text-neutral-900 font-medium">
            <Check className="w-4 h-4 text-[#8A6C3A]" />
            <span>Every catalog piece includes coordinated Outfit Pairings on its Product Details Page.</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('collections')}
            className="underline underline-offset-4 font-semibold text-neutral-950 hover:text-[#8A6C3A] cursor-pointer"
          >
            Browse Individual Pieces
          </button>
        </div>
      </div>
    </div>
  );
};
