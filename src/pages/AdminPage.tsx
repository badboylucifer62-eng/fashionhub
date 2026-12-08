import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Box,
  Inbox,
  Layers,
  Mail,
  Package,
  Plus,
  ShieldAlert,
  Tag,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEPARTMENT_CATEGORIES, KIDS_AGE_GROUPS, SEASONAL_COLLECTIONS } from '../data/taxonomy';
import type {
  CouponDefinition,
  Department,
  GarmentPattern,
  GarmentSilhouette,
  KidsAgeGroup,
  OrderRecord,
  Product,
} from '../types/store';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'coupons'
  | 'customers'
  | 'inquiries';

const SILHOUETTES: GarmentSilhouette[] = [
  'tee',
  'polo',
  'oversized-tee',
  'shirt',
  'jeans',
  'trousers',
  'chinos',
  'cargo',
  'joggers',
  'jacket',
  'blazer',
  'hoodie',
  'sweater',
  'kurta',
  'sherwani',
  'nehru-jacket',
  'activewear',
  'shoes',
  'loafers',
  'sandals',
  'watch',
  'belt',
  'wallet',
  'sunglasses',
  'cap',
  'bag',
  'dress',
  'maxi-dress',
  'mini-dress',
  'midi-dress',
  'top',
  'blouse',
  'saree',
  'kurti',
  'lehenga',
  'anarkali',
  'skirt',
  'nightwear',
  'heels',
  'jewellery',
  'kids-boys',
  'kids-girls',
  'kids-shoes',
  'baby-romper',
  'frock',
  'shorts',
  'school-uniform',
];

const PATTERNS: GarmentPattern[] = [
  'solid',
  'striped',
  'checked',
  'plaid',
  'floral',
  'zari',
  'graphic',
  'quilted',
  'herringbone',
  'ribbed',
  'denim-wash',
  'polka',
  'colorblock',
];

export const AdminPage: React.FC = () => {
  const {
    user,
    isAdminUser,
    navigate,
    products,
    customCategories,
    coupons,
    collections,
    updateProductOverride,
    saveAdminProduct,
    deleteAdminProduct,
    saveAdminCategory,
    deleteAdminCategory,
    saveAdminCoupon,
    deleteAdminCoupon,
    saveFashionCollection,
    deleteFashionCollection,
    adminOrders,
    adminCustomers,
    adminInquiries,
    adminNewsletter,
    updateOrderStatus,
    pushToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<'all' | Department>('all');
  const [draftModels, setDraftModels] = useState<Record<string, string>>({});

  // Product Form State
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [pSku, setPSku] = useState('FH-CUSTOM-01');
  const [pName, setPName] = useState('');
  const [pDept, setPDept] = useState<Department>('women');
  const [pCategory, setPCategory] = useState('Western Dresses');
  const [pSubcategory, setPSubcategory] = useState('');
  const [pAgeGroup, setPAgeGroup] = useState<KidsAgeGroup | ''>('');
  const [pBrand, setPBrand] = useState('Fashion Hub Atelier');
  const [pDesc, setPDesc] = useState('');
  const [pFabric, setPFabric] = useState('100% Organic Cotton');
  const [pFit, setPFit] = useState('Tailored Fit');
  const [pOrigPrice, setPOrigPrice] = useState('4999');
  const [pPrice, setPPrice] = useState('3499');
  const [pStock, setPStock] = useState('25');
  const [pSizes, setPSizes] = useState('XS, S, M, L, XL');
  const [pColorName, setPColorName] = useState('Obsidian Black');
  const [pColorHex, setPColorHex] = useState('#1B1B1D');
  const [pAccentHex, setPAccentHex] = useState('#C6A76E');
  const [pSilhouette, setPSilhouette] = useState<GarmentSilhouette>('dress');
  const [pPattern, setPPattern] = useState<GarmentPattern>('solid');
  const [pSeasonalEdit, setPSeasonalEdit] = useState('All-Season');
  const [pGalleryUrls, setPGalleryUrls] = useState('');
  const [pGlbUrl, setPGlbUrl] = useState('');
  const [pNew, setPNew] = useState(true);
  const [pTrending, setPTrending] = useState(false);
  const [pBest, setPBest] = useState(false);
  const [pSaving, setPSaving] = useState(false);

  // Category Form State
  const [catDept, setCatDept] = useState<Department>('women');
  const [catName, setCatName] = useState('');
  const [catSubs, setCatSubs] = useState('');
  const [catSaving, setCatSaving] = useState(false);

  // Collection / Daily Update Form State
  const [colTitle, setColTitle] = useState('');
  const [colSeason, setColSeason] = useState('Summer');
  const [colDept, setColDept] = useState<'all' | Department>('all');
  const [colSubtitle, setColSubtitle] = useState('');
  const [colTag, setColTag] = useState('');
  const [colDaily, setColDaily] = useState(false);
  const [colSaving, setColSaving] = useState(false);

  // Coupon Form State
  const [cpCode, setCpCode] = useState('');
  const [cpType, setCpType] = useState<'percent' | 'flat'>('percent');
  const [cpValue, setCpValue] = useState('15');
  const [cpMin, setCpMin] = useState('2999');
  const [cpMax, setCpMax] = useState('2000');
  const [cpDesc, setCpDesc] = useState('');
  const [cpSaving, setCpSaving] = useState(false);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return adminOrders;
    return adminOrders.filter((o) => o.status === statusFilter);
  }, [adminOrders, statusFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products
      .filter((p) => {
        if (deptFilter !== 'all' && p.department !== deptFilter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 60);
  }, [products, catalogSearch, deptFilter]);

  const grossRevenue = useMemo(
    () =>
      adminOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((acc, o) => acc + o.total, 0),
    [adminOrders]
  );

  const deptStats = useMemo(() => {
    const counts: Record<Department, number> = { men: 0, women: 0, kids: 0 };
    for (const p of products) counts[p.department]++;
    return counts;
  }, [products]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 14).slice(0, 8),
    [products]
  );

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setPSku(p.sku);
    setPName(p.name);
    setPDept(p.department);
    setPCategory(p.category);
    setPSubcategory(p.subcategory || '');
    setPAgeGroup(p.ageGroup || '');
    setPBrand(p.brand);
    setPDesc(p.description);
    setPFabric(p.fabric);
    setPFit(p.fit);
    setPOrigPrice(String(p.originalPrice));
    setPPrice(String(p.price));
    setPStock(String(p.stock));
    setPSizes(p.sizes.join(', '));
    setPColorName(p.colors[0]?.name || 'Obsidian');
    setPColorHex(p.colors[0]?.hex || '#1B1B1D');
    setPAccentHex(p.colors[0]?.accentHex || '#C6A76E');
    setPSilhouette(p.silhouette);
    setPPattern(p.pattern || 'solid');
    setPSeasonalEdit(p.seasonalEdit || 'All-Season');
    setPGalleryUrls((p.galleryImages || []).join(', '));
    setPGlbUrl(p.model3dUrl || '');
    setPNew(Boolean(p.isNewArrival));
    setPTrending(Boolean(p.isTrending));
    setPBest(Boolean(p.isBestSeller));
    setFormOpen(true);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const resetProductForm = () => {
    setEditingId(undefined);
    setPSku(`FH-CUST-${Math.floor(100 + Math.random() * 899)}`);
    setPName('');
    setPDesc('');
    setPGalleryUrls('');
    setPGlbUrl('');
    setFormOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pDesc.trim()) {
      pushToast('Product name and description are required.', 'error');
      return;
    }
    setPSaving(true);
    try {
      const sizes = pSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const gallery = pGalleryUrls
        .split(',')
        .map((u) => u.trim())
        .filter((u) => u.startsWith('http') || u.startsWith('/'));

      await saveAdminProduct({
        id: editingId || '',
        sku: pSku.trim(),
        name: pName.trim(),
        department: pDept,
        category: pCategory.trim(),
        subcategory: pSubcategory.trim() || undefined,
        ageGroup: pDept === 'kids' && pAgeGroup ? pAgeGroup : undefined,
        brand: pBrand.trim(),
        description: pDesc.trim(),
        fabric: pFabric.trim(),
        fit: pFit.trim(),
        careInstructions: 'Cold gentle wash or professional dry clean.',
        originalPrice: Math.max(Number(pOrigPrice) || 1999, Number(pPrice) || 999),
        price: Number(pPrice) || 999,
        sizes: sizes.length > 0 ? sizes : ['M'],
        colors: [{ name: pColorName.trim() || 'Atelier Shade', hex: pColorHex, accentHex: pAccentHex }],
        stock: Number(pStock) || 0,
        rating: 4.8,
        reviewCount: 0,
        silhouette: pSilhouette,
        pattern: pPattern,
        lookbookImage:
          gallery[0] || `/src/assets/images/category_${pDept}_editorial_179622090${pDept === 'men' ? '7994' : pDept === 'women' ? '7359' : '8061'}.jpg`,
        galleryImages: gallery,
        model3dUrl: pGlbUrl.trim() || undefined,
        isNewArrival: pNew,
        isTrending: pTrending,
        isBestSeller: pBest,
        collectionName: 'Atelier Capsule',
        seasonalEdit: pSeasonalEdit,
        seasonalCollections: [pSeasonalEdit],
      });
      setFormOpen(false);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to save product.', 'error');
    } finally {
      setPSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCatSaving(true);
    try {
      await saveAdminCategory({
        department: catDept,
        name: catName.trim(),
        subcategories: catSubs
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setCatName('');
      setCatSubs('');
    } finally {
      setCatSaving(false);
    }
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colTitle.trim() || !colSubtitle.trim()) return;
    setColSaving(true);
    try {
      await saveFashionCollection({
        title: colTitle.trim(),
        season: colSeason,
        subtitle: colSubtitle.trim(),
        department: colDept,
        highlightTag: colTag.trim() || (colDaily ? 'Daily Fashion Update' : `${colSeason} Capsule`),
        isDailyUpdate: colDaily,
        featuredProductIds: products.slice(0, 4).map((p) => p.id),
      });
      setColTitle('');
      setColSubtitle('');
      setColTag('');
    } finally {
      setColSaving(false);
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpCode.trim() || !cpDesc.trim()) return;
    setCpSaving(true);
    try {
      const coupon: CouponDefinition = {
        code: cpCode.trim().toUpperCase(),
        description: cpDesc.trim(),
        type: cpType,
        value: Math.max(1, Number(cpValue) || 10),
        minSubtotal: Math.max(0, Number(cpMin) || 0),
        maxDiscount: cpType === 'percent' ? Number(cpMax) || 2000 : undefined,
        active: true,
      };
      await saveAdminCoupon(coupon);
      setCpCode('');
      setCpDesc('');
    } finally {
      setCpSaving(false);
    }
  };

  if (!user || !isAdminUser) {
    return (
      <div className="bg-[#FAF9F7] min-h-[75vh] py-16 px-4 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white border border-neutral-200 p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto bg-[#0F0F10] text-[#C6A76E] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8A6C3A] font-semibold mb-1.5">
              Restricted Atelier Console
            </p>
            <h1 className="font-display text-3xl font-semibold text-neutral-950">
              Administrator Verification Required
            </h1>
          </div>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Catalog creation, order fulfillment, coupon management, and customer operations are protected by verified administrator rules.
            {user && !user.emailVerified
              ? ' Please verify your email address on your account page.'
              : user
              ? ` Signed in as ${user.email || user.phoneNumber}, which does not have administrator clearance.`
              : ' Sign in with a verified Fashion Hub administrator account to continue.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-6 py-3 bg-[#0F0F10] text-white hover:bg-[#8A6C3A] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Go to Account Sign-In
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-6 py-3 border border-neutral-300 text-neutral-800 hover:border-neutral-950 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[80vh]">
      <div className="bg-[#0F0F10] text-white border-b border-[#C6A76E]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C6A76E] font-semibold mb-1.5">
              Atelier Operations &amp; Commerce Control Center
            </p>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold text-white">
              Fashion Hub Admin Dashboard
            </h1>
          </div>
          <p className="text-xs text-neutral-400">
            Authenticated Administrator: <span className="text-white">{user.email}</span>
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="border border-neutral-200 bg-[#FAF9F7] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Net Revenue</span>
              <TrendingUp className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              ₹{grossRevenue.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Orders</span>
              <Package className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {adminOrders.length}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Live SKUs</span>
              <Box className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {products.length}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Customers</span>
              <Users className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {adminCustomers.length}
            </p>
          </div>

          <div className="border border-neutral-200 bg-[#FAF9F7] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-neutral-500 mb-2">
              <span>Active Coupons</span>
              <Tag className="w-4 h-4 text-[#8A6C3A]" />
            </div>
            <p className="font-display text-3xl font-semibold text-neutral-950 tabular-nums">
              {coupons.length}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-4">
          {[
            { id: 'overview' as const, label: 'Analytics Overview', icon: BarChart3 },
            { id: 'orders' as const, label: `Orders (${adminOrders.length})`, icon: Package },
            { id: 'products' as const, label: `Products & Stock (${products.length})`, icon: Box },
            { id: 'categories' as const, label: 'Categories & Drops', icon: Layers },
            { id: 'coupons' as const, label: `Coupons (${coupons.length})`, icon: Tag },
            { id: 'customers' as const, label: `Customers (${adminCustomers.length})`, icon: Users },
            { id: 'inquiries' as const, label: `Inbox (${adminInquiries.length})`, icon: Inbox },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#0F0F10] text-[#C6A76E]'
                  : 'bg-[#F4F4F2] text-neutral-700 hover:text-neutral-950'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* 1. ANALYTICS OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border border-neutral-200 p-6 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Catalog Distribution by Department
              </h2>
              <div className="space-y-4">
                {(['men', 'women', 'kids'] as Department[]).map((dept) => {
                  const pct = Math.round((deptStats[dept] / Math.max(1, products.length)) * 100);
                  return (
                    <div key={dept} className="space-y-1.5">
                      <div className="flex justify-between text-xs uppercase tracking-wider font-semibold">
                        <span>{dept} Collection</span>
                        <span className="tabular-nums">
                          {deptStats[dept]} SKUs ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-[#F4F4F2] overflow-hidden">
                        <div className="h-full bg-[#0F0F10]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-neutral-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-neutral-950">
                  Low-Stock Inventory Watch
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-xs font-semibold text-[#8A6C3A] hover:underline cursor-pointer"
                >
                  Restock Items
                </button>
              </div>
              <div className="divide-y divide-neutral-200 text-sm">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-neutral-950 truncate">{p.name}</p>
                      <p className="text-[11px] text-neutral-500 uppercase">
                        {p.sku} &middot; {p.department}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 tabular-nums shrink-0">
                      {p.stock} left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Fulfillment &amp; Shipment Tracking Queue
              </h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter orders by status"
                className="px-3.5 py-2 border border-neutral-300 bg-white text-xs font-medium uppercase tracking-wider cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="border border-neutral-200 p-10 text-center text-sm text-neutral-600">
                No orders found under this status filter.
              </div>
            ) : (
              <div className="border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F7] border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600">
                      <th className="py-3.5 px-4 font-semibold">Order #</th>
                      <th className="py-3.5 px-4 font-semibold">Customer &amp; Destination</th>
                      <th className="py-3.5 px-4 font-semibold">Date</th>
                      <th className="py-3.5 px-4 font-semibold">Payment</th>
                      <th className="py-3.5 px-4 font-semibold">Total</th>
                      <th className="py-3.5 px-4 font-semibold">Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-neutral-50/70">
                        <td className="py-4 px-4 font-semibold text-neutral-950 tabular-nums">
                          {order.orderNumber}
                          <span className="block text-[11px] font-normal text-neutral-500">
                            {order.items.length} item(s)
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-neutral-900">{order.customerName}</p>
                          <p className="text-xs text-neutral-500">
                            {order.shippingAddress.city}, {order.shippingAddress.state} &middot;{' '}
                            {order.customerPhone}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-xs text-neutral-600 whitespace-nowrap">
                          {order.createdAtLabel}
                        </td>
                        <td className="py-4 px-4 text-xs uppercase text-neutral-700">
                          {order.paymentMethod} &middot; {order.paymentStatus.replace('_', ' ')}
                        </td>
                        <td className="py-4 px-4 font-semibold tabular-nums">
                          ₹{order.total.toLocaleString('en-IN')}
                        </td>
                        <td className="py-4 px-4">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              void updateOrderStatus(
                                order.id,
                                e.target.value as OrderRecord['status']
                              )
                            }
                            aria-label={`Update status for ${order.orderNumber}`}
                            className="px-3 py-1.5 border border-neutral-300 bg-white text-xs font-medium capitalize cursor-pointer focus:border-[#C6A76E] focus:outline-none"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 3. PRODUCTS & 3D ASSETS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-neutral-950">
                  Catalog Products, Images &amp; 3D Assets
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Add new silhouettes directly to Firestore, update prices/stock, toggle badges, or attach .GLB models.
                </p>
              </div>
              <button
                type="button"
                onClick={resetProductForm}
                className="px-5 py-2.5 bg-[#0F0F10] text-white hover:bg-[#8A6C3A] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C6A76E]" />
                <span>Add New Product</span>
              </button>
            </div>

            {formOpen && (
              <form
                onSubmit={(e) => void handleSaveProduct(e)}
                className="border border-[#C6A76E] bg-[#FAF9F7] p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                  <h3 className="font-display text-xl font-semibold text-neutral-950">
                    {editingId ? `Edit Product (${pSku})` : 'Create New Storefront Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="text-xs uppercase font-semibold text-neutral-600 hover:text-neutral-950 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      SKU Code
                    </label>
                    <input
                      type="text"
                      required
                      value={pSku}
                      onChange={(e) => setPSku(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Product Name
                    </label>
                    <input
                      type="text"
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="e.g. Tailored Silk Blend Trench Coat"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Brand Label
                    </label>
                    <input
                      type="text"
                      required
                      value={pBrand}
                      onChange={(e) => setPBrand(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Department
                    </label>
                    <select
                      value={pDept}
                      onChange={(e) => {
                        const nextDept = e.target.value as Department;
                        setPDept(nextDept);
                        setPCategory(DEPARTMENT_CATEGORIES[nextDept][0]);
                      }}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    >
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                      <option value="kids">Kids</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      list={`cat-list-${pDept}`}
                      required
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                    <datalist id={`cat-list-${pDept}`}>
                      {DEPARTMENT_CATEGORIES[pDept].map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Subcategory (optional)
                    </label>
                    <input
                      type="text"
                      value={pSubcategory}
                      onChange={(e) => setPSubcategory(e.target.value)}
                      placeholder="e.g. Linen, Anarkali, Sneakers"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  {pDept === 'kids' ? (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                        Kids Age Group
                      </label>
                      <select
                        value={pAgeGroup}
                        onChange={(e) => setPAgeGroup(e.target.value as KidsAgeGroup)}
                        className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                      >
                        <option value="">General Kids</option>
                        {KIDS_AGE_GROUPS.map((ag) => (
                          <option key={ag.id} value={ag.id}>
                            {ag.label} ({ag.ageRange})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                        Seasonal Edit
                      </label>
                      <select
                        value={pSeasonalEdit}
                        onChange={(e) => setPSeasonalEdit(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                      >
                        <option value="All-Season">All-Season</option>
                        {SEASONAL_COLLECTIONS.filter((s) => s !== 'All Seasons').map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      MRP (₹)
                    </label>
                    <input
                      type="number"
                      min={100}
                      required
                      value={pOrigPrice}
                      onChange={(e) => setPOrigPrice(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Sale Price (₹)
                    </label>
                    <input
                      type="number"
                      min={100}
                      required
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={pStock}
                      onChange={(e) => setPStock(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Silhouette (3D Mesh)
                    </label>
                    <select
                      value={pSilhouette}
                      onChange={(e) => setPSilhouette(e.target.value as GarmentSilhouette)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    >
                      {SILHOUETTES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Textile Pattern
                    </label>
                    <select
                      value={pPattern}
                      onChange={(e) => setPPattern(e.target.value as GarmentPattern)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    >
                      {PATTERNS.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Sizes (comma-separated)
                    </label>
                    <input
                      type="text"
                      required
                      value={pSizes}
                      onChange={(e) => setPSizes(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Primary Color Name
                    </label>
                    <input
                      type="text"
                      required
                      value={pColorName}
                      onChange={(e) => setPColorName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  <div className="flex items-end gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                        Base Color
                      </label>
                      <input
                        type="color"
                        value={pColorHex}
                        onChange={(e) => setPColorHex(e.target.value)}
                        className="h-9 w-16 border border-neutral-300 bg-white cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                        Accent
                      </label>
                      <input
                        type="color"
                        value={pAccentHex}
                        onChange={(e) => setPAccentHex(e.target.value)}
                        className="h-9 w-16 border border-neutral-300 bg-white cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Product Image URLs (comma-separated, optional)
                    </label>
                    <input
                      type="text"
                      value={pGalleryUrls}
                      onChange={(e) => setPGalleryUrls(e.target.value)}
                      placeholder="https://.../front.jpg, https://.../side.jpg"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Custom 3D Model (.GLB / .GLTF URL, optional)
                    </label>
                    <input
                      type="url"
                      value={pGlbUrl}
                      onChange={(e) => setPGlbUrl(e.target.value)}
                      placeholder="https://.../garment.glb"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Editorial Description
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Fabric weave, drape, and styling details..."
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center gap-5 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={pNew} onChange={(e) => setPNew(e.target.checked)} className="accent-[#0F0F10]" />
                      <span>New Arrival</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={pTrending} onChange={(e) => setPTrending(e.target.checked)} className="accent-[#0F0F10]" />
                      <span>Trending</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={pBest} onChange={(e) => setPBest(e.target.checked)} className="accent-[#0F0F10]" />
                      <span>Best Seller</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={pSaving}
                    className="px-7 py-3 bg-[#0F0F10] text-white hover:bg-[#8A6C3A] text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                  >
                    {pSaving ? 'Saving to Firestore...' : editingId ? 'Update Product' : 'Publish Product'}
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['all', 'men', 'women', 'kids'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDeptFilter(d)}
                    className={`px-3 py-1.5 text-xs uppercase font-semibold border cursor-pointer ${
                      deptFilter === d
                        ? 'bg-[#0F0F10] text-white border-[#0F0F10]'
                        : 'bg-white text-neutral-700 border-neutral-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Search SKU, product name, category..."
                className="px-3.5 py-2 border border-neutral-300 text-xs w-72 focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div className="border border-neutral-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F7] border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600">
                    <th className="py-3 px-4 font-semibold">Piece</th>
                    <th className="py-3 px-4 font-semibold">Dept / Cat</th>
                    <th className="py-3 px-4 font-semibold">Price (₹)</th>
                    <th className="py-3 px-4 font-semibold">Stock</th>
                    <th className="py-3 px-4 font-semibold">Highlights</th>
                    <th className="py-3 px-4 font-semibold">Custom .GLB URL</th>
                    <th className="py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredCatalog.map((p) => {
                    const glbVal = draftModels[p.id] ?? p.model3dUrl ?? '';
                    return (
                      <tr key={p.id} className="hover:bg-neutral-50/70">
                        <td className="py-3 px-4">
                          <p className="font-medium text-neutral-950">{p.name}</p>
                          <p className="text-[11px] text-neutral-500">
                            {p.sku} {p.isCustomDb ? '· DB Record' : ''}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs capitalize text-neutral-600">
                          {p.department} &middot; {p.category}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min={100}
                            step={100}
                            defaultValue={p.price}
                            onBlur={(e) => {
                              const next = Number(e.target.value);
                              if (Number.isFinite(next) && next >= 100 && next !== p.price) {
                                updateProductOverride(p.id, { price: next });
                              }
                            }}
                            className="w-24 px-2 py-1 border border-neutral-300 text-xs tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min={0}
                            defaultValue={p.stock}
                            onBlur={(e) => {
                              const next = Number(e.target.value);
                              if (Number.isFinite(next) && next >= 0 && next !== p.stock) {
                                updateProductOverride(p.id, { stock: next });
                              }
                            }}
                            className="w-16 px-2 py-1 border border-neutral-300 text-xs tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <button
                              type="button"
                              onClick={() => updateProductOverride(p.id, { isNewArrival: !p.isNewArrival })}
                              className={`px-2 py-0.5 border cursor-pointer ${
                                p.isNewArrival ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]' : 'border-neutral-300 text-neutral-500'
                              }`}
                            >
                              New
                            </button>
                            <button
                              type="button"
                              onClick={() => updateProductOverride(p.id, { isTrending: !p.isTrending })}
                              className={`px-2 py-0.5 border cursor-pointer ${
                                p.isTrending ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]' : 'border-neutral-300 text-neutral-500'
                              }`}
                            >
                              Trend
                            </button>
                            <button
                              type="button"
                              onClick={() => updateProductOverride(p.id, { isBestSeller: !p.isBestSeller })}
                              className={`px-2 py-0.5 border cursor-pointer ${
                                p.isBestSeller ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]' : 'border-neutral-300 text-neutral-500'
                              }`}
                            >
                              Best
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="url"
                              value={glbVal}
                              onChange={(e) =>
                                setDraftModels((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              placeholder="https://.../garment.glb"
                              className="w-44 px-2 py-1 border border-neutral-300 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProductOverride(p.id, {
                                  model3dUrl: glbVal.trim() || undefined,
                                })
                              }
                              className="px-2 py-1 bg-[#0F0F10] text-white text-[11px] font-medium cursor-pointer hover:bg-[#8A6C3A]"
                            >
                              Apply
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="text-xs font-semibold text-neutral-900 hover:text-[#8A6C3A] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate('product', p.id)}
                              className="text-xs font-semibold text-[#8A6C3A] hover:underline cursor-pointer"
                            >
                              3D View
                            </button>
                            {p.isCustomDb && (
                              <button
                                type="button"
                                onClick={() => void deleteAdminProduct(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="text-red-700 hover:text-red-900 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. CATEGORIES & COLLECTIONS / DAILY UPDATES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <form onSubmit={(e) => void handleSaveCategory(e)} className="border border-neutral-200 bg-[#FAF9F7] p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-neutral-950">
                  Add Custom Category
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Department
                    </label>
                    <select
                      value={catDept}
                      onChange={(e) => setCatDept(e.target.value as Department)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    >
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                      <option value="kids">Kids</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Category Name
                    </label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Resort Co-Ords"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Subcategories (comma-separated, optional)
                  </label>
                  <input
                    type="text"
                    value={catSubs}
                    onChange={(e) => setCatSubs(e.target.value)}
                    placeholder="Linen Sets, Printed Silk Sets"
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={catSaving}
                  className="px-5 py-2.5 bg-[#0F0F10] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                >
                  {catSaving ? 'Saving...' : 'Create Category'}
                </button>
              </form>

              <div className="border border-neutral-200 p-6 space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-neutral-700">
                  Live Custom Categories ({customCategories.length})
                </h3>
                {customCategories.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    All built-in Men, Women &amp; Kids taxonomies are active. Custom categories created above will appear here immediately.
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-200">
                    {customCategories.map((c) => (
                      <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                        <div>
                          <span className="font-medium text-neutral-950">{c.name}</span>
                          <span className="text-xs text-neutral-500 uppercase ml-2">({c.department})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteAdminCategory(c.id)}
                          className="text-xs text-red-700 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <form onSubmit={(e) => void handleSaveCollection(e)} className="border border-neutral-200 bg-[#FAF9F7] p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-neutral-950">
                  Publish Seasonal Collection / Daily Fashion Update
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={colTitle}
                      onChange={(e) => setColTitle(e.target.value)}
                      placeholder="e.g. Diwali Handloom Capsule Drop"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Season
                    </label>
                    <select
                      value={colSeason}
                      onChange={(e) => setColSeason(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    >
                      {SEASONAL_COLLECTIONS.filter((s) => s !== 'All Seasons').map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Department Focus
                    </label>
                    <select
                      value={colDept}
                      onChange={(e) => setColDept(e.target.value as 'all' | Department)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    >
                      <option value="all">All Departments</option>
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                      <option value="kids">Kids</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Tagline Badge
                    </label>
                    <input
                      type="text"
                      value={colTag}
                      onChange={(e) => setColTag(e.target.value)}
                      placeholder="Daily Runway Dispatch"
                      className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  value={colSubtitle}
                  onChange={(e) => setColSubtitle(e.target.value)}
                  placeholder="Describe the capsule silhouette story and styling highlight..."
                  className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                />
                <div className="flex items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={colDaily}
                      onChange={(e) => setColDaily(e.target.checked)}
                      className="accent-[#0F0F10]"
                    />
                    <span>Mark as Daily Fashion Update</span>
                  </label>
                  <button
                    type="submit"
                    disabled={colSaving}
                    className="px-5 py-2.5 bg-[#0F0F10] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                  >
                    {colSaving ? 'Publishing...' : 'Publish Collection'}
                  </button>
                </div>
              </form>

              <div className="border border-neutral-200 p-6 space-y-3">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-neutral-700">
                  Published Collections &amp; Daily Updates ({collections.length})
                </h3>
                <div className="divide-y divide-neutral-200">
                  {collections.map((c) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-medium text-neutral-950">{c.title}</p>
                        <p className="text-[11px] text-neutral-500">
                          {c.season} {c.isDailyUpdate ? '· Daily Update' : '· Seasonal Capsule'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteFashionCollection(c.id)}
                        className="text-xs text-red-700 hover:underline cursor-pointer shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. COUPONS */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) => void handleSaveCoupon(e)}
              className="lg:col-span-5 border border-neutral-200 bg-[#FAF9F7] p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Create Promo Coupon
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Code
                  </label>
                  <input
                    type="text"
                    required
                    value={cpCode}
                    onChange={(e) => setCpCode(e.target.value)}
                    placeholder="LUXE25"
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Discount Type
                  </label>
                  <select
                    value={cpType}
                    onChange={(e) => setCpType(e.target.value as 'percent' | 'flat')}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Value
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={cpValue}
                    onChange={(e) => setCpValue(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Min Spend (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={cpMin}
                    onChange={(e) => setCpMin(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Max Cap (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cpMax}
                    onChange={(e) => setCpMax(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs tabular-nums"
                  />
                </div>
              </div>
              <input
                type="text"
                required
                value={cpDesc}
                onChange={(e) => setCpDesc(e.target.value)}
                placeholder="e.g. 25% off luxury festive wardrobe orders above ₹3,999"
                className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs"
              />
              <button
                type="submit"
                disabled={cpSaving}
                className="w-full py-3 bg-[#0F0F10] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                {cpSaving ? 'Activating...' : 'Save Coupon Code'}
              </button>
            </form>

            <div className="lg:col-span-7 border border-neutral-200 divide-y divide-neutral-200 h-fit">
              {coupons.map((cp) => (
                <div key={cp.code} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-neutral-950 tracking-wider">
                      {cp.code}{' '}
                      <span className="text-xs font-normal text-[#8A6C3A] ml-2">
                        {cp.type === 'percent' ? `${cp.value}% Off` : `₹${cp.value} Off`} &middot; Min ₹
                        {cp.minSubtotal.toLocaleString('en-IN')}
                      </span>
                    </p>
                    <p className="text-xs text-neutral-600 mt-0.5">{cp.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteAdminCoupon(cp.id || cp.code)}
                    className="text-xs text-red-700 hover:underline cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Registered Customer Directory
            </h2>
            {adminCustomers.length === 0 ? (
              <div className="border border-neutral-200 p-10 text-center text-sm text-neutral-600">
                Customer profiles appear here as users register and sign in.
              </div>
            ) : (
              <div className="border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F7] border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600">
                      <th className="py-3.5 px-4 font-semibold">Client</th>
                      <th className="py-3.5 px-4 font-semibold">Contact</th>
                      <th className="py-3.5 px-4 font-semibold">Joined</th>
                      <th className="py-3.5 px-4 font-semibold">Orders</th>
                      <th className="py-3.5 px-4 font-semibold">Lifetime Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {adminCustomers.map((c) => {
                      const cOrders = adminOrders.filter(
                        (o) => o.userId === c.uid && o.status !== 'cancelled'
                      );
                      const ltv = cOrders.reduce((acc, o) => acc + o.total, 0);
                      return (
                        <tr key={c.uid}>
                          <td className="py-3.5 px-4 font-medium text-neutral-950">
                            {c.displayName}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-neutral-600">
                            {c.email || c.phone || 'Verified Phone Account'}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-neutral-500">
                            {c.createdAtLabel}
                          </td>
                          <td className="py-3.5 px-4 text-xs tabular-nums font-medium">
                            {cOrders.length}
                          </td>
                          <td className="py-3.5 px-4 text-xs tabular-nums font-semibold">
                            ₹{ltv.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 7. INQUIRIES & NEWSLETTER */}
        {activeTab === 'inquiries' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Concierge Inquiries ({adminInquiries.length})
              </h2>
              {adminInquiries.length === 0 ? (
                <div className="border border-neutral-200 p-8 text-center text-sm text-neutral-600">
                  No customer inquiries submitted yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {adminInquiries.map((inq) => (
                    <div key={inq.id} className="border border-neutral-200 p-5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-neutral-500">
                        <span className="font-semibold text-neutral-900">{inq.name}</span>
                        <span>{inq.createdAtLabel}</span>
                      </div>
                      <p className="text-xs text-[#8A6C3A]">{inq.email}</p>
                      <p className="text-sm font-semibold text-neutral-950">{inq.subject}</p>
                      <p className="text-sm text-neutral-700 leading-relaxed">{inq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Newsletter Subscribers ({adminNewsletter.length})
              </h2>
              {adminNewsletter.length === 0 ? (
                <div className="border border-neutral-200 p-8 text-center text-sm text-neutral-600">
                  No editorial newsletter subscribers yet.
                </div>
              ) : (
                <div className="border border-neutral-200 divide-y divide-neutral-200">
                  {adminNewsletter.map((sub) => (
                    <div key={sub.id} className="px-5 py-3 flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-2 text-neutral-900 truncate">
                        <Mail className="w-4 h-4 text-[#8A6C3A] shrink-0" />
                        <span className="truncate">{sub.email}</span>
                      </span>
                      <span className="text-xs text-neutral-500 shrink-0">{sub.subscribedAtLabel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
