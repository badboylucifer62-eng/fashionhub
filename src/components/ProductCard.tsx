import React, { useRef, useState } from 'react';
import { Box, GitCompare, Heart, Plus, Star } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { KIDS_AGE_GROUPS } from '../data/taxonomy';
import type { Product } from '../types/store';
import { GarmentVisual } from './GarmentVisual';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, addToCart, toggleWishlist, isWishlisted, compareIds, toggleCompare } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const discountPct = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );
  const wishlisted = isWishlisted(product.id);
  const compared = compareIds.includes(product.id);
  const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)] || product.sizes[0];
  const ageLabel = product.ageGroup
    ? KIDS_AGE_GROUPS.find((a) => a.id === product.ageGroup)?.label
    : undefined;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 5.5).toFixed(2)),
      ry: Number((x * 5.5).toFixed(2)),
    });
  };

  const resetTilt = () => {
    if (tilt.rx !== 0 || tilt.ry !== 0) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={
        reduceMotion
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition:
                tilt.rx === 0 && tilt.ry === 0
                  ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 90ms linear',
            }
      }
      className="group flex flex-col bg-white will-change-transform"
    >
      {/* Studio Image Canvas */}
      <div
        className="relative aspect-[4/5] w-full overflow-hidden border border-neutral-200/70 group-hover:border-[#C6A76E]/70 transition-colors duration-300"
        style={{ backgroundColor: product.backdropTint || '#F4F4F2' }}
      >
        <button
          type="button"
          onClick={() => navigate('product', product.id)}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-neutral-900"
          aria-label={`View ${product.name}`}
        >
          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <GarmentVisual
              silhouette={product.silhouette}
              colorHex={activeColor.hex}
              accentHex={activeColor.accentHex}
              pattern={product.pattern}
              backdropTint={product.backdropTint}
              imageUrl={product.galleryImages?.[0]}
            />
          </div>
        </button>

        {/* Quiet Corner Controls (Wishlist + Compare) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => void toggleWishlist(product.id)}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="w-9 h-9 bg-white/95 hover:bg-[#0F0F10] hover:text-white flex items-center justify-center border border-neutral-200/80 transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                wishlisted ? 'fill-[#C6A76E] text-[#C6A76E]' : 'text-current'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            title={compared ? 'Remove from Compare' : 'Compare piece'}
            aria-label={compared ? `Remove ${product.name} from comparison` : `Add ${product.name} to comparison`}
            className={`w-9 h-9 flex items-center justify-center border transition-colors cursor-pointer ${
              compared
                ? 'bg-[#0F0F10] text-[#C6A76E] border-[#C6A76E]'
                : 'bg-white/95 text-neutral-700 border-neutral-200/80 opacity-0 group-hover:opacity-100 hover:bg-[#0F0F10] hover:text-white'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Minimal Status Indicator */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.stock <= 12 && (
            <span className="bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 uppercase tracking-wider border border-neutral-200">
              Limited Run
            </span>
          )}
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[#0F0F10]/90 text-[#C6A76E] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 border border-[#C6A76E]/40">
            <Box className="w-3 h-3" />
            <span>360&deg; 3D Ready</span>
          </span>
        </div>

        {/* Quick Add Action Bar */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => void addToCart(product, defaultSize, activeColor.name, 1)}
            className="w-full py-2.5 px-3 bg-[#0F0F10]/95 hover:bg-[#8A6C3A] text-white text-xs font-medium tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:bg-neutral-400"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Quick Add &middot; {defaultSize}</span>
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="pt-3.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 tracking-wide uppercase">
          <span className="truncate">
            {ageLabel ? `${ageLabel} · ` : ''}
            {product.subcategory || product.category}
          </span>
          <span className="inline-flex items-center gap-1 text-neutral-800 shrink-0 tabular-nums">
            <Star className="w-3 h-3 fill-[#C6A76E] text-[#C6A76E]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate('product', product.id)}
          className="text-left text-[15px] font-medium text-neutral-950 leading-snug line-clamp-1 hover:text-[#8A6C3A] transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        {/* Price Line */}
        <div className="flex items-baseline gap-2.5 tabular-nums">
          <span className="text-[15px] font-semibold text-neutral-950">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {discountPct > 0 && (
            <>
              <span className="text-xs text-neutral-400 line-through">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs font-semibold text-[#8A6C3A]">
                {discountPct}% off
              </span>
            </>
          )}
        </div>

        {/* Interactive Color Swatches */}
        <div className="flex items-center gap-1.5 pt-1">
          {product.colors.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setSelectedColorIdx(idx)}
              title={c.name}
              aria-label={`Select color ${c.name}`}
              className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                idx === selectedColorIdx
                  ? 'border-neutral-950 scale-110 ring-1 ring-[#C6A76E] ring-offset-1'
                  : 'border-neutral-300 hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
};
