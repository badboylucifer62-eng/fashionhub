import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Box, Check, Compass, Copy } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { COUPON_CODES, EDITORIAL_IMAGES, TESTIMONIALS } from '../data/catalog';
import { useStore } from '../context/StoreContext';

type ShowcaseTab = 'new' | 'trending' | 'bestsellers';

export const HomePage: React.FC = () => {
  const { products, navigate, subscribeNewsletter } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('new');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const heroCardY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  const showcaseProducts = useMemo(() => {
    if (activeTab === 'new') return products.filter((p) => p.isNewArrival).slice(0, 5);
    if (activeTab === 'trending') return products.filter((p) => p.isTrending).slice(0, 5);
    return products.filter((p) => p.isBestSeller).slice(0, 5);
  }, [activeTab, products]);

  const featured3dProduct = useMemo(
    () => products.find((p) => p.id === 'fh-w-11') || products[0],
    [products]
  );

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse' || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({
      rx: Number((-ny * 7).toFixed(2)),
      ry: Number((nx * 9).toFixed(2)),
    });
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setNewsletterSubmitting(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterSuccess(true);
      setNewsletterEmail('');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  return (
    <div className="bg-white overflow-x-clip">
      {/* 1. Cinematic 3D Parallax Fashion Hero */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
        className="relative w-full min-h-[600px] sm:min-h-[680px] lg:min-h-[760px] xl:min-h-[820px] overflow-hidden bg-[#0F0F10] flex items-end"
      >
        {/* Parallax Editorial Campaign Backdrop */}
        <motion.div
          style={reduceMotion ? undefined : { y: heroBgY }}
          className="absolute inset-0 scale-[1.06]"
        >
          <img
            src={EDITORIAL_IMAGES.hero}
            alt="Fashion Hub Autumn Winter 3D Luxury Campaign"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-85"
          />
        </motion.div>

        {/* Cinematic Obsidian & Warm Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F10] via-[#0F0F10]/45 to-[#0F0F10]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F10]/85 via-[#0F0F10]/30 to-transparent" />

        {/* Architectural Hairline Accent Frame */}
        <div className="hidden lg:block absolute inset-x-10 inset-y-8 border border-[#C6A76E]/20 pointer-events-none" />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          {/* Left Campaign Typography */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl text-white"
          >
            <p className="text-xs font-semibold tracking-[0.26em] uppercase text-[#C6A76E] mb-3.5">
              Autumn / Winter &middot; 3D Atelier Capsule
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[68px] font-semibold leading-[1.03] tracking-tight text-balance mb-5">
              Tailored Forms for Modern Wardrobes
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 max-w-lg leading-relaxed mb-8">
              Discover Belgian linen, 240 GSM Supima essentials, and handloom Chanderi weaves—now inspectable in 360&deg; interactive 3D across our flagship virtual showroom.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('new-arrivals')}
                className="px-7 py-3.5 bg-[#C6A76E] text-[#0F0F10] text-xs font-semibold tracking-wider uppercase hover:bg-white transition-colors inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('showroom')}
                className="px-7 py-3.5 bg-[#0F0F10]/85 text-white border border-[#C6A76E]/70 text-xs font-semibold tracking-wider uppercase hover:bg-[#C6A76E] hover:text-[#0F0F10] transition-colors inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Enter 3D Showroom</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="px-4 py-3.5 text-neutral-200 text-xs font-medium tracking-wider uppercase underline underline-offset-8 hover:text-[#C6A76E] transition-colors whitespace-nowrap cursor-pointer"
              >
                All Collections
              </button>
            </div>
          </motion.div>

          {/* Right Floating 3D Atelier Preview Object */}
          <motion.div
            style={reduceMotion ? undefined : { y: heroCardY }}
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:block w-[320px] xl:w-[350px] shrink-0"
          >
            <div
              style={
                reduceMotion
                  ? undefined
                  : {
                      transform: `perspective(1100px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                      transition: heroTilt.rx === 0 ? 'transform 350ms ease-out' : 'transform 90ms linear',
                    }
              }
              className="bg-[#1D1D1F]/95 border border-[#C6A76E]/45 p-4 shadow-2xl text-white"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#0F0F10] mb-3.5">
                <img
                  src={featured3dProduct.lookbookImage}
                  alt={featured3dProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-[#0F0F10]/90 border border-[#C6A76E]/50 text-[10px] font-semibold uppercase tracking-widest text-[#C6A76E] inline-flex items-center gap-1">
                  <Box className="w-3 h-3" />
                  <span>3D Interactive Piece</span>
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A76E]">
                {featured3dProduct.collectionName}
              </p>
              <p className="font-display text-xl font-semibold text-white mt-0.5 truncate">
                {featured3dProduct.name}
              </p>
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-sm font-semibold tabular-nums text-neutral-100">
                  ₹{featured3dProduct.price.toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('product', featured3dProduct.id)}
                  className="text-xs font-semibold uppercase tracking-wider text-[#C6A76E] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Inspect 3D</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Shop Men, Shop Women, Shop Kids Departments */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5 }}
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#8A6C3A] font-semibold mb-1.5">
              Curated Departments
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('collections')}
            className="text-xs font-semibold uppercase tracking-wider text-neutral-900 inline-flex items-center gap-1.5 hover:text-[#8A6C3A] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {[
            {
              title: 'Shop Men',
              subtitle: 'Tailored Jackets · Oxford Shirts · Selvedge Denim',
              image: EDITORIAL_IMAGES.men,
              route: 'men' as const,
            },
            {
              title: 'Shop Women',
              subtitle: 'Mulberry Silk Dresses · Chanderi Sarees · Kurtis',
              image: EDITORIAL_IMAGES.women,
              route: 'women' as const,
            },
            {
              title: 'Shop Kids',
              subtitle: 'Organic Cotton Knits · Chambray · Court Sneakers',
              image: EDITORIAL_IMAGES.kids,
              route: 'kids' as const,
            },
          ].map((dept) => (
            <button
              key={dept.route}
              type="button"
              onClick={() => navigate(dept.route)}
              className="group relative aspect-[4/3] w-full overflow-hidden bg-[#0F0F10] text-left border border-neutral-200 hover:border-[#C6A76E] transition-colors cursor-pointer"
            >
              <img
                src={dept.image}
                alt={dept.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F10]/85 via-[#0F0F10]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-[11px] uppercase tracking-wider text-[#C6A76E] mb-1">
                  {dept.subtitle}
                </p>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl lg:text-3xl font-semibold">
                    {dept.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium tracking-wider uppercase group-hover:translate-x-1 group-hover:text-[#C6A76E] transition-all">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </motion.section>

      {/* 3. Virtual 3D Showroom Invitation Band */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="bg-[#0F0F10] text-white border-y border-[#C6A76E]/30"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A76E] mb-2">
              Three-Wing Interactive Spatial Boutique
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-white mb-2">
              Step Inside the 3D Virtual Fashion Showroom
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Walk freely between our Men&rsquo;s Pavilion, Women&rsquo;s Atelier, and Kids&rsquo; Studio. Rotate bespoke 3D pieces on illuminated travertine plinths and add directly to your shopping bag.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('showroom')}
              className="px-7 py-3.5 bg-[#C6A76E] text-[#0F0F10] hover:bg-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Launch 3D Showroom</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* 4. New Arrivals / Trending Products / Best Sellers Switcher */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5 }}
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-18"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#8A6C3A] font-semibold mb-1">
              Season Highlights
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
              {activeTab === 'new'
                ? 'New Arrivals'
                : activeTab === 'trending'
                ? 'Trending Products'
                : 'Best Sellers'}
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F4F4F2] border border-neutral-200 self-start md:self-auto">
            {[
              { id: 'new' as const, label: 'New Arrivals' },
              { id: 'trending' as const, label: 'Trending Now' },
              { id: 'bestsellers' as const, label: 'Best Sellers' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0F0F10] text-[#C6A76E] shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={() => navigate(activeTab === 'new' ? 'new-arrivals' : 'collections')}
            className="px-6 py-2.5 border border-[#0F0F10] text-neutral-950 text-xs font-semibold tracking-wider uppercase hover:bg-[#0F0F10] hover:text-[#C6A76E] transition-colors cursor-pointer"
          >
            Browse All {activeTab === 'new' ? 'New Arrivals' : 'Products'}
          </button>
        </div>
      </motion.section>

      {/* 5. Exclusive & Seasonal Collections Split */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5 }}
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20 border-t border-neutral-200/80"
      >
        <div className="mb-8">
          <p className="text-xs tracking-[0.18em] uppercase text-[#8A6C3A] font-semibold mb-1.5">
            Exclusive &amp; Seasonal Collections
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
            Signature Capsules
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <div className="group border border-neutral-200 hover:border-[#C6A76E] transition-colors flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F4F2]">
              <img
                src={EDITORIAL_IMAGES.festive}
                alt="Heritage Festive Handloom Couture"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 lg:p-8 flex flex-col justify-between flex-1">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#8A6C3A] font-semibold mb-2">
                  Festive Capsule &middot; Kora Loom
                </p>
                <h3 className="font-display text-2xl lg:text-3xl font-semibold text-neutral-950 mb-2">
                  Heritage Handloom &amp; Festive Couture
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed mb-6">
                  Pure mulberry silk Chanderi sarees woven with antique zari alongside structured midnight velvet bandhgala jackets.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="self-start inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-950 border-b border-neutral-950 pb-1 hover:text-[#8A6C3A] hover:border-[#8A6C3A] transition-colors cursor-pointer"
              >
                <span>Shop Festive Capsule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="group border border-neutral-200 hover:border-[#C6A76E] transition-colors flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F4F2]">
              <img
                src={EDITORIAL_IMAGES.accessories}
                alt="Footwear and Leather Accessories Atelier"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 lg:p-8 flex flex-col justify-between flex-1">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#8A6C3A] font-semibold mb-2">
                  Seasonal Edit &middot; Leather &amp; Horology
                </p>
                <h3 className="font-display text-2xl lg:text-3xl font-semibold text-neutral-950 mb-2">
                  Footwear &amp; Leather Atelier
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed mb-6">
                  Blake-stitched calfskin penny loafers, structured geometric crossbody bags, Italian bio-acetate frames, and brushed steel timepieces.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="self-start inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-950 border-b border-neutral-950 pb-1 hover:text-[#8A6C3A] hover:border-[#8A6C3A] transition-colors cursor-pointer"
              >
                <span>Shop Footwear &amp; Accessories</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 6. Special Offers Privilege Band */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5 }}
        className="bg-[#FAF9F7] border-y border-neutral-200/80"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#8A6C3A] font-semibold mb-1.5">
                Special Offers
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
                Seasonal Savings &amp; Member Privileges
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('offers')}
              className="px-6 py-3 bg-[#0F0F10] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#8A6C3A] transition-colors self-start lg:self-auto cursor-pointer"
            >
              View All Offer Pieces
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COUPON_CODES.map((coupon) => (
              <div
                key={coupon.code}
                className="bg-white border border-neutral-200 hover:border-[#C6A76E] transition-colors p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm font-semibold tracking-wider text-neutral-950 tabular-nums">
                      {coupon.code}
                    </span>
                    <span className="text-xs font-semibold text-[#8A6C3A]">
                      Min ₹{coupon.minSubtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {coupon.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(coupon.code)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-800 hover:text-[#8A6C3A] cursor-pointer self-start"
                >
                  {copiedCode === coupon.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#8A6C3A]" />
                      <span>Copied {coupon.code}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. Customer Testimonials & Newsletter Subscription */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5 }}
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20"
      >
        <div className="mb-10">
          <p className="text-xs tracking-[0.18em] uppercase text-[#8A6C3A] font-semibold mb-1.5">
            Client Stories
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold text-neutral-950">
            Verified Customer Reviews
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-16">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.id}
              className="border border-neutral-200 p-6 lg:p-8 flex flex-col justify-between gap-6 bg-white"
            >
              <p className="text-sm text-neutral-700 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <footer className="border-t border-neutral-100 pt-4">
                <p className="text-sm font-semibold text-neutral-950">{t.name}</p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {t.role} &middot; Verified Buyer: {t.purchased}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Newsletter Subscription */}
        <div className="border border-[#C6A76E]/50 bg-[#0F0F10] text-white p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C6A76E] font-semibold mb-2">
              Private Dispatch
            </p>
            <h3 className="font-display text-2xl lg:text-3xl font-semibold text-white mb-2">
              Receive Early Capsule Access
            </h3>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Join our editorial mailing list for seasonal lookbooks, 3D capsule previews, handloom restocks, and private privileges.
            </p>
          </div>

          <form
            onSubmit={(e) => void handleNewsletterSubmit(e)}
            className="w-full max-w-md flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                setNewsletterSuccess(false);
              }}
              placeholder="Enter your email address"
              aria-label="Newsletter email address"
              className="flex-1 px-4 py-3 bg-[#1D1D1F] border border-white/20 text-sm text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#C6A76E]"
            />
            <button
              type="submit"
              disabled={newsletterSubmitting}
              className="px-6 py-3 bg-[#C6A76E] text-[#0F0F10] text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {newsletterSubmitting ? 'Joining...' : newsletterSuccess ? 'Subscribed' : 'Subscribe'}
            </button>
          </form>
        </div>
      </motion.section>
    </div>
  );
};
