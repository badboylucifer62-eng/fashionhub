export type Department = 'men' | 'women' | 'kids';

export type GarmentSilhouette =
  | 'tee'
  | 'shirt'
  | 'jeans'
  | 'trousers'
  | 'jacket'
  | 'shoes'
  | 'watch'
  | 'bag'
  | 'sunglasses'
  | 'dress'
  | 'top'
  | 'saree'
  | 'kurti'
  | 'heels'
  | 'kids-boys'
  | 'kids-girls'
  | 'kids-shoes';

export type PageRoute =
  | 'home'
  | 'men'
  | 'women'
  | 'kids'
  | 'new-arrivals'
  | 'collections'
  | 'offers'
  | 'showroom'
  | 'about'
  | 'contact'
  | 'account'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'admin'
  | 'product';

export interface ProductColor {
  name: string;
  hex: string;
  accentHex: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAtLabel: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  department: Department;
  category: string;
  brand: string;
  description: string;
  fabric: string;
  fit: string;
  careInstructions: string;
  originalPrice: number;
  price: number;
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  rating: number;
  reviewCount: number;
  silhouette: GarmentSilhouette;
  lookbookImage: string;
  model3dUrl?: string;
  isNewArrival?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  collectionName?: string;
  seasonalEdit?: string;
  offerTag?: string;
  popularityScore: number;
  createdAtOrder: number;
  seedReviews: ProductReview[];
}

export interface CartItem {
  id: string;
  productId: string;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  brand: string;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  unitPrice: number;
  silhouette: GarmentSilhouette;
  colorHex: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  deliveryMethod: 'standard' | 'express' | 'same_day';
  paymentMethod: 'razorpay' | 'cod' | 'upi';
  paymentStatus: 'paid' | 'pending' | 'cod_due';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  couponCode?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  status: 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItemSummary[];
  createdAtLabel: string;
}

export interface CouponDefinition {
  code: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
}

export interface NewsletterRecord {
  id: string;
  email: string;
  subscribedAtLabel: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAtLabel: string;
}
