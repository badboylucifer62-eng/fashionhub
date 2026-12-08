import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Compass,
  GitCompare,
  Heart,
  Menu,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { KIDS_AGE_GROUPS, KIDS_CATEGORIES, MEN_TAXONOMY, WOMEN_TAXONOMY } from '../data/taxonomy';
import type { Department, PageRoute } from '../types/store';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    products,
    searchQuery,
    setSearchQuery,
    cartTotals,
    wishlist,
    compareIds,
    user,
    isAdminUser,
    displayName,
  } = useStore();

  const [promoDismissed, setPromoDismissed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuDept, setMegaMenuDept] = useState<Department | null>(null);

  const primaryNav: { label: string; route: PageRoute; megaDept?: Department }[] = [
    { label: 'Men', route: 'men', megaDept: 'men' },
    { label: 'Women', route: 'women', megaDept: 'women' },
    { label: 'Kids', route: 'kids', megaDept: 'kids' },
    { label: 'New Arrivals', route: 'new-arrivals' },
    { label: 'Matching', route: 'matching' },
    { label: 'AI Studio', route: 'ai-studio' },
    { label: 'Collections', route: 'collections' },
    { label: 'Offers', route: 'offers' },
    { label: '3D Showroom', route: 'showroom' },
  ];

  const liveMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subcategory || '').toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [searchQuery, products]);

  const handleNavClick = (nextRoute: PageRoute) => {
    navigate(nextRoute);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setMegaMenuDept(null);
  };

  return (
    <>
      {!promoDismissed && (
        <div className="bg-[#0F0F10] text-neutral-200 text-xs py-2 px-4 hidden sm:flex items-center justify-center relative border-b border-[#C6A76E]/25">
          <p className="tracking-wide text-center">
            Complimentary express shipping above ₹2,999 &middot; Use code{' '}
            <button
              type="button"
              onClick={() => handleNavClick('offers')}
              className="underline underline-offset-4 font-semibold text-[#C6A76E] hover:text-white cursor-pointer"
            >
              FASHION15
            </button>{' '}
            for 15% off &middot;{' '}
            <button
              type="button"
              onClick={() => handleNavClick('ai-studio')}
              className="underline underline-offset-4 hover:text-[#C6A76E] cursor-pointer"
            >
              Try AI Fashion Design Studio
            </button>
          </p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-4 p-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header
        onMouseLeave={() => setMegaMenuDept(null)}
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 lg:h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-neutral-800 hover:text-neutral-950 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-neutral-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Fashion Hub
            </button>
          </div>

          {/* Zone 2: Single-line Desktop Navigation with Mega Menu Triggers */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-3 xl:gap-4 text-[12px] xl:text-[13px] font-medium text-neutral-600"
          >
            <button
              type="button"
              onMouseEnter={() => setMegaMenuDept(null)}
              onClick={() => handleNavClick('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                route === 'home'
                  ? 'text-neutral-950 border-[#C6A76E]'
                  : 'border-transparent hover:text-neutral-950'
              }`}
            >
              Home
            </button>
            {primaryNav.map((item) => (
              <button
                key={item.route}
                type="button"
                onMouseEnter={() => setMegaMenuDept(item.megaDept || null)}
                onClick={() => handleNavClick(item.route)}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors inline-flex items-center gap-1 cursor-pointer ${
                  route === item.route || (item.megaDept && megaMenuDept === item.megaDept)
                    ? 'text-neutral-950 border-[#C6A76E] font-semibold'
                    : item.route === 'showroom' || item.route === 'ai-studio'
                    ? 'border-transparent text-[#8A6C3A] hover:text-neutral-950'
                    : 'border-transparent hover:text-neutral-950'
                }`}
              >
                {item.route === 'showroom' && <Compass className="w-3.5 h-3.5" />}
                {item.route === 'ai-studio' && <Sparkles className="w-3.5 h-3.5" />}
                <span>{item.label}</span>
                {item.megaDept && <ChevronDown className="w-3 h-3 opacity-60" />}
              </button>
            ))}
          </nav>

          {/* Zone 3: Search, Compare, Admin, Account, Wishlist & Bag */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle product search"
              className="p-2 text-neutral-700 hover:text-neutral-950 transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => handleNavClick('compare')}
                aria-label={`Compare (${compareIds.length})`}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#8A6C3A] hover:text-neutral-950 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GitCompare className="w-4 h-4" />
                <span className="tabular-nums">({compareIds.length})</span>
              </button>
            )}

            {isAdminUser && (
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                aria-label="Admin Dashboard"
                className={`hidden md:inline-flex items-center gap-1 px-2 py-1.5 text-[12px] font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  route === 'admin'
                    ? 'text-[#8A6C3A] underline underline-offset-4'
                    : 'text-neutral-700 hover:text-[#8A6C3A]'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavClick('account')}
              aria-label="My Account"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'account' ? 'text-neutral-950 underline underline-offset-4' : 'text-neutral-700 hover:text-neutral-950'
              }`}
            >
              <User className="w-[17px] h-[17px]" />
              <span className="max-w-[78px] truncate">
                {user ? displayName.split(' ')[0] : 'Account'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('wishlist')}
              aria-label={`Wishlist (${wishlist.length})`}
              className={`inline-flex items-center gap-1 px-1.5 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'wishlist' ? 'text-neutral-950' : 'text-neutral-700 hover:text-neutral-950'
              }`}
            >
              <Heart className="w-[17px] h-[17px]" />
              <span className="tabular-nums text-xs">({wishlist.length})</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('cart')}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0F0F10] text-white text-xs font-medium tracking-wide whitespace-nowrap shrink-0 hover:bg-[#8A6C3A] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({cartTotals.itemCount})</span>
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Dropdown */}
        {megaMenuDept && (
          <div className="hidden lg:block border-t border-neutral-200 bg-white shadow-xl">
            <div className="max-w-[1440px] mx-auto px-10 py-8">
              {megaMenuDept === 'men' && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#8A6C3A] font-semibold">
                      Men’s Complete Wardrobe &middot; 9 Categories &amp; Tailored Subcategories
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('men');
                        setMegaMenuDept(null);
                      }}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-950 hover:text-[#8A6C3A] underline underline-offset-4 cursor-pointer"
                    >
                      Explore All Menswear
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-6">
                    {MEN_TAXONOMY.map((group) => (
                      <div key={group.category}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate('men', null, { category: group.category });
                            setMegaMenuDept(null);
                          }}
                          className="text-xs font-semibold uppercase tracking-wider text-neutral-950 hover:text-[#8A6C3A] mb-2 text-left cursor-pointer"
                        >
                          {group.category}
                        </button>
                        <ul className="space-y-1">
                          {group.subcategories.map((sub) => (
                            <li key={sub}>
                              <button
                                type="button"
                                onClick={() => {
                                  navigate('men', null, { category: group.category, subcategory: sub });
                                  setMegaMenuDept(null);
                                }}
                                className="text-xs text-neutral-600 hover:text-neutral-950 text-left cursor-pointer"
                              >
                                {sub}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {megaMenuDept === 'women' && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#8A6C3A] font-semibold">
                      Women’s International Fashion &amp; Couture Archive (20 Categories)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('women');
                        setMegaMenuDept(null);
                      }}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-950 hover:text-[#8A6C3A] underline underline-offset-4 cursor-pointer"
                    >
                      Explore All Womenswear
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-x-6 gap-y-2.5">
                    {WOMEN_TAXONOMY.map((item) => (
                      <button
                        key={item.category}
                        type="button"
                        onClick={() => {
                          navigate('women', null, { category: item.category });
                          setMegaMenuDept(null);
                        }}
                        className="text-left text-xs font-medium text-neutral-700 hover:text-[#8A6C3A] py-1 border-b border-neutral-100 cursor-pointer"
                      >
                        {item.category}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {megaMenuDept === 'kids' && (
                <div>
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#8A6C3A] font-semibold">
                      Kids Atelier &middot; Age-Tiered Collections (0–18 Years)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('kids');
                        setMegaMenuDept(null);
                      }}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-950 hover:text-[#8A6C3A] underline underline-offset-4 cursor-pointer"
                    >
                      Explore All Kids Wear
                    </button>
                  </div>
                  <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-950 mb-3">
                        Shop By Age Group
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {KIDS_AGE_GROUPS.map((ag) => (
                          <button
                            key={ag.id}
                            type="button"
                            onClick={() => {
                              navigate('kids', null, { ageGroup: ag.id });
                              setMegaMenuDept(null);
                            }}
                            className="p-2.5 border border-neutral-200 hover:border-[#C6A76E] text-left cursor-pointer"
                          >
                            <p className="text-xs font-semibold text-neutral-950">{ag.label}</p>
                            <p className="text-[11px] text-neutral-500">{ag.ageRange}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-7">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-950 mb-3">
                        Kids Categories
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {KIDS_CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              navigate('kids', null, { category: cat });
                              setMegaMenuDept(null);
                            }}
                            className="text-left text-xs text-neutral-700 hover:text-[#8A6C3A] py-1.5 border-b border-neutral-100 cursor-pointer"
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Mega Menu Quick Links */}
              <div className="mt-6 pt-4 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-500">
                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => handleNavClick('matching')}
                    className="font-semibold text-[#8A6C3A] hover:underline cursor-pointer"
                  >
                    Shop Matching Couple &amp; Family Outfits
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('about')}
                    className="hover:text-neutral-950 cursor-pointer"
                  >
                    About Fashion Hub
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('contact')}
                    className="hover:text-neutral-950 cursor-pointer"
                  >
                    Contact Concierge
                  </button>
                </div>
                <span>Free Express Delivery Above ₹2,999</span>
              </div>
            </div>
          </div>
        )}

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-neutral-200 bg-white">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4">
              <div className="flex items-center gap-3 border-b border-neutral-300 pb-2">
                <Search className="w-4 h-4 text-neutral-500 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      navigate('collections');
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search oversized tees, silk sarees, sherwanis, teen hoodies, or brands..."
                  className="w-full text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none bg-transparent"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    navigate('collections');
                    setSearchOpen(false);
                  }}
                  className="px-4 py-1.5 bg-[#0F0F10] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search All
                </button>
              </div>

              {liveMatches.length > 0 && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {liveMatches.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        navigate('product', p.id);
                        setSearchOpen(false);
                      }}
                      className="text-left p-2.5 border border-neutral-200 hover:border-[#C6A76E] transition-colors cursor-pointer"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                        {p.department} &middot; {p.subcategory || p.category}
                      </p>
                      <p className="text-xs font-medium text-neutral-900 truncate mt-0.5">
                        {p.name}
                      </p>
                      <p className="text-xs font-semibold text-neutral-900 tabular-nums mt-1">
                        ₹{p.price.toLocaleString('en-IN')}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col justify-between p-6 overflow-y-auto shadow-xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                <span className="font-display text-2xl font-semibold text-neutral-950">
                  Fashion Hub
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-neutral-600 hover:text-neutral-950 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1">
                {[
                  { label: 'Home', route: 'home' as PageRoute },
                  ...primaryNav,
                  { label: `Compare (${compareIds.length})`, route: 'compare' as PageRoute },
                  { label: 'About Us', route: 'about' as PageRoute },
                  { label: 'Contact Us', route: 'contact' as PageRoute },
                  { label: 'My Account', route: 'account' as PageRoute },
                  { label: `Wishlist (${wishlist.length})`, route: 'wishlist' as PageRoute },
                  { label: `Shopping Cart (${cartTotals.itemCount})`, route: 'cart' as PageRoute },
                  { label: 'Admin Dashboard', route: 'admin' as PageRoute },
                ].map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNavClick(item.route)}
                    className={`text-left py-2.5 px-2 text-sm font-medium border-b border-neutral-100 transition-colors cursor-pointer ${
                      route === item.route ? 'text-[#8A6C3A] font-semibold' : 'text-neutral-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="pt-6 text-xs text-neutral-500">
              Complimentary express shipping on orders above ₹2,999.
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
