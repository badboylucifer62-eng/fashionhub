import React from 'react';
import { GitCompare, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage, ContactPage } from './pages/AboutContactPages';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { AIStudioPage } from './pages/AIStudioPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { MatchingCollectionsPage } from './pages/MatchingCollectionsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShowroomPage } from './pages/ShowroomPage';
import { WishlistPage } from './pages/WishlistPage';

const StorefrontRouter: React.FC = () => {
  const { route, selectedProductId, toasts, compareIds, clearCompare, navigate } = useStore();
  const reduceMotion = useReducedMotion();

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'men':
        return <CatalogPage mode="men" />;
      case 'women':
        return <CatalogPage mode="women" />;
      case 'kids':
        return <CatalogPage mode="kids" />;
      case 'new-arrivals':
        return <CatalogPage mode="new-arrivals" />;
      case 'collections':
        return <CatalogPage mode="collections" />;
      case 'offers':
        return <CatalogPage mode="offers" />;
      case 'matching':
        return <MatchingCollectionsPage />;
      case 'ai-studio':
        return <AIStudioPage />;
      case 'compare':
        return <ComparePage />;
      case 'showroom':
        return <ShowroomPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'account':
        return <AccountPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'admin':
        return <AdminPage />;
      case 'product':
        return <ProductDetailPage />;
      default:
        return <HomePage />;
    }
  };

  const viewKey = route === 'product' ? `product-${selectedProductId || 'first'}` : route;

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-950">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      {route !== 'showroom' && <Footer />}

      {/* Floating Comparison Bar (when pieces selected) */}
      {compareIds.length > 0 && route !== 'compare' && route !== 'showroom' && (
        <div className="fixed bottom-5 left-5 z-40 flex items-center bg-[#0F0F10] text-white border border-[#C6A76E]/70 shadow-xl">
          <button
            type="button"
            onClick={() => navigate('compare')}
            className="px-4 py-3 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 hover:text-[#C6A76E] transition-colors cursor-pointer"
          >
            <GitCompare className="w-4 h-4 text-[#C6A76E]" />
            <span>Compare ({compareIds.length}/4)</span>
          </button>
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear comparison tray"
            className="px-2.5 py-3 border-l border-white/15 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Toast Feedback Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 text-xs font-medium shadow-lg border ${
                t.tone === 'error'
                  ? 'bg-red-950 text-white border-red-800'
                  : 'bg-[#0F0F10] text-white border-[#C6A76E]/50'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
