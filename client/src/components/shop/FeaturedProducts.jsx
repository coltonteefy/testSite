import { memo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import ProductGrid from './ProductGrid';

const FeaturedProducts = () => {
  const { setCurrentRoute } = useAppContext();

  const handleViewAll = () => {
    setCurrentRoute('shop');
  };

  return (
    <section className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-6xl font-black text-gray-800 uppercase tracking-wide">
            Featured Products
          </h1>
          <p className="mt-1 text-gray-600">Our most popular research compounds</p>
        </div>
        <Button 
          variant="outline" 
          onClick={handleViewAll}
          className="group"
        >
          View All
          <i className="fa-solid fa-arrow-right ml-2 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
      <ProductGrid limit={4} />
    </section>
  );
};

export default memo(FeaturedProducts);