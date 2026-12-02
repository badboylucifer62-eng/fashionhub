import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ConfirmationResult,
  RecaptchaVerifier,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { COUPON_CODES, PRODUCTS } from '../data/catalog';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';
import type {
  CartItem,
  CouponDefinition,
  InquiryRecord,
  NewsletterRecord,
  OrderRecord,
  PageRoute,
  Product,
  ProductReview,
  SavedAddress,
} from '../types/store';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

interface StoreContextValue {
  route: PageRoute;
  selectedProductId: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  navigate: (route: PageRoute, productId?: string | null) => void;

  user: User | null;
  authReady: boolean;
  isVerifiedUser: boolean;
  isAdminUser: boolean;
  displayName: string;
  userPhone: string;
  updateCustomerProfile: (name: string, phone: string) => Promise<void>;

  products: Product[];
  updateProductOverride: (
    productId: string,
    patch: Partial<Pick<Product, 'model3dUrl' | 'price' | 'stock'>>
  ) => void;

  signInWithGoogle: () => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  startPhoneOtp: (phoneNumber: string, recaptchaContainerId: string) => Promise<ConfirmationResult>;
  confirmPhoneOtp: (confirmation: ConfirmationResult, code: string) => Promise<void>;
  logout: () => Promise<void>;

  cart: CartItem[];
  wishlist: string[];
  addresses: SavedAddress[];
  orders: OrderRecord[];
  adminOrders: OrderRecord[];
  adminInquiries: InquiryRecord[];
  adminNewsletter: NewsletterRecord[];
  reviewsByProduct: Record<string, ProductReview[]>;

  appliedCoupon: CouponDefinition | null;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  addToCart: (product: Product, size: string, color: string, quantity?: number) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;

  saveAddress: (addr: Omit<SavedAddress, 'id' | 'userId'> & { id?: string }) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;

  placeOrder: (orderInput: Omit<OrderRecord, 'id' | 'userId' | 'createdAtLabel'>) => Promise<OrderRecord>;
  cancelOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
  submitReview: (productId: string, rating: number, title: string, comment: string) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;
  submitInquiry: (name: string, email: string, subject: string, message: string) => Promise<void>;

  cartTotals: {
    itemCount: number;
    subtotal: number;
    mrpTotal: number;
    productSavings: number;
    couponDiscount: number;
    shippingFee: number;
    finalTotal: number;
  };

  toasts: ToastMessage[];
  pushToast: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LOCAL_CART_KEY = 'fh_guest_cart_v1';
const LOCAL_WISHLIST_KEY = 'fh_guest_wishlist_v1';

function makeCartDocId(productId: string, size: string, color: string): string {
  return `${productId}__${size}__${color}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [user, setUser] = useState<User | null>(null);
  const [authRefreshTick, setAuthRefreshTick] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminInquiries, setAdminInquiries] = useState<InquiryRecord[]>([]);
  const [adminNewsletter, setAdminNewsletter] = useState<NewsletterRecord[]>([]);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [productOverrides, setProductOverrides] = useState<
    Record<string, Partial<Pick<Product, 'model3dUrl' | 'price' | 'stock'>>>
  >({});
  const [firestoreReviews, setFirestoreReviews] = useState<ProductReview[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponDefinition | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isVerifiedUser = Boolean(
    user && (user.emailVerified || Boolean(user.phoneNumber)) && authRefreshTick >= 0
  );

  const isAdminUser = Boolean(
    user &&
      user.emailVerified &&
      (user.email === 'badboylucifer62@gmail.com' || hasAdminDoc)
  );

  const products = useMemo(() => {
    return PRODUCTS.map((p) => {
      const ov = productOverrides[p.id];
      return ov ? { ...p, ...ov } : p;
    });
  }, [productOverrides]);

  const updateProductOverride = (
    productId: string,
    patch: Partial<Pick<Product, 'model3dUrl' | 'price' | 'stock'>>
  ) => {
    setProductOverrides((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], ...patch },
    }));
    pushToast('Catalog showcase configuration updated.', 'success');
  };

  const pushToast = (text: string, tone: 'default' | 'success' | 'error' = 'default') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const navigate = (nextRoute: PageRoute, productId: string | null = null) => {
    setRoute(nextRoute);
    if (productId !== undefined) {
      setSelectedProductId(productId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Persist local guest cart & wishlist
  useEffect(() => {
    if (!isVerifiedUser) {
      try {
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
      } catch {
        // ignore storage quota
      }
    }
  }, [cart, isVerifiedUser]);

  useEffect(() => {
    if (!isVerifiedUser) {
      try {
        localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(wishlist));
      } catch {
        // ignore storage quota
      }
    }
  }, [wishlist, isVerifiedUser]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setProfileName(currentUser.displayName || currentUser.email?.split('@')[0] || 'Valued Guest');
        setProfilePhone(currentUser.phoneNumber || '');
      } else {
        setProfileName('');
        setProfilePhone('');
        setAddresses([]);
        setOrders([]);
        try {
          const rawCart = localStorage.getItem(LOCAL_CART_KEY);
          setCart(rawCart ? (JSON.parse(rawCart) as CartItem[]) : []);
          const rawWish = localStorage.getItem(LOCAL_WISHLIST_KEY);
          setWishlist(rawWish ? (JSON.parse(rawWish) as string[]) : []);
        } catch {
          setCart([]);
          setWishlist([]);
        }
      }
    });
    return unsub;
  }, []);

  // Ensure verified user profile document exists
  useEffect(() => {
    if (!authReady || !user || !isVerifiedUser) return;

    const userRef = doc(db, 'users', user.uid);
    const unsubProfile = onSnapshot(
      userRef,
      async (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.displayName === 'string') setProfileName(data.displayName);
          if (typeof data.phone === 'string') setProfilePhone(data.phone);
        } else {
          try {
            await setDoc(userRef, {
              uid: user.uid,
              displayName: (user.displayName || user.email?.split('@')[0] || 'Customer').slice(0, 80),
              email: (user.email || '').slice(0, 120),
              phone: (user.phoneNumber || '').slice(0, 24),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
          }
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }
    );

    return unsubProfile;
  }, [authReady, user, isVerifiedUser]);

  // Firestore listeners for cart, wishlist, addresses, orders (only when verified)
  useEffect(() => {
    if (!authReady || !user || !isVerifiedUser) return;

    // Merge guest cart into Firestore once on login
    const syncGuestItems = async () => {
      try {
        const rawCart = localStorage.getItem(LOCAL_CART_KEY);
        if (rawCart) {
          const guestItems = JSON.parse(rawCart) as CartItem[];
          for (const item of guestItems) {
            const docId = makeCartDocId(item.productId, item.selectedSize, item.selectedColor);
            await setDoc(doc(db, 'users', user.uid, 'cart', docId), {
              userId: user.uid,
              productId: item.productId,
              selectedSize: item.selectedSize,
              selectedColor: item.selectedColor,
              quantity: Math.min(20, Math.max(1, item.quantity)),
              addedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          localStorage.removeItem(LOCAL_CART_KEY);
        }

        const rawWish = localStorage.getItem(LOCAL_WISHLIST_KEY);
        if (rawWish) {
          const guestWish = JSON.parse(rawWish) as string[];
          for (const pid of guestWish) {
            await setDoc(doc(db, 'users', user.uid, 'wishlist', pid), {
              userId: user.uid,
              productId: pid,
              addedAt: serverTimestamp(),
            });
          }
          localStorage.removeItem(LOCAL_WISHLIST_KEY);
        }
      } catch {
        // Non-blocking merge
      }
    };
    void syncGuestItems();

    const cartQ = query(collection(db, 'users', user.uid, 'cart'), where('userId', '==', user.uid));
    const unsubCart = onSnapshot(
      cartQ,
      (snap) => {
        const items: CartItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: String(data.productId),
            selectedSize: String(data.selectedSize),
            selectedColor: String(data.selectedColor),
            quantity: Number(data.quantity) || 1,
          };
        });
        setCart(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/cart`)
    );

    const wishQ = query(collection(db, 'users', user.uid, 'wishlist'), where('userId', '==', user.uid));
    const unsubWish = onSnapshot(
      wishQ,
      (snap) => {
        setWishlist(snap.docs.map((d) => String(d.data().productId)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/wishlist`)
    );

    const addrQ = query(collection(db, 'users', user.uid, 'addresses'), where('userId', '==', user.uid));
    const unsubAddr = onSnapshot(
      addrQ,
      (snap) => {
        const list: SavedAddress[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId),
            label: String(data.label),
            fullName: String(data.fullName),
            phone: String(data.phone),
            line1: String(data.line1),
            line2: data.line2 ? String(data.line2) : undefined,
            city: String(data.city),
            state: String(data.state),
            postalCode: String(data.postalCode),
            country: String(data.country),
            isDefault: Boolean(data.isDefault),
          };
        });
        setAddresses(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/addresses`)
    );

    const ordersQ = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        const list: OrderRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const created = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
          return {
            id: d.id,
            userId: String(data.userId),
            orderNumber: String(data.orderNumber),
            customerName: String(data.customerName),
            customerEmail: String(data.customerEmail || ''),
            customerPhone: String(data.customerPhone),
            shippingAddress: data.shippingAddress,
            deliveryMethod: data.deliveryMethod,
            paymentMethod: data.paymentMethod,
            paymentStatus: data.paymentStatus,
            razorpayOrderId: data.razorpayOrderId,
            razorpayPaymentId: data.razorpayPaymentId,
            couponCode: data.couponCode,
            subtotal: Number(data.subtotal),
            discount: Number(data.discount),
            shippingFee: Number(data.shippingFee),
            total: Number(data.total),
            status: data.status,
            items: Array.isArray(data.items) ? data.items : [],
            createdAtLabel: created.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          };
        });
        list.sort((a, b) => (a.orderNumber < b.orderNumber ? 1 : -1));
        setOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => {
      unsubCart();
      unsubWish();
      unsubAddr();
      unsubOrders();
    };
  }, [authReady, user, isVerifiedUser]);

  // Check optional /admins/{uid} registry cleanly
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setHasAdminDoc(false);
      return;
    }
    let cancelled = false;
    getDoc(doc(db, 'admins', user.uid))
      .then((snap) => {
        if (!cancelled) setHasAdminDoc(snap.exists());
      })
      .catch(() => {
        if (!cancelled) setHasAdminDoc(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, authRefreshTick]);

  // Admin-only listeners (strictly gated on isAdminUser)
  useEffect(() => {
    if (!authReady || !user || !isAdminUser) {
      setAdminOrders([]);
      setAdminInquiries([]);
      setAdminNewsletter([]);
      return;
    }

    const unsubAllOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        const list: OrderRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const created = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
          return {
            id: d.id,
            userId: String(data.userId),
            orderNumber: String(data.orderNumber),
            customerName: String(data.customerName),
            customerEmail: String(data.customerEmail || ''),
            customerPhone: String(data.customerPhone),
            shippingAddress: data.shippingAddress,
            deliveryMethod: data.deliveryMethod,
            paymentMethod: data.paymentMethod,
            paymentStatus: data.paymentStatus,
            razorpayOrderId: data.razorpayOrderId,
            razorpayPaymentId: data.razorpayPaymentId,
            couponCode: data.couponCode,
            subtotal: Number(data.subtotal),
            discount: Number(data.discount),
            shippingFee: Number(data.shippingFee),
            total: Number(data.total),
            status: data.status,
            items: Array.isArray(data.items) ? data.items : [],
            createdAtLabel: created.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          };
        });
        list.sort((a, b) => (a.orderNumber < b.orderNumber ? 1 : -1));
        setAdminOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubInq = onSnapshot(
      collection(db, 'inquiries'),
      (snap) => {
        const list: InquiryRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const dt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
          return {
            id: d.id,
            name: String(data.name),
            email: String(data.email),
            subject: String(data.subject),
            message: String(data.message),
            createdAtLabel: dt.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          };
        });
        setAdminInquiries(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
    );

    const unsubNews = onSnapshot(
      collection(db, 'newsletter'),
      (snap) => {
        const list: NewsletterRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const dt = data.subscribedAt?.toDate ? data.subscribedAt.toDate() : new Date();
          return {
            id: d.id,
            email: String(data.email),
            subscribedAtLabel: dt.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          };
        });
        setAdminNewsletter(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'newsletter')
    );

    return () => {
      unsubAllOrders();
      unsubInq();
      unsubNews();
    };
  }, [authReady, user, isAdminUser]);

  // Public product reviews listener
  useEffect(() => {
    const unsubReviews = onSnapshot(
      collection(db, 'reviews'),
      (snap) => {
        const list: ProductReview[] = snap.docs.map((d) => {
          const data = d.data();
          const dt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
          return {
            id: d.id,
            productId: String(data.productId),
            userId: String(data.userId),
            authorName: String(data.authorName),
            rating: Number(data.rating),
            title: String(data.title),
            comment: String(data.comment),
            verifiedPurchase: Boolean(data.verifiedPurchase),
            createdAtLabel: dt.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          };
        });
        setFirestoreReviews(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
    );
    return unsubReviews;
  }, []);

  const reviewsByProduct = useMemo(() => {
    const grouped: Record<string, ProductReview[]> = {};
    for (const product of PRODUCTS) {
      grouped[product.id] = [...product.seedReviews];
    }
    for (const r of firestoreReviews) {
      if (!grouped[r.productId]) grouped[r.productId] = [];
      grouped[r.productId].unshift(r);
    }
    return grouped;
  }, [firestoreReviews]);

  // Auth Actions
  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    pushToast('Signed in with Google.', 'success');
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
    await sendEmailVerification(cred.user);
    setProfileName(name.trim());
    pushToast('Account created. Verification email sent to your inbox.', 'success');
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    pushToast('Welcome back to Fashion Hub.', 'success');
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
    pushToast('Verification email resent. Please check your inbox.', 'success');
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setUser(refreshed);
    setAuthRefreshTick((t) => t + 1);
    if (refreshed?.emailVerified) {
      pushToast('Email verified. Your account is fully active.', 'success');
      return true;
    }
    pushToast('Email not verified yet. Please open the link in your inbox.', 'error');
    return false;
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
    pushToast('Password reset link sent to your email.', 'success');
  };

  const startPhoneOtp = async (
    phoneNumber: string,
    recaptchaContainerId: string
  ): Promise<ConfirmationResult> => {
    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: 'invisible',
    });
    return signInWithPhoneNumber(auth, phoneNumber.trim(), verifier);
  };

  const confirmPhoneOtp = async (confirmation: ConfirmationResult, code: string) => {
    await confirmation.confirm(code.trim());
    pushToast('Phone verified and signed in.', 'success');
  };

  const logout = async () => {
    await signOut(auth);
    setAppliedCoupon(null);
    pushToast('Signed out.');
  };

  const updateCustomerProfile = async (name: string, phone: string) => {
    if (!user || !isVerifiedUser) throw new Error('Verify your account before updating profile.');
    const trimmedName = name.trim().slice(0, 80);
    const trimmedPhone = phone.trim().slice(0, 24);
    try {
      await updateProfile(user, { displayName: trimmedName });
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: trimmedName,
        phone: trimmedPhone,
        updatedAt: serverTimestamp(),
      });
      setProfileName(trimmedName);
      setProfilePhone(trimmedPhone);
      pushToast('Profile details saved.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  // Cart Operations
  const addToCart = async (product: Product, size: string, color: string, quantity = 1) => {
    const docId = makeCartDocId(product.id, size, color);
    const existingItem = cart.find((item) => item.id === docId);
    const nextQty = Math.min(20, (existingItem?.quantity || 0) + quantity);

    if (user && isVerifiedUser) {
      const itemRef = doc(db, 'users', user.uid, 'cart', docId);
      try {
        if (existingItem) {
          await updateDoc(itemRef, {
            quantity: nextQty,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(itemRef, {
            userId: user.uid,
            productId: product.id,
            selectedSize: size.slice(0, 20),
            selectedColor: color.slice(0, 40),
            quantity: nextQty,
            addedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/cart/${docId}`);
      }
    } else {
      setCart((prev) => {
        if (existingItem) {
          return prev.map((item) =>
            item.id === docId ? { ...item, quantity: nextQty } : item
          );
        }
        return [
          ...prev,
          { id: docId, productId: product.id, selectedSize: size, selectedColor: color, quantity: nextQty },
        ];
      });
    }
    pushToast(`Added "${product.name}" to your bag.`, 'success');
  };

  const updateCartQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }
    const clamped = Math.min(20, Math.max(1, Math.round(quantity)));
    if (user && isVerifiedUser) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'cart', itemId), {
          quantity: clamped,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/cart/${itemId}`);
      }
    } else {
      setCart((prev) => prev.map((item) => (item.id === itemId ? { ...item, quantity: clamped } : item)));
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (user && isVerifiedUser) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'cart', itemId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/cart/${itemId}`);
      }
    } else {
      setCart((prev) => prev.filter((item) => item.id !== itemId));
    }
    pushToast('Removed item from bag.');
  };

  const clearCart = async () => {
    if (user && isVerifiedUser) {
      for (const item of cart) {
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', item.id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/cart/${item.id}`);
        }
      }
    } else {
      setCart([]);
      localStorage.removeItem(LOCAL_CART_KEY);
    }
  };

  // Wishlist
  const toggleWishlist = async (productId: string) => {
    const exists = wishlist.includes(productId);
    if (user && isVerifiedUser) {
      const wishRef = doc(db, 'users', user.uid, 'wishlist', productId);
      try {
        if (exists) {
          await deleteDoc(wishRef);
          pushToast('Removed from wishlist.');
        } else {
          await setDoc(wishRef, {
            userId: user.uid,
            productId,
            addedAt: serverTimestamp(),
          });
          pushToast('Saved to wishlist.', 'success');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/wishlist/${productId}`);
      }
    } else {
      setWishlist((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      pushToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'success');
    }
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  // Addresses
  const saveAddress = async (addr: Omit<SavedAddress, 'id' | 'userId'> & { id?: string }) => {
    if (!user || !isVerifiedUser) {
      throw new Error('Please sign in with a verified account to save addresses.');
    }
    const id = addr.id || `addr_${Date.now()}`;
    const addrRef = doc(db, 'users', user.uid, 'addresses', id);
    try {
      const payload = {
        userId: user.uid,
        label: addr.label.trim().slice(0, 40),
        fullName: addr.fullName.trim().slice(0, 80),
        phone: addr.phone.trim().slice(0, 24),
        line1: addr.line1.trim().slice(0, 140),
        line2: (addr.line2 || '').trim().slice(0, 140),
        city: addr.city.trim().slice(0, 60),
        state: addr.state.trim().slice(0, 60),
        postalCode: addr.postalCode.trim().slice(0, 20),
        country: addr.country.trim().slice(0, 60),
        isDefault: Boolean(addr.isDefault),
        updatedAt: serverTimestamp(),
      };
      if (addr.id) {
        await updateDoc(addrRef, payload);
      } else {
        await setDoc(addrRef, { ...payload, createdAt: serverTimestamp() });
      }
      pushToast('Shipping address saved.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/addresses/${id}`);
    }
  };

  const deleteAddress = async (addressId: string) => {
    if (!user || !isVerifiedUser) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'addresses', addressId));
      pushToast('Address deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/addresses/${addressId}`);
    }
  };

  // Cart Calculations & Coupons
  const cartTotals = useMemo(() => {
    let itemCount = 0;
    let subtotal = 0;
    let mrpTotal = 0;

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      itemCount += item.quantity;
      subtotal += product.price * item.quantity;
      mrpTotal += product.originalPrice * item.quantity;
    }

    const productSavings = Math.max(0, mrpTotal - subtotal);
    let couponDiscount = 0;

    if (appliedCoupon && subtotal >= appliedCoupon.minSubtotal) {
      if (appliedCoupon.type === 'percent') {
        const raw = Math.round((subtotal * appliedCoupon.value) / 100);
        couponDiscount = appliedCoupon.maxDiscount
          ? Math.min(appliedCoupon.maxDiscount, raw)
          : raw;
      } else {
        couponDiscount = Math.min(subtotal, appliedCoupon.value);
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
    const shippingFee = subtotal === 0 ? 0 : discountedSubtotal >= 2999 ? 0 : 149;
    const finalTotal = discountedSubtotal + shippingFee;

    return {
      itemCount,
      subtotal,
      mrpTotal,
      productSavings,
      couponDiscount,
      shippingFee,
      finalTotal,
    };
  }, [cart, appliedCoupon, products]);

  const applyCouponCode = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const match = COUPON_CODES.find((c) => c.code === code);
    if (!match) {
      return { ok: false, message: 'Invalid coupon code. Try FASHION15, FIRST500, or ATELIER20.' };
    }
    if (cartTotals.subtotal < match.minSubtotal) {
      return {
        ok: false,
        message: `Add ₹${(match.minSubtotal - cartTotals.subtotal).toLocaleString('en-IN')} more to unlock ${match.code}.`,
      };
    }
    setAppliedCoupon(match);
    pushToast(`Coupon ${match.code} applied.`, 'success');
    return { ok: true, message: `${match.code} applied successfully.` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    pushToast('Coupon removed.');
  };

  // Orders
  const placeOrder = async (
    orderInput: Omit<OrderRecord, 'id' | 'userId' | 'createdAtLabel'>
  ): Promise<OrderRecord> => {
    if (!user || !isVerifiedUser) {
      throw new Error('Please sign in and verify your email or phone to complete your order.');
    }
    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const orderRef = doc(db, 'orders', orderId);

    const payload = {
      userId: user.uid,
      orderNumber: orderInput.orderNumber.slice(0, 32),
      customerName: orderInput.customerName.trim().slice(0, 80),
      customerEmail: orderInput.customerEmail.trim().slice(0, 120),
      customerPhone: orderInput.customerPhone.trim().slice(0, 24),
      shippingAddress: orderInput.shippingAddress,
      deliveryMethod: orderInput.deliveryMethod,
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: orderInput.paymentStatus,
      razorpayOrderId: (orderInput.razorpayOrderId || '').slice(0, 80),
      razorpayPaymentId: (orderInput.razorpayPaymentId || '').slice(0, 80),
      couponCode: (orderInput.couponCode || '').slice(0, 32),
      subtotal: orderInput.subtotal,
      discount: orderInput.discount,
      shippingFee: orderInput.shippingFee,
      total: orderInput.total,
      status: 'confirmed' as const,
      items: orderInput.items.slice(0, 30),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(orderRef, payload);
      await clearCart();
      setAppliedCoupon(null);
      pushToast(`Order ${orderInput.orderNumber} confirmed.`, 'success');
      return {
        ...orderInput,
        id: orderId,
        userId: user.uid,
        status: 'confirmed',
        createdAtLabel: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    }
  };

  const cancelOrder = async (orderId: string) => {
    if (!user || !isVerifiedUser) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      pushToast('Order cancelled.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderRecord['status']) => {
    if (!user || !isAdminUser) {
      throw new Error('Administrator authorization required.');
    }
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      pushToast(`Order status updated to ${status}.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const submitReview = async (productId: string, rating: number, title: string, comment: string) => {
    if (!user || !isVerifiedUser) {
      throw new Error('Please sign in with a verified account to post a review.');
    }
    const reviewId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        userId: user.uid,
        productId,
        authorName: (profileName || user.displayName || 'Verified Shopper').slice(0, 60),
        rating: Math.min(5, Math.max(1, Math.round(rating))),
        title: title.trim().slice(0, 100),
        comment: comment.trim().slice(0, 600),
        verifiedPurchase: orders.some((o) =>
          o.items.some((item) => item.productId === productId)
        ),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pushToast('Review published. Thank you!', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
    }
  };

  const subscribeNewsletter = async (email: string) => {
    const clean = email.trim().toLowerCase().slice(0, 120);
    const subId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'newsletter', subId), {
        email: clean,
        subscribedAt: serverTimestamp(),
      });
      pushToast('Subscribed to Fashion Hub editorial dispatches.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `newsletter/${subId}`);
    }
  };

  const submitInquiry = async (name: string, email: string, subject: string, message: string) => {
    const inqId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'inquiries', inqId), {
        name: name.trim().slice(0, 80),
        email: email.trim().slice(0, 120),
        subject: subject.trim().slice(0, 120),
        message: message.trim().slice(0, 1200),
        createdAt: serverTimestamp(),
      });
      pushToast('Message received. Our concierge team will respond within 24 hours.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${inqId}`);
    }
  };

  return (
    <StoreContext.Provider
      value={{
        route,
        selectedProductId,
        searchQuery,
        setSearchQuery,
        navigate,
        user,
        authReady,
        isVerifiedUser,
        isAdminUser,
        displayName: profileName,
        userPhone: profilePhone,
        updateCustomerProfile,
        products,
        updateProductOverride,
        signInWithGoogle,
        registerWithEmail,
        loginWithEmail,
        resendVerificationEmail,
        refreshVerificationStatus,
        sendPasswordReset,
        startPhoneOtp,
        confirmPhoneOtp,
        logout,
        cart,
        wishlist,
        addresses,
        orders,
        adminOrders,
        adminInquiries,
        adminNewsletter,
        reviewsByProduct,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        saveAddress,
        deleteAddress,
        placeOrder,
        cancelOrder,
        updateOrderStatus,
        submitReview,
        subscribeNewsletter,
        submitInquiry,
        cartTotals,
        toasts,
        pushToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
