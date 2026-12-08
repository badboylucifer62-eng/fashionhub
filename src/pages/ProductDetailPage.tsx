import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  Compass,
  GitCompare,
  Heart,
  Layers,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { motion } from 'motion/react';
import { GarmentVisual } from '../components/GarmentVisual';
import { Product3DViewer } from '../components/Product3DViewer';
import { ProductCard } from '../components/ProductCard';
import { KIDS_AGE_GROUPS } from '../data/taxonomy';
import { useStore } from '../context/StoreContext';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    compareIds,
    toggleCompare,
    reviewsByProduct,
    submitReview,
    user,
    isVerifiedUser,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[Math.min(1, product.sizes.length - 1)] || product.sizes[0]
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  // 0 = 360° Interactive 3D Studio; 1 = Studio Front; 2 = Tailoring Detail; 3 = Textile Weave; 4 = Editorial Lookbook; 5+ = Extra Uploaded Gallery URLs
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number>(0);

  const [zoomActive, setZoomActive] = useState<boolean>(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)] || product.sizes[0]);
    setSelectedColorIdx(0);
    setQuantity(1);
    setActiveGalleryIdx(0);
    setZoomActive(false);
  }, [product.id]);

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const wishlisted = isWishlisted(product.id);
  const compared = compareIds.includes(product.id);
  const discountPct = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const ageGroupLabel = useMemo(() => {
    if (!product.ageGroup) return null;
    const found = KIDS_AGE_GROUPS.find((ag) => ag.id === product.ageGroup);
    return found ? `${found.label} (${found.ageRange})` : product.ageGroup;
  }, [product.ageGroup]);

  const reviews = reviewsByProduct[product.id] || [];

  const matchingProducts = useMemo(() => {
    const ids = product.matchingProductIds || [];
    const matched = ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p && p.id !== product.id));
    if (matched.length > 0) return matched.slice(0, 4);
    return products
      .filter((p) => p.id !== product.id && p.department === product.department && p.category !== product.category)
      .slice(0, 4);
  }, [products, product]);

  const relatedProducts = useMemo(() => {
    const matchSet = new Set(matchingProducts.map((m) => m.id));
    const explicitlyRelated = (product.relatedProductIds || [])
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p && p.id !== product.id && !matchSet.has(p.id)));
    if (explicitlyRelated.length >= 4) return explicitlyRelated.slice(0, 4);

    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          !matchSet.has(p.id) &&
          (p.department === product.department || p.collectionName === product.collectionName)
      )
      .slice(0, 4);
  }, [products, product, matchingProducts]);

  const extraImages = useMemo(
    () => (product.galleryImages || []).filter((url) => url.trim().length > 0),
    [product.galleryImages]
  );

  const galleryItems = useMemo(() => {
    const base = [
      { key: '3d', label: '360° 3D Studio', type: '3d' as const },
      { key: 'front', label: 'Studio Front', type: 'front' as const },
      { key: 'detail', label: 'Tailoring Detail', type: 'detail' as const },
      { key: 'fabric', label: 'Textile Weave', type: 'fabric' as const },
      { key: 'lookbook', label: 'Editorial Lookbook', type: 'lookbook' as const },
    ];
    const extras = extraImages.map((url, i) => ({
      key: `extra_${i}`,
      label: `Studio Angle ${i + 1}`,
      type: 'extra' as const,
      url,
    }));
    return [...base, ...extras];
  }, [extraImages]);

  const activeItem = galleryItems[activeGalleryIdx] || galleryItems[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomActive || activeItem.type === '3d') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleBuyNow = async () => {
    await addToCart(product, selectedSize, activeColor.name, quantity);
    navigate('checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    if (reviewTitle.trim().length < 2 || reviewComment.trim().length < 5) {
      setReviewError('Please add a brief headline and at least 5 characters for your review.');
      return;
    }
    setReviewSubmitting(true);
    try {
      await submitReview(product.id, reviewRating, reviewTitle, reviewComment);
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        {/* Breadcrumb Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
            <button
              type="button"
              onClick={() => navigate(product.department)}
              className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-neutral-950 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="capitalize">{product.department}</span>
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() =>
                navigate(product.department, null, {
                  category: product.category,
                  ageGroup: product.ageGroup,
                })
              }
              className="hover:text-neutral-950 cursor-pointer"
            >
              {product.category}
            </button>
            {product.subcategory && (
              <>
                <span>/</span>
                <span>{product.subcategory}</span>
              </>
            )}
            <span>/</span>
            <span className="text-neutral-900 font-medium truncate">{product.name}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('showroom')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8A6C3A] hover:text-neutral-950 transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Open Virtual 3D Showroom</span>
          </button>
        </div>

        {/* Contiguous PDP Layout: 3D & Photography Gallery Left + Purchase Module Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Interactive 3D & Zoomable Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
              {galleryItems.map((item, idx) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveGalleryIdx(idx);
                    setZoomActive(false);
                  }}
                  aria-label={`View ${item.label}`}
                  className={`relative aspect-[4/5] w-16 sm:w-20 shrink-0 border overflow-hidden cursor-pointer transition-colors ${
                    activeGalleryIdx === idx
                      ? 'border-[#C6A76E] ring-1 ring-[#C6A76E]'
                      : 'border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {item.type === '3d' ? (
                    <div className="w-full h-full bg-[#0F0F10] text-white flex flex-col items-center justify-center gap-1.5 p-1">
                      <Box className="w-5 h-5 text-[#C6A76E]" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-[#C6A76E] text-center leading-tight">
                        360&deg; 3D
                      </span>
                    </div>
                  ) : item.type === 'lookbook' ? (
                    <img
                      src={product.lookbookImage}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : item.type === 'extra' ? (
                    <img
                      src={item.url}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <GarmentVisual
                      silhouette={product.silhouette}
                      colorHex={activeColor.hex}
                      accentHex={activeColor.accentHex}
                      pattern={product.pattern}
                      backdropTint={product.backdropTint}
                      imageUrl={item.type === 'front' ? product.galleryImages?.[0] : undefined}
                      viewMode={item.type}
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 min-w-0">
              {activeItem.type === '3d' ? (
                <div className="relative aspect-[4/5] w-full bg-[#F3F1EC] overflow-hidden border border-neutral-200/80 shadow-sm">
                  <Product3DViewer
                    silhouette={product.silhouette}
                    colorHex={activeColor.hex}
                    accentHex={activeColor.accentHex}
                    productName={product.name}
                    model3dUrl={product.model3dUrl}
                    fallbackImage={product.lookbookImage}
                  />
                </div>
              ) : (
                <div
                  onMouseMove={handleMouseMove}
                  onClick={() => setZoomActive((z) => !z)}
                  className={`relative aspect-[4/5] w-full bg-[#F4F4F2] overflow-hidden border border-neutral-200/70 ${
                    zoomActive ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                >
                  <div
                    className="w-full h-full transition-transform duration-200 ease-out"
                    style={{
                      transform: zoomActive ? 'scale(2.1)' : 'scale(1)',
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }}
                  >
                    {activeItem.type === 'lookbook' ? (
                      <img
                        src={product.lookbookImage}
                        alt={`${product.name} editorial lookbook`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : activeItem.type === 'extra' ? (
                      <img
                        src={activeItem.url}
                        alt={`${product.name} angle`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <GarmentVisual
                        silhouette={product.silhouette}
                        colorHex={activeColor.hex}
                        accentHex={activeColor.accentHex}
                        pattern={product.pattern}
                        backdropTint={product.backdropTint}
                        imageUrl={activeItem.type === 'front' ? product.galleryImages?.[0] : undefined}
                        viewMode={activeItem.type}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomActive((z) => !z);
                    }}
                    className="absolute bottom-4 right-4 px-3 py-1.5 bg-white/95 border border-neutral-200 text-xs font-medium text-neutral-900 inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    {zoomActive ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                    <span>{zoomActive ? 'Reset Zoom' : 'Click to Zoom'}</span>
                  </button>
                </div>
              )}

              <p className="text-xs text-neutral-500 mt-2.5">
                View: <span className="font-medium text-neutral-800">{activeItem.label}</span>
                {' · '}
                {activeItem.type === '3d'
                  ? 'Drag to orbit 360°, scroll to zoom, switch lighting, or upload a custom GLB model.'
                  : 'Click image and move cursor to inspect tailoring and weave.'}
              </p>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5 lg:sticky lg:top-24 space-y-6"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8A6C3A] font-semibold mb-1.5">
                {product.brand} &middot; {product.sku}
                {ageGroupLabel ? ` · ${ageGroupLabel}` : ''}
                {product.seasonalEdit ? ` · ${product.seasonalEdit}` : ''}
              </p>
              <h1 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950 leading-tight mb-3">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-1 font-medium text-neutral-900 tabular-nums">
                  <Star className="w-4 h-4 fill-[#C6A76E] text-[#C6A76E]" />
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-neutral-300">|</span>
                <span className="text-neutral-600 tabular-nums">
                  {product.reviewCount + Math.max(0, reviews.length - product.seedReviews.length)} Verified Reviews
                </span>
                <span className="text-neutral-300">|</span>
                <span className="text-[#8A6C3A] font-medium">
                  {product.stock > 0 ? `In Stock (${product.stock} ready)` : 'Out of Stock'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200">
              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-semibold text-neutral-950">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {discountPct > 0 && (
                  <>
                    <span className="text-base text-neutral-400 line-through">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-semibold text-[#8A6C3A]">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                Inclusive of all taxes. Complimentary express shipping above ₹2,999.
              </p>
            </div>

            <p className="text-sm text-neutral-700 leading-relaxed">{product.description}</p>

            {/* Color Selection */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold uppercase tracking-wider text-neutral-900">
                  Color: <span className="font-normal text-neutral-600">{activeColor.name}</span>
                </span>
                <span className="text-[11px] text-[#8A6C3A]">Updates 3D finish live</span>
              </div>
              <div className="flex items-center gap-3">
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select color ${c.name}`}
                    className={`w-8 h-8 rounded-full border transition-transform cursor-pointer ${
                      selectedColorIdx === idx
                        ? 'border-neutral-950 scale-110 ring-2 ring-[#C6A76E] ring-offset-2'
                        : 'border-neutral-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold uppercase tracking-wider text-neutral-900">
                  Select Size
                </span>
                <span className="text-neutral-500">{product.fit}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[52px] px-4 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#0F0F10] text-white border-[#0F0F10]'
                        : 'bg-white text-neutral-900 border-neutral-300 hover:border-[#C6A76E]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Primary Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center border border-neutral-300 h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => void addToCart(product, selectedSize, activeColor.name, quantity)}
                  className="flex-1 h-12 bg-[#0F0F10] hover:bg-[#8A6C3A] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:bg-neutral-400"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className="w-12 h-12 border border-neutral-300 hover:border-[#C6A76E] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlisted ? 'fill-[#C6A76E] text-[#C6A76E]' : 'text-neutral-700'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  aria-label="Compare piece"
                  title="Compare specifications"
                  className={`w-12 h-12 border flex items-center justify-center transition-colors cursor-pointer ${
                    compared
                      ? 'border-[#0F0F10] bg-[#0F0F10] text-[#C6A76E]'
                      : 'border-neutral-300 hover:border-[#C6A76E] text-neutral-700'
                  }`}
                >
                  <GitCompare className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => void handleBuyNow()}
                className="w-full h-12 border border-[#0F0F10] text-neutral-950 hover:bg-[#0F0F10] hover:text-[#C6A76E] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Buy Now &middot; Express Checkout
              </button>
            </div>

            {/* Fabric & Care Specs */}
            <div className="pt-6 border-t border-neutral-200 space-y-3 text-xs text-neutral-600">
              <div className="flex justify-between gap-4">
                <span className="font-semibold text-neutral-900">Material Composition</span>
                <span className="text-right">{product.fabric}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-semibold text-neutral-900">Garment Care</span>
                <span className="text-right">{product.careInstructions}</span>
              </div>
              <div className="pt-3 flex flex-col gap-2 text-neutral-700">
                <p className="inline-flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#8A6C3A]" />
                  <span>Dispatched within 24 hours · Free 14-day exchanges</span>
                </p>
                <p className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8A6C3A]" />
                  <span>100% Authentic Craftsmanship Guarantee</span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Complete the Look — Intelligent Matching Outfit Recommendations */}
        {matchingProducts.length > 0 && (
          <section className="mt-16 pt-14 border-t border-neutral-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#8A6C3A] font-semibold mb-1">
                  Stylist Pairing &middot; Complete Outfit
                </p>
                <h2 className="font-display text-3xl font-semibold text-neutral-950">
                  Complete the Look — Matching Pairings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('matching')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-900 hover:text-[#8A6C3A] cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#8A6C3A]" />
                <span>View All Matching Sets</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {matchingProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Customer Reviews Section */}
        <section className="mt-16 pt-14 border-t border-neutral-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#8A6C3A] font-semibold mb-1.5">
                Community Feedback
              </p>
              <h2 className="font-display text-3xl font-semibold text-neutral-950 mb-4">
                Customer Reviews
              </h2>

              <form onSubmit={(e) => void handleReviewSubmit(e)} className="border border-neutral-200 p-6 bg-[#FAF9F7] space-y-4">
                <h3 className="text-sm font-semibold text-neutral-950">Write a Product Review</h3>
                {!user || !isVerifiedUser ? (
                  <div className="text-xs text-neutral-600 space-y-3">
                    <p>Sign in with a verified Fashion Hub account to publish a product review.</p>
                    <button
                      type="button"
                      onClick={() => navigate('account')}
                      className="px-4 py-2 bg-[#0F0F10] text-white text-xs font-medium cursor-pointer"
                    >
                      Sign In / Verify Account
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Rating
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            aria-label={`Rate ${star} stars`}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= reviewRating
                                  ? 'fill-[#C6A76E] text-[#C6A76E]'
                                  : 'text-neutral-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Review headline (e.g. Crisp drape and breathable fabric)"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                    />
                    <textarea
                      rows={3}
                      required
                      maxLength={600}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share details on sizing, fabric feel, and tailoring..."
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                    />
                    {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="px-5 py-2.5 bg-[#0F0F10] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8A6C3A] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
                    </button>
                  </>
                )}
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <div className="border border-neutral-200 p-8 text-sm text-neutral-600">
                  Be the first verified customer to share a review for {product.name}.
                </div>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="border border-neutral-200 p-6">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < r.rating ? 'fill-[#C6A76E] text-[#C6A76E]' : 'text-neutral-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-semibold text-neutral-950">{r.title}</span>
                      </div>
                      <span className="text-xs text-neutral-500">{r.createdAtLabel}</span>
                    </div>
                    <p className="text-sm text-neutral-700 leading-relaxed mb-3">{r.comment}</p>
                    <p className="text-xs text-neutral-500 inline-flex items-center gap-1.5">
                      <span className="font-medium text-neutral-800">{r.authorName}</span>
                      {r.verifiedPurchase && (
                        <>
                          <span>&middot;</span>
                          <span className="inline-flex items-center gap-1 text-[#8A6C3A] font-medium">
                            <Check className="w-3 h-3" /> Verified Buyer
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-16 pt-14 border-t border-neutral-200">
          <h2 className="font-display text-3xl font-semibold text-neutral-950 mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
