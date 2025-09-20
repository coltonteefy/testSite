import { useEffect } from 'react';
import AgeGate from '@/components/age-gate/AgeGate';
import Banner from '@/components/layout/Banner';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/layout/Hero';
import Partners from '@/components/shop/Partners';
import ProductGrid from '@/components/shop/ProductGrid';
import CoaSection from '@/components/shop/CoaSection';
import FaqSection from '@/components/shop/FaqSection';
import OrderDrawer from '@/components/order/OrderDrawer';
import FloatingCartButton from '@/components/order/FloatingCartButton';
import ConfirmationModal from '@/components/order/ConfirmationModal';
import TermsModal from '@/components/common/TermsModal';
import ProductDetailDialog from '@/components/shop/ProductDetailDialog';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';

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

  useEffect(() => {
    if (!showContent) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentRoute, showContent]);

  return (
    <div className="relative min-h-screen bg-gray-100">
      <AgeGate />
      <div
        className={cn(
          'flex min-h-screen flex-col transition-opacity duration-300',
          showContent ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <Banner />
        <Header />
        <main className="relative z-10 flex w-full flex-1 flex-col px-4 pb-24 pt-6 sm:px-8 lg:px-16 xl:px-24">
          {renderActiveRoute({ currentRoute, productLoading, fallbackMessage })}
        </main>
        <Footer />
      </div>
      <FloatingCartButton />
      <OrderDrawer />
      <ConfirmationModal />
      <TermsModal />
      <ProductDetailDialog />
    </div>
  );
};

const renderActiveRoute = ({ currentRoute, productLoading, fallbackMessage }) => {
  switch (currentRoute) {
    case 'coa':
      return <CoaSection />;
    case 'faq':
      return <FaqSection />;
    case 'shop':
    default:
      return <ShopRoute productLoading={productLoading} fallbackMessage={fallbackMessage} />;
  }
};

const ShopRoute = ({ productLoading, fallbackMessage }) => (
  <div className="flex flex-col gap-10">
    <Hero />
    <section id="shop" className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-4xl font-extrabold text-gray-800">Peptides</h2>
        <p className="text-sm text-gray-600">Browse our live inventory and add items to your research order.</p>
      </header>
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
          <div id="peptides-section">
            <ProductGrid />
          </div>
        </>
      )}
    </section>
    <Partners />
  </div>
);

export default HomePage;
