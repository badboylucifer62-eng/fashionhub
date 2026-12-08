import React from 'react';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../types/store';

export const Footer: React.FC = () => {
  const { navigate } = useStore();

  const linkClass =
    'text-sm text-neutral-400 hover:text-[#C6A76E] transition-colors text-left cursor-pointer';

  const navItem = (label: string, target: PageRoute) => (
    <button type="button" onClick={() => navigate(target)} className={linkClass}>
      {label}
    </button>
  );

  return (
    <footer className="border-t border-[#C6A76E]/25 bg-[#0F0F10] text-neutral-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          <div>
            <p className="font-display text-2xl font-semibold tracking-tight text-white mb-3">
              Fashion Hub
            </p>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
              Contemporary tailoring, natural-fiber everyday essentials, and Indian handloom couture—crafted with 3D digital inspection across Men, Women, and Kids.
            </p>
            <p className="text-xs text-[#C6A76E] mt-5">
              Flagship Atelier &middot; Bengaluru &middot; Mumbai &middot; New Delhi
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C6A76E] mb-4">
              Departments
            </h3>
            <div className="flex flex-col gap-2.5">
              {navItem('Home', 'home')}
              {navItem('Shop Men', 'men')}
              {navItem('Shop Women', 'women')}
              {navItem('Shop Kids', 'kids')}
              {navItem('New Arrivals', 'new-arrivals')}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C6A76E] mb-4">
              Curated Edits
            </h3>
            <div className="flex flex-col gap-2.5">
              {navItem('Matching Outfits', 'matching')}
              {navItem('AI Fashion Design Studio', 'ai-studio')}
              {navItem('3D Virtual Showroom', 'showroom')}
              {navItem('All Collections', 'collections')}
              {navItem('Special Offers & Coupons', 'offers')}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C6A76E] mb-4">
              Client Services
            </h3>
            <div className="flex flex-col gap-2.5">
              {navItem('My Account & Orders', 'account')}
              {navItem('Saved Wishlist', 'wishlist')}
              {navItem('Compare Pieces', 'compare')}
              {navItem('Shopping Cart', 'cart')}
              {navItem('About Us', 'about')}
              {navItem('Contact Concierge', 'contact')}
              {navItem('Admin Operations', 'admin')}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>&copy; {new Date().getFullYear()} Fashion Hub Retail Pvt. Ltd. All rights reserved.</p>
          <p>
            Accepted Payments: Razorpay Cards &middot; UPI &middot; NetBanking &middot; Cash on Delivery
          </p>
        </div>
      </div>
    </footer>
  );
};
