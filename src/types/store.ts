export type Department = 'men' | 'women' | 'kids';

export type KidsAgeGroup =
  | 'baby-boys'
  | 'baby-girls'
  | 'boys'
  | 'girls'
  | 'teen-boys'
  | 'teen-girls';

export type GarmentPattern =
  | 'solid'
  | 'striped'
  | 'checked'
  | 'plaid'
  | 'floral'
  | 'zari'
  | 'graphic'
  | 'quilted'
  | 'herringbone'
  | 'ribbed'
  | 'denim-wash'
  | 'polka'
  | 'colorblock';

export type GarmentSilhouette =
  | 'tee'
  | 'polo'
  | 'oversized-tee'
  | 'shirt'
  | 'jeans'
  | 'trousers'
  | 'chinos'
  | 'cargo'
  | 'joggers'
  | 'jacket'
  | 'blazer'
  | 'hoodie'
  | 'sweater'
  | 'kurta'
  | 'sherwani'
  | 'nehru-jacket'
  | 'activewear'
  | 'shoes'
  | 'loafers'
  | 'sandals'
  | 'watch'
  | 'belt'
  | 'wallet'
  | 'sunglasses'
  | 'cap'
  | 'bag'
  | 'dress'
  | 'maxi-dress'
  | 'mini-dress'
  | 'midi-dress'
  | 'top'
  | 'blouse'
  | 'saree'
  | 'kurti'
  | 'lehenga'
  | 'anarkali'
  | 'skirt'
  | 'nightwear'
  | 'heels'
  | 'jewellery'
  | 'kids-boys'
  | 'kids-girls'
  | 'kids-shoes'
  | 'baby-romper'
  | 'frock'
  | 'shorts'
  | 'school-uniform';

export type PageRoute =
  | 'home'
  | 'men'
  | 'women'
  | 'kids'
  | 'new-arrivals'
  | 'collections'
  | 'offers'
  | 'matching'
  | 'ai-studio'
  | 'compare'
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
  subcategory?: string;
  ageGroup?: KidsAgeGroup;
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
  pattern?: GarmentPattern;
  backdropTint?: string;
  lookbookImage: string;
  galleryImages?: string[];
  model3dUrl?: string;
  isNewArrival?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  collectionName?: string;
  seasonalEdit?: string;
  seasonalCollections?: string[];
  offerTag?: string;
  matchingProductIds?: string[];
  relatedProductIds?: string[];
  dailyUpdateNote?: string;
  popularityScore: number;
  createdAtOrder: number;
  seedReviews: ProductReview[];
  isCustomDb?: boolean;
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
  id?: string;
  code: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
  active?: boolean;
}

export interface CatalogCategoryRecord {
  id: string;
  department: Department;
  name: string;
  subcategories?: string[];
  ageGroup?: KidsAgeGroup;
}

export interface FashionCollectionRecord {
  id: string;
  title: string;
  season: string;
  subtitle: string;
  department: 'all' | Department;
  highlightTag?: string;
  featuredProductIds?: string[];
  isDailyUpdate: boolean;
  createdAtLabel?: string;
}

export interface CustomerAccountSummary {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  createdAtLabel?: string;
}

export interface MatchingCuratedSet {
  id: string;
  type:
    | 'shirts-trousers'
    | 'tops-skirts'
    | 'complete-sets'
    | 'couple'
    | 'mother-daughter'
    | 'father-son'
    | 'family'
    | 'shoes-bags'
    | 'jewellery';
  title: string;
  subtitle: string;
  stylingNote: string;
  occasion: string;
  productIds: string[];
  bundleDiscountPct: number;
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
