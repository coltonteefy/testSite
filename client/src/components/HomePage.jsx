import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import AgeGate from '@/components/age-gate/AgeGate';
import Banner from '@/components/layout/Banner';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/layout/Hero';
import Partners from '@/components/shop/Partners';
import ProductGrid from '@/components/shop/ProductGrid';
import FeaturedProducts from '@/components/shop/FeaturedProducts';
import CoaSection from '@/components/shop/CoaSection';
import FaqSection from '@/components/shop/FaqSection';
import OrderDrawer from '@/components/order/OrderDrawer';
import FloatingCartButton from '@/components/order/FloatingCartButton';
import ConfirmationModal from '@/components/order/ConfirmationModal';
import ProductDetailDialog from '@/components/shop/ProductDetailDialog';
import ShopPage from '@/components/shop/ShopPage'; // Add this import
import TermsPage from '@/components/pages/TermsPage';
import ProductFeatures from '@/components/shop/ProductFeatures';
import { cn } from '@/lib/utils';

const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: {
    duration: 0.3,
    ease: [0.22, 1, 0.36, 1]
  }
};

const ShopRoute = ({ productLoading, fallbackMessage }) => (
  <div className="flex flex-col gap-10">
    <Hero />
    <ProductFeatures />
    {productLoading ? (
      <div className="flex items-center justify-center rounded-2xl border border-dashed border-primary-blue/30 bg-white/60 p-12 text-primary-blue">
        Loading inventory…
      </div>
    ) : (
      <>
        {fallbackMessage && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {fallbackMessage}
          </div>
        )}
        <FeaturedProducts />
      </>
    )}
    <Partners />
  </div>
);

const renderActiveRoute = ({ currentRoute, productLoading, fallbackMessage }) => {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {currentRoute === 'shop' ? (
        <motion.div
          key="shop"
          {...pageTransition}
        >
          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-2">
              <h1 className="text-4xl font-extrabold text-gray-800">All Products</h1>
              <p className="text-sm text-gray-600">Browse our complete research inventory.</p>
            </header>
            <ProductGrid />
          </div>
        </motion.div>
      ) : currentRoute === 'product' ? (
        <motion.div
          key="product"
          {...pageTransition}
        >
          <ProductDetailDialog />
        </motion.div>
      ) : currentRoute === 'coa' ? (
        <motion.div
          key="coa"
          {...pageTransition}
        >
          <CoaSection />
        </motion.div>
      ) : currentRoute === 'faq' ? (
        <motion.div
          key="faq"
          {...pageTransition}
        >
          <FaqSection />
        </motion.div>
      ) : currentRoute === 'terms' ? (
        <motion.div
          key="terms"
          {...pageTransition}
        >
          <TermsPage />
        </motion.div>
      ) : (
        <motion.div
          key="home"
          {...pageTransition}
        >
          <ShopRoute productLoading={productLoading} fallbackMessage={fallbackMessage} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const HomePage = () => {
  const {
    isAdult,
    firebaseReady,
    firebaseError,
    productLoading,
    fallbackMessage,
    currentRoute,
  } = useAppContext();

  const showContent = isAdult && firebaseReady && !firebaseError;

  return (
    <div className="relative bg-gray-100">
      <AgeGate />
      <div
        className={cn(
          'flex flex-col transition-opacity duration-300',
          showContent ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <Banner />
        <Header />
        <motion.main
          className={cn(
            "relative z-10 w-full",
            currentRoute === 'product' 
              ? "px-4 sm:px-8"
              : "px-4 pb-24 pt-6 sm:px-8 lg:px-16 xl:px-24 flex flex-1 flex-col"
          )}
          layout
        >
          {renderActiveRoute({ currentRoute, productLoading, fallbackMessage })}
        </motion.main>
        <Footer />
      </div>
      <FloatingCartButton />
      <OrderDrawer />
      <ConfirmationModal />
    </div>
  );
};

export default HomePage;
