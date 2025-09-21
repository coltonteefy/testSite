import ProductGrid from './ProductGrid';
import { useAppContext } from '@/context/AppContext';

const ShopPage = () => {
  const { productLoading, fallbackMessage } = useAppContext();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold text-gray-800">All Products</h1>
        <p className="text-sm text-gray-600">Browse our complete research inventory.</p>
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
          <ProductGrid />
        </>
      )}
    </div>
  );
};

export default ShopPage;