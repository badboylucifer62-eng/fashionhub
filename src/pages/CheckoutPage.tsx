import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderItemSummary, OrderRecord } from '../types/store';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC = () => {
  const {
    products,
    user,
    isVerifiedUser,
    displayName,
    userPhone,
    cart,
    cartTotals,
    appliedCoupon,
    applyCouponCode,
    addresses,
    saveAddress,
    placeOrder,
    navigate,
  } = useStore();

  const [customerName, setCustomerName] = useState(displayName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(userPhone || '+91 ');

  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'same_day'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi' | 'cod'>('razorpay');
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean>(false);
  const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (displayName && !customerName) setCustomerName(displayName);
    if (user?.email && !customerEmail) setCustomerEmail(user.email);
    if (userPhone && customerPhone.trim() === '+91') setCustomerPhone(userPhone);
  }, [displayName, user, userPhone, customerName, customerEmail, customerPhone]);

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === 'new') {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    fetch('/api/payments/razorpay/config')
      .then((r) => r.json())
      .then((data) => {
        setRazorpayConfigured(Boolean(data?.configured));
        setRazorpayKeyId(data?.keyId || null);
      })
      .catch(() => {
        setRazorpayConfigured(false);
      });
  }, []);

  const deliveryFee =
    deliveryMethod === 'same_day'
      ? 349
      : deliveryMethod === 'express'
      ? 199
      : cartTotals.shippingFee;

  const finalOrderTotal = Math.max(
    0,
    cartTotals.subtotal - cartTotals.couponDiscount + deliveryFee
  );

  if (confirmedOrder) {
    return (
      <div className="bg-[#FAF9F7] min-h-[75vh] py-14 px-4">
        <div className="max-w-2xl mx-auto bg-white border border-neutral-200 p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[#1B4332]">
            <CheckCircle2 className="w-7 h-7" />
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold">
                Order Confirmed
              </p>
              <h1 className="font-display text-3xl font-semibold text-neutral-950">
                Order #{confirmedOrder.orderNumber} Confirmed — Preparing Shipment
              </h1>
            </div>
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed">
            Thank you, {confirmedOrder.customerName}. Your order has been recorded and dispatched to our atelier fulfillment desk.
          </p>

          <div className="border-t border-b border-neutral-200 py-5 space-y-3 text-sm">
            {confirmedOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex justify-between">
                <span>
                  {item.name} ({item.selectedSize}, {item.selectedColor}) &times; {item.quantity}
                </span>
                <span className="font-medium tabular-nums">
                  ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-neutral-600">
              <span>Payment Method</span>
              <span className="uppercase">{confirmedOrder.paymentMethod} &middot; {confirmedOrder.paymentStatus.replace('_', ' ')}</span>
            </div>
            {confirmedOrder.razorpayPaymentId && (
              <div className="flex justify-between text-neutral-600">
                <span>Razorpay Reference</span>
                <span>{confirmedOrder.razorpayPaymentId}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold text-neutral-950 pt-2 border-t border-neutral-200">
              <span>Total Amount</span>
              <span>₹{confirmedOrder.total.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="px-6 py-3 border border-neutral-900 text-neutral-900 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-white min-h-[65vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full border border-neutral-200 p-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-neutral-950 mb-2">
            Your bag is empty
          </h1>
          <p className="text-sm text-neutral-600 mb-6">
            Add garments to your shopping bag before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => navigate('new-arrivals')}
            className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Browse New Arrivals
          </button>
        </div>
      </div>
    );
  }

  const buildOrderItems = (): OrderItemSummary[] =>
    cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const colorObj =
          product.colors.find((c) => c.name === item.selectedColor) || product.colors[0];
        return {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          quantity: item.quantity,
          unitPrice: product.price,
          silhouette: product.silhouette,
          colorHex: colorObj.hex,
        };
      })
      .filter((x): x is OrderItemSummary => Boolean(x));

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!user || !isVerifiedUser) {
      setCheckoutError('Please sign in and verify your email or phone number to complete checkout.');
      return;
    }

    const chosenSaved = addresses.find((a) => a.id === selectedAddressId);
    const shippingAddress = chosenSaved
      ? {
          fullName: chosenSaved.fullName,
          phone: chosenSaved.phone,
          line1: chosenSaved.line1,
          line2: chosenSaved.line2 || '',
          city: chosenSaved.city,
          state: chosenSaved.state,
          postalCode: chosenSaved.postalCode,
          country: chosenSaved.country,
        }
      : {
          fullName: customerName.trim(),
          phone: customerPhone.trim(),
          line1: line1.trim(),
          line2: line2.trim(),
          city: city.trim(),
          state: stateName.trim(),
          postalCode: postalCode.trim(),
          country: country.trim() || 'India',
        };

    if (
      shippingAddress.fullName.length < 2 ||
      shippingAddress.phone.length < 6 ||
      shippingAddress.line1.length < 3 ||
      shippingAddress.city.length < 2 ||
      shippingAddress.postalCode.length < 3
    ) {
      setCheckoutError('Please complete all required customer and shipping address fields.');
      return;
    }

    setSubmitting(true);
    try {
      if (!chosenSaved && saveNewAddress) {
        await saveAddress({
          label: 'Home',
          ...shippingAddress,
          isDefault: addresses.length === 0,
        });
      }

      const orderNumber = `FH-${Math.floor(100000 + Math.random() * 900000)}`;
      const items = buildOrderItems();

      if (paymentMethod === 'razorpay') {
        const orderRes = await fetch('/api/payments/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amountInPaise: Math.round(finalOrderTotal * 100),
            receipt: orderNumber,
            notes: { customerEmail, orderNumber },
          }),
        });
        const rzpOrder = await orderRes.json();
        if (!orderRes.ok) {
          throw new Error(rzpOrder?.error || 'Could not initialize Razorpay checkout.');
        }

        if (rzpOrder.configured && razorpayKeyId) {
          const loaded = await loadRazorpayScript();
          if (!loaded || !window.Razorpay) {
            throw new Error('Unable to load Razorpay Checkout SDK.');
          }

          await new Promise<void>((resolve, reject) => {
            const rzp = new window.Razorpay!({
              key: razorpayKeyId,
              amount: rzpOrder.amount,
              currency: 'INR',
              name: 'Fashion Hub',
              description: `Order #${orderNumber}`,
              order_id: rzpOrder.id,
              prefill: {
                name: customerName,
                email: customerEmail,
                contact: customerPhone,
              },
              theme: { color: '#111111' },
              handler: async (response: {
                razorpay_order_id: string;
                razorpay_payment_id: string;
                razorpay_signature: string;
              }) => {
                try {
                  const verifyRes = await fetch('/api/payments/razorpay/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(response),
                  });
                  const verifyData = await verifyRes.json();
                  if (!verifyRes.ok || !verifyData.verified) {
                    reject(new Error(verifyData?.error || 'Payment signature verification failed.'));
                    return;
                  }
                  const created = await placeOrder({
                    orderNumber,
                    customerName,
                    customerEmail,
                    customerPhone,
                    shippingAddress,
                    deliveryMethod,
                    paymentMethod: 'razorpay',
                    paymentStatus: 'paid',
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    couponCode: appliedCoupon?.code || '',
                    subtotal: cartTotals.subtotal,
                    discount: cartTotals.couponDiscount,
                    shippingFee: deliveryFee,
                    total: finalOrderTotal,
                    status: 'confirmed',
                    items,
                  });
                  setConfirmedOrder(created);
                  resolve();
                } catch (err) {
                  reject(err);
                }
              },
              modal: {
                ondismiss: () => reject(new Error('Payment cancelled before completion.')),
              },
            });
            rzp.open();
          });
          return;
        }

        // Sandbox preparation mode when RAZORPAY_KEY_ID/SECRET are not yet configured in Secrets
        const created = await placeOrder({
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          deliveryMethod,
          paymentMethod: 'razorpay',
          paymentStatus: 'pending',
          razorpayOrderId: rzpOrder.id,
          razorpayPaymentId: 'rzp_prep_authorized',
          couponCode: appliedCoupon?.code || '',
          subtotal: cartTotals.subtotal,
          discount: cartTotals.couponDiscount,
          shippingFee: deliveryFee,
          total: finalOrderTotal,
          status: 'confirmed',
          items,
        });
        setConfirmedOrder(created);
        return;
      }

      const created = await placeOrder({
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        deliveryMethod,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'cod_due' : 'paid',
        couponCode: appliedCoupon?.code || '',
        subtotal: cartTotals.subtotal,
        discount: cartTotals.couponDiscount,
        shippingFee: deliveryFee,
        total: finalOrderTotal,
        status: 'confirmed',
        items,
      });
      setConfirmedOrder(created);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-[75vh]">
      <div className="border-b border-neutral-200 bg-[#FAF9F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-1">
              Encrypted Checkout
            </p>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
              Complete Your Order
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
            <Lock className="w-3.5 h-3.5" /> SSL Secured
          </span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {(!user || !isVerifiedUser) && (
          <div className="mb-8 border border-amber-300 bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Sign in &amp; verify your account to place your order
              </p>
              <p className="text-xs text-amber-900 mt-0.5">
                Your shopping bag is preserved safely. Sign in with Google, Email, or Phone OTP to continue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-5 py-2.5 bg-neutral-950 text-white text-xs font-semibold uppercase tracking-wider shrink-0 cursor-pointer"
            >
              Sign In / Verify
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handlePlaceOrder(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Form Steps */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Customer Information */}
            <section className="border border-neutral-200 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                1. Customer Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                  Phone Number for Delivery Updates
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            </section>

            {/* 2. Shipping Address */}
            <section className="border border-neutral-200 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                2. Shipping Address
              </h2>

              {addresses.length > 0 && (
                <div className="space-y-2.5">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                        selectedAddressId === addr.id
                          ? 'border-neutral-950 bg-[#FAF9F7]'
                          : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-neutral-950"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-neutral-950">
                          {addr.label} &middot; {addr.fullName}
                        </p>
                        <p className="text-neutral-600">
                          {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                          {addr.phone}
                        </p>
                      </div>
                    </label>
                  ))}

                  <label
                    className={`flex items-center gap-3 p-3.5 border cursor-pointer ${
                      selectedAddressId === 'new'
                        ? 'border-neutral-950 bg-[#FAF9F7]'
                        : 'border-neutral-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddressId === 'new'}
                      onChange={() => setSelectedAddressId('new')}
                      className="accent-neutral-950"
                    />
                    <span className="text-sm font-medium text-neutral-900">
                      Deliver to a new address
                    </span>
                  </label>
                </div>
              )}

              {selectedAddressId === 'new' && (
                <div className="space-y-4 pt-2">
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="Street address, building, flat number"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                  <input
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    placeholder="Landmark or apartment complex (optional)"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="px-3 py-2.5 border border-neutral-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="State"
                      className="px-3 py-2.5 border border-neutral-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="PIN Code"
                      className="px-3 py-2.5 border border-neutral-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Country"
                      className="px-3 py-2.5 border border-neutral-300 text-sm"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveNewAddress}
                      onChange={(e) => setSaveNewAddress(e.target.checked)}
                      className="accent-neutral-950"
                    />
                    <span>Save this shipping address to my Fashion Hub account</span>
                  </label>
                </div>
              )}
            </section>

            {/* 3. Delivery Options */}
            <section className="border border-neutral-200 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                3. Delivery Options
              </h2>
              <div className="space-y-3">
                {[
                  {
                    id: 'standard' as const,
                    title: 'Standard Insured Courier (3–5 Business Days)',
                    fee: cartTotals.shippingFee === 0 ? 'Complimentary' : `₹${cartTotals.shippingFee}`,
                  },
                  {
                    id: 'express' as const,
                    title: 'Express Priority Air (1–2 Business Days)',
                    fee: '₹199',
                  },
                  {
                    id: 'same_day' as const,
                    title: 'Same-Day Atelier Dispatch (Bengaluru, Mumbai, Delhi NCR)',
                    fee: '₹349',
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center justify-between p-4 border cursor-pointer ${
                      deliveryMethod === opt.id
                        ? 'border-neutral-950 bg-[#FAF9F7]'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === opt.id}
                        onChange={() => setDeliveryMethod(opt.id)}
                        className="accent-neutral-950"
                      />
                      <span className="text-sm font-medium text-neutral-900">{opt.title}</span>
                    </div>
                    <span className="text-sm font-semibold text-neutral-950 tabular-nums">
                      {opt.fee}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {/* 4. Payment Selection (Razorpay / UPI / COD) */}
            <section className="border border-neutral-200 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                4. Payment Method
              </h2>
              <div className="space-y-3">
                <label
                  className={`block p-4 border cursor-pointer ${
                    paymentMethod === 'razorpay'
                      ? 'border-neutral-950 bg-[#FAF9F7]'
                      : 'border-neutral-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'razorpay'}
                        onChange={() => setPaymentMethod('razorpay')}
                        className="accent-neutral-950"
                      />
                      <div>
                        <p className="text-sm font-semibold text-neutral-950 inline-flex items-center gap-2">
                          <CreditCard className="w-4 h-4" />
                          <span>Razorpay Checkout (Cards, UPI, NetBanking)</span>
                        </p>
                        <p className="text-xs text-neutral-600 mt-0.5">
                          {razorpayConfigured
                            ? 'Live Razorpay gateway active with HMAC-SHA256 server signature verification.'
                            : 'Razorpay gateway integrated (add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Secrets to process live transactions).'}
                        </p>
                      </div>
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-center justify-between p-4 border cursor-pointer ${
                    paymentMethod === 'upi' ? 'border-neutral-950 bg-[#FAF9F7]' : 'border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-neutral-950"
                    />
                    <div>
                      <p className="text-sm font-semibold text-neutral-950">Instant UPI Transfer</p>
                      <p className="text-xs text-neutral-600">GPay, PhonePe, Paytm, BHIM</p>
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-center justify-between p-4 border cursor-pointer ${
                    paymentMethod === 'cod' ? 'border-neutral-950 bg-[#FAF9F7]' : 'border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-neutral-950"
                    />
                    <div>
                      <p className="text-sm font-semibold text-neutral-950">Cash on Delivery (COD)</p>
                      <p className="text-xs text-neutral-600 tabular-nums">
                        Pay ₹{finalOrderTotal.toLocaleString('en-IN')} by cash or UPI upon delivery
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 border border-neutral-200 bg-[#FAF9F7] p-6 lg:p-8 space-y-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Order Summary ({cartTotals.itemCount} items)
            </h2>

            <div className="divide-y divide-neutral-200 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div key={item.id} className="py-3 flex justify-between gap-4 text-sm">
                    <div>
                      <p className="font-medium text-neutral-900">{product.name}</p>
                      <p className="text-xs text-neutral-500">
                        {item.selectedSize} &middot; {item.selectedColor} &middot; Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium tabular-nums shrink-0">
                      ₹{(product.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Apply coupon (FASHION15)"
                className="flex-1 px-3 py-2 bg-white border border-neutral-300 text-xs uppercase tracking-wider"
              />
              <button
                type="button"
                onClick={() => {
                  const res = applyCouponCode(couponInput);
                  setCouponMsg(res.message);
                }}
                className="px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponMsg && <p className="text-xs text-neutral-700">{couponMsg}</p>}

            <div className="space-y-2.5 pt-4 border-t border-neutral-200 text-sm tabular-nums">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>₹{cartTotals.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {cartTotals.couponDiscount > 0 && (
                <div className="flex justify-between text-[#1B4332]">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>&minus;₹{cartTotals.couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? 'Complimentary' : `₹${deliveryFee.toLocaleString('en-IN')}`}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-neutral-300 text-base font-semibold text-neutral-950">
                <span>Total Payable</span>
                <span>₹{finalOrderTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {checkoutError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isVerifiedUser}
              className="w-full py-3.5 bg-[#111111] hover:bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'razorpay'
                ? `Pay ₹${finalOrderTotal.toLocaleString('en-IN')} via Razorpay`
                : `Confirm Order · ₹${finalOrderTotal.toLocaleString('en-IN')}`}
            </button>

            <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Checkout
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" /> 14-Day Returns
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
