import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { GarmentVisual } from '../components/GarmentVisual';
import { useStore } from '../context/StoreContext';

export const CartPage: React.FC = () => {
  const {
    products,
    coupons,
    cart,
    cartTotals,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCouponCode(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  return (
    <div className="bg-white min-h-[75vh]">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-2">
            Shopping Bag
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="font-display text-4xl font-semibold text-neutral-950">
              Your Bag ({cartTotals.itemCount})
            </h1>
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="text-xs font-semibold uppercase tracking-wider text-neutral-900 underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        {cart.length === 0 ? (
          <div className="border border-neutral-200 py-16 px-6 text-center max-w-xl mx-auto">
            <ShoppingBag className="w-8 h-8 text-neutral-400 mx-auto mb-4" />
            <h2 className="font-display text-2xl font-semibold text-neutral-900 mb-2">
              Your shopping bag is empty
            </h2>
            <p className="text-sm text-neutral-600 mb-6">
              Explore tailored menswear, silk sarees, dresses, and organic cotton staples to begin your order.
            </p>
            <button
              type="button"
              onClick={() => navigate('new-arrivals')}
              className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1B4332] transition-colors cursor-pointer"
            >
              Shop New Arrivals
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const colorObj =
                  product.colors.find((c) => c.name === item.selectedColor) || product.colors[0];

                return (
                  <div
                    key={item.id}
                    className="py-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('product', product.id)}
                      className="w-28 aspect-[4/5] bg-[#F4F4F2] shrink-0 overflow-hidden cursor-pointer"
                    >
                      <GarmentVisual
                        silhouette={product.silhouette}
                        colorHex={colorObj.hex}
                        accentHex={colorObj.accentHex}
                        pattern={product.pattern}
                        backdropTint={product.backdropTint}
                        imageUrl={product.galleryImages?.[0]}
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                        {product.brand} &middot; {product.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('product', product.id)}
                        className="text-base font-medium text-neutral-950 hover:underline underline-offset-4 text-left mt-0.5 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                        <span>Size: {item.selectedSize}</span>
                        <span>&middot;</span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-neutral-300 inline-block"
                            style={{ backgroundColor: colorObj.hex }}
                          />
                          {item.selectedColor}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div className="inline-flex items-center border border-neutral-300 h-9">
                          <button
                            type="button"
                            onClick={() => void updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-full flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-9 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => void updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-full flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => void removeFromCart(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-950 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    <div className="sm:text-right tabular-nums shrink-0">
                      <p className="text-base font-semibold text-neutral-950">
                        ₹{(product.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                      {product.originalPrice > product.price && (
                        <p className="text-xs text-neutral-400 line-through">
                          ₹{(product.originalPrice * item.quantity).toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary & Coupon Box */}
            <aside className="lg:col-span-4 border border-neutral-200 bg-[#FAF9F7] p-6 lg:p-8 space-y-6 lg:sticky lg:top-24">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Order Summary
              </h2>

              {/* Coupon Form */}
              <div className="space-y-2.5">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. FASHION15)"
                    aria-label="Coupon code"
                    className="flex-1 px-3 py-2 bg-white border border-neutral-300 text-xs uppercase tracking-wider focus:outline-none focus:border-neutral-950"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider cursor-pointer"
                  >
                    Apply
                  </button>
                </form>

                {couponFeedback && (
                  <p
                    className={`text-xs ${
                      couponFeedback.ok ? 'text-[#1B4332]' : 'text-red-700'
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}

                {appliedCoupon && (
                  <div className="flex items-center justify-between bg-white border border-[#1B4332]/30 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1B4332]">
                      <Tag className="w-3.5 h-3.5" />
                      {appliedCoupon.code} applied
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-neutral-500 hover:text-neutral-950 underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="pt-1 flex flex-wrap gap-2">
                  {coupons.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        const res = applyCouponCode(c.code);
                        setCouponFeedback(res);
                      }}
                      className="text-[11px] text-neutral-600 hover:text-neutral-950 underline underline-offset-2 cursor-pointer"
                    >
                      Use {c.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-4 border-t border-neutral-200 text-sm tabular-nums">
                <div className="flex justify-between text-neutral-600">
                  <span>Total MRP</span>
                  <span>₹{cartTotals.mrpTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#1B4332]">
                  <span>Catalog Discount</span>
                  <span>&minus;₹{cartTotals.productSavings.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-neutral-900 font-medium">
                  <span>Subtotal</span>
                  <span>₹{cartTotals.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {cartTotals.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#1B4332]">
                    <span>Coupon Savings</span>
                    <span>&minus;₹{cartTotals.couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Standard Shipping</span>
                  <span>
                    {cartTotals.shippingFee === 0
                      ? 'Complimentary'
                      : `₹${cartTotals.shippingFee.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-300 text-base font-semibold text-neutral-950">
                  <span>Estimated Total</span>
                  <span>₹{cartTotals.finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {cartTotals.shippingFee > 0 && (
                <p className="text-xs text-neutral-500">
                  Add ₹{(2999 - (cartTotals.subtotal - cartTotals.couponDiscount)).toLocaleString('en-IN')} more for complimentary express shipping.
                </p>
              )}

              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="w-full py-3.5 bg-[#111111] hover:bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
