import ProductGrid from './ProductGrid';
import Partners from './Partners';
import { useAppContext } from '@/context/AppContext';

const ShopPage = () => {
  const { productLoading, fallbackMessage } = useAppContext();

  return (
    <div className="flex flex-col gap-12 mt-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-800 uppercase tracking-wide">
          All Products
        </h1>
        <p className="text-sm text-gray-600">Browse our complete research inventory.</p>
      </header>
      <ProductGrid />
      <Partners />
    </div>
  );
};

export default ShopPage;