import React from 'react';
import { ArrowLeft, GitCompare, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { GarmentVisual } from '../components/GarmentVisual';
import { useStore } from '../context/StoreContext';

export const ComparePage: React.FC = () => {
  const { products, compareIds, toggleCompare, clearCompare, addToCart, navigate } = useStore();

  const comparedProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="bg-white min-h-[75vh]">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8A6C3A] font-semibold mb-1.5">
              Side-by-Side Specification Matrix
            </p>
            <h1 className="font-display text-4xl font-semibold text-neutral-950">
              Compare Pieces ({comparedProducts.length}/4)
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:text-[#8A6C3A] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Browsing</span>
            </button>
            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs text-red-700 hover:underline font-medium cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        {comparedProducts.length === 0 ? (
          <div className="border border-neutral-200 py-16 px-6 text-center max-w-xl mx-auto space-y-4">
            <GitCompare className="w-8 h-8 text-neutral-400 mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              No pieces queued for comparison
            </h2>
            <p className="text-sm text-neutral-600">
              Click the compare icon on any product card across Men, Women, or Kids to inspect fabric, fit, pricing, and ratings side by side.
            </p>
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="px-6 py-3 bg-[#0F0F10] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8A6C3A] transition-colors cursor-pointer"
            >
              Explore Collections
            </button>
          </div>
        ) : (
          <div className="border border-neutral-200 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#FAF9F7]">
                  <th className="w-48 p-5 text-xs uppercase tracking-wider text-neutral-500 font-semibold align-top">
                    Specification
                  </th>
                  {comparedProducts.map((p) => (
                    <th key={p.id} className="p-5 align-top border-l border-neutral-200 min-w-[220px]">
                      <div className="space-y-3">
                        <div className="relative aspect-[4/5] w-full max-w-[180px] border border-neutral-200 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => navigate('product', p.id)}
                            className="w-full h-full block cursor-pointer"
                          >
                            <GarmentVisual
                              silhouette={p.silhouette}
                              colorHex={p.colors[0].hex}
                              accentHex={p.colors[0].accentHex}
                              pattern={p.pattern}
                              backdropTint={p.backdropTint}
                              imageUrl={p.galleryImages?.[0]}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompare(p.id)}
                            aria-label={`Remove ${p.name} from compare`}
                            className="absolute top-2 right-2 p-1.5 bg-white/95 border border-neutral-200 text-neutral-600 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#8A6C3A] font-semibold">
                            {p.brand}
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate('product', p.id)}
                            className="font-display text-xl font-semibold text-neutral-950 hover:text-[#8A6C3A] text-left cursor-pointer"
                          >
                            {p.name}
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Price</td>
                  {comparedProducts.map((p) => {
                    const disc = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
                    return (
                      <td key={p.id} className="p-4 border-l border-neutral-200 tabular-nums">
                        <span className="font-semibold text-neutral-950">₹{p.price.toLocaleString('en-IN')}</span>{' '}
                        {disc > 0 && (
                          <span className="text-xs text-[#8A6C3A] font-medium ml-1">({disc}% off)</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Department / Category</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 border-l border-neutral-200 capitalize text-neutral-700">
                      {p.department} &middot; {p.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Fabric Composition</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 border-l border-neutral-200 text-neutral-700">
                      {p.fabric}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Tailoring Fit</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 border-l border-neutral-200 text-neutral-700">
                      {p.fit}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Rating</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 border-l border-neutral-200 tabular-nums">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Star className="w-3.5 h-3.5 fill-[#C6A76E] text-[#C6A76E]" />
                        {p.rating.toFixed(1)} ({p.reviewCount} reviews)
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Available Sizes</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 border-l border-neutral-200 text-xs text-neutral-700">
                      {p.sizes.join(', ')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Stock Status</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-4 border-l border-neutral-200 text-xs font-medium text-[#8A6C3A]">
                      {p.stock > 0 ? `${p.stock} ready to ship` : 'Out of Stock'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-neutral-700 text-xs uppercase tracking-wider">Action</td>
                  {comparedProducts.map((p) => {
                    const sz = p.sizes[Math.min(1, p.sizes.length - 1)] || p.sizes[0];
                    return (
                      <td key={p.id} className="p-4 border-l border-neutral-200">
                        <button
                          type="button"
                          disabled={p.stock === 0}
                          onClick={() => void addToCart(p, sz, p.colors[0].name, 1)}
                          className="w-full py-2.5 px-3 bg-[#0F0F10] hover:bg-[#8A6C3A] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag ({sz})</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
