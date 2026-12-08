import type { Department, KidsAgeGroup, MatchingCuratedSet } from '../types/store';

export interface CategoryTaxonomyItem {
  category: string;
  subcategories: string[];
}

export const MEN_TAXONOMY: CategoryTaxonomyItem[] = [
  {
    category: 'T-Shirts',
    subcategories: ['Oversized', 'Printed', 'Polo', 'Round Neck', 'V-Neck', 'Graphic Tees'],
  },
  {
    category: 'Shirts',
    subcategories: ['Formal', 'Casual', 'Linen', 'Denim', 'Printed', 'Checked', 'Striped'],
  },
  {
    category: 'Trousers',
    subcategories: ['Formal Pants', 'Cargo Pants', 'Joggers', 'Chinos'],
  },
  {
    category: 'Jeans',
    subcategories: ['Slim Fit', 'Straight Fit', 'Relaxed Fit', 'Baggy Fit'],
  },
  {
    category: 'Ethnic Wear',
    subcategories: ['Kurta', 'Sherwani', 'Nehru Jackets'],
  },
  {
    category: 'Winter Wear',
    subcategories: ['Hoodies', 'Sweatshirts', 'Jackets', 'Sweaters'],
  },
  {
    category: 'Sportswear & Activewear',
    subcategories: ['Performance Tees', 'Track Pants', 'Training Shorts', 'Tech Hoodies'],
  },
  {
    category: "Men's Footwear",
    subcategories: ['Sneakers', 'Formal Shoes', 'Loafers', 'Sandals'],
  },
  {
    category: 'Accessories',
    subcategories: ['Watches', 'Belts', 'Wallets', 'Sunglasses', 'Caps'],
  },
];

export const WOMEN_TAXONOMY: CategoryTaxonomyItem[] = [
  { category: 'Western Dresses', subcategories: ['Wrap Dresses', 'Shift Dresses', 'Fit & Flare', 'Bodycon'] },
  { category: 'Maxi Dresses', subcategories: ['Evening Maxi', 'Resort Tiered', 'Pleated Silk'] },
  { category: 'Mini Dresses', subcategories: ['Structured Mini', 'Satin Slip', 'Linen A-Line'] },
  { category: 'Midi Dresses', subcategories: ['Mulberry Silk Midi', 'Ribbed Knit Midi', 'Shirt Dress'] },
  { category: 'Tops & Crop Tops', subcategories: ['Ribbed Crop Tops', 'Silk Camisoles', 'Wrap Tops'] },
  { category: 'Shirts & Blouses', subcategories: ['Poplin Shirts', 'Mandarin Blouses', 'Satin Tie-Neck'] },
  { category: 'Kurtis & Kurtas', subcategories: ['Chikankari Kurtis', 'A-Line Cotton Kurtas', 'Embroidered Straight'] },
  { category: 'Sarees & Designer Sarees', subcategories: ['Handloom Chanderi', 'Banarasi Silk', 'Organza Foil'] },
  { category: 'Lehengas & Party Wear', subcategories: ['Zari Bridal Lehenga', 'Sequin Cocktail Gown', 'Velvet Cape Set'] },
  { category: 'Salwar Suits & Anarkalis', subcategories: ['Floor-Length Anarkali', 'Chanderi Palazzo Suit', 'Silk Kurta Set'] },
  { category: 'Jeans & Jeggings', subcategories: ['High-Rise Wide Leg', 'Straight Vintage', 'Sculpted Jeggings'] },
  { category: 'Trousers & Leggings', subcategories: ['Tailored Pleated Pants', 'Linen Culottes', 'Contour Leggings'] },
  { category: 'Skirts', subcategories: ['Pleated Satin Midi', 'Denim Mini Skirt', 'Wrap Pencil Skirt'] },
  { category: 'Jackets & Blazers', subcategories: ['Double-Breasted Blazer', 'Cropped Tweed Jacket', 'Leather Biker'] },
  { category: 'Hoodies & Sweatshirts', subcategories: ['Fleece Oversized Hoodie', 'Cropped Atelier Sweatshirt'] },
  { category: 'Activewear', subcategories: ['Sculpt Sports Bra', 'Seamless Studio Leggings', 'Running Zip Jacket'] },
  { category: 'Nightwear', subcategories: ['Mulberry Silk Pajama Set', 'Modal Sleep Shirt'] },
  { category: "Women's Footwear", subcategories: ['Block-Heel Sandals', 'Pointed Stiletto Pumps', 'Leather Mules', 'Court Sneakers'] },
  { category: 'Handbags & Purses', subcategories: ['Structured Crossbody', 'Tote Atelier Bag', 'Evening Clutch'] },
  { category: 'Jewellery & Accessories', subcategories: ['22K Gold-Vermeil Hoops', 'Polki Choker Set', 'Bio-Acetate Sunglasses', 'Silk Scarves'] },
];

export const KIDS_AGE_GROUPS: { id: KidsAgeGroup; label: string; ageRange: string }[] = [
  { id: 'baby-boys', label: 'Baby Boys', ageRange: '0–2 Years' },
  { id: 'baby-girls', label: 'Baby Girls', ageRange: '0–2 Years' },
  { id: 'boys', label: 'Boys', ageRange: '2–12 Years' },
  { id: 'girls', label: 'Girls', ageRange: '2–12 Years' },
  { id: 'teen-boys', label: 'Teen Boys', ageRange: '13–18 Years' },
  { id: 'teen-girls', label: 'Teen Girls', ageRange: '13–18 Years' },
];

export const KIDS_CATEGORIES = [
  'T-Shirts',
  'Shirts',
  'Jeans',
  'Shorts',
  'Dresses',
  'Frocks',
  'Ethnic Wear',
  'Party Wear',
  'School Wear',
  'Winter Wear',
  'Shoes & Sandals',
  'Accessories',
];

export const DEPARTMENT_CATEGORIES: Record<Department, string[]> = {
  men: MEN_TAXONOMY.map((t) => t.category),
  women: WOMEN_TAXONOMY.map((t) => t.category),
  kids: KIDS_CATEGORIES,
};

export const SEASONAL_COLLECTIONS = [
  'All Seasons',
  'Summer',
  'Winter',
  'Wedding',
  'Festival',
  'Party Wear',
  'Luxury',
] as const;

export const MATCHING_CATEGORY_META: {
  id: MatchingCuratedSet['type'];
  label: string;
  shortLabel: string;
}[] = [
  { id: 'shirts-trousers', label: 'Matching Shirts & Trousers', shortLabel: 'Shirts & Trousers' },
  { id: 'tops-skirts', label: 'Matching Tops & Skirts', shortLabel: 'Tops & Skirts' },
  { id: 'complete-sets', label: 'Complete Outfit Sets', shortLabel: 'Complete Sets' },
  { id: 'couple', label: "Men's & Women's Couple Outfits", shortLabel: 'Couple Outfits' },
  { id: 'mother-daughter', label: 'Mother & Daughter Matching Dresses', shortLabel: 'Mother & Daughter' },
  { id: 'father-son', label: 'Father & Son Matching Outfits', shortLabel: 'Father & Son' },
  { id: 'family', label: 'Family Matching Collections', shortLabel: 'Family Sets' },
  { id: 'shoes-bags', label: 'Shoes & Bags Matching Outfits', shortLabel: 'Shoes & Bags' },
  { id: 'jewellery', label: 'Jewellery Matching Suggestions', shortLabel: 'Jewellery Pairings' },
];
