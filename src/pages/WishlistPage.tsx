import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { products, wishlist, navigate, addToCart, toggleWishlist } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="bg-white min-h-[70vh]">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">
            Saved Wardrobe
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="font-display text-4xl font-semibold text-neutral-950">
              Your Wishlist ({savedProducts.length})
            </h1>
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="text-xs font-semibold uppercase tracking-wider text-neutral-900 underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        {savedProducts.length === 0 ? (
          <div className="border border-neutral-200 py-16 px-6 text-center max-w-xl mx-auto">
            <Heart className="w-8 h-8 text-neutral-400 mx-auto mb-4" />
            <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-2">
              No saved items yet
            </h2>
            <p className="text-sm text-neutral-600 mb-6">
              Tap the heart icon on any piece across Men, Women, or Kids to curate your shortlist.
            </p>
            <button
              type="button"
              onClick={() => navigate('new-arrivals')}
              className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1B4332] transition-colors cursor-pointer"
            >
              Explore New Arrivals
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {savedProducts.map((product) => (
              <div key={product.id} className="flex flex-col gap-3">
                <ProductCard product={product} />
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      void addToCart(
                        product,
                        product.sizes[Math.min(1, product.sizes.length - 1)] || product.sizes[0],
                        product.colors[0].name,
                        1
                      )
                    }
                    className="flex-1 py-2.5 bg-[#111111] text-white text-xs font-medium uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:bg-[#1B4332] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleWishlist(product.id)}
                    className="px-3.5 py-2.5 border border-neutral-300 text-xs text-neutral-700 hover:border-neutral-950 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
