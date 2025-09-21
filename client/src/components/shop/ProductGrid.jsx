import { memo } from 'react';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const productPlaceholder = 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/BLANK_VIAL.jpg';

const ProductGrid = ({ limit }) => {
  const { 
    filteredProducts = {}, 
    addToCart, 
    openProductDetail 
  } = useAppContext();

  // Limit the number of products if specified
  const products = limit 
    ? Object.entries(filteredProducts).slice(0, limit)
    : Object.entries(filteredProducts);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map(([id, product]) => (
        <ProductCard
          key={id}
          id={id}
          product={product}
          onAdd={() => addToCart(id, product)}
          onView={() => openProductDetail(id, product)}
        />
      ))}
    </div>
  );
};

// Update ProductCard to accept and use onView
const ProductCard = memo(({ id, product, onAdd, onView }) => {
  const inventory = product?.currentInventory ?? 0;
  const isOutOfStock = inventory <= 0;
  const vialWeight = product?.totalVialWeight ? `${product.totalVialWeight}mg` : 'N/A';
  const priceValue = product?.sellPricePerVial ?? product?.price;
  const priceDisplay = typeof priceValue === 'number' ? `$${priceValue.toFixed(2)}` : 'Price N/A';

  const inventoryBadge = (() => {
    if (inventory <= 0) return null;
    let badgeColor = 'bg-green-500';
    let textColor = 'text-green-500';
    if (inventory < 5) {
      badgeColor = 'bg-yellow-500';
      textColor = 'text-yellow-500';
    }
    return (
      <div className={`ml-auto inline-flex items-center rounded-full bg-opacity-10 px-2 py-1 text-xs font-semibold ${textColor}`}>
        <span className={`mr-2 h-2 w-2 animate-pulse rounded-full ${badgeColor}`} />
        Inventory: {inventory}
      </div>
    );
  })();

  return (
    <article className="bg-white rounded-xl overflow-hidden flex flex-col justify-between p-4 glowing-border group relative transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-col gap-4">
        <div className="relative w-full overflow-hidden rounded-xl">
          <img
            src={product?.image || productPlaceholder}
            alt={product?.name || 'Product'}
            className="w-full object-contain"
            onError={(event) => {
              event.currentTarget.src = productPlaceholder;
            }}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60">
              <span className="rotate-12 rounded-lg bg-red-600 px-4 py-2 text-lg font-bold uppercase text-white shadow-lg">
                Out of Stock
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block rounded-full bg-primary-blue/10 px-3 py-1 text-xs font-semibold text-primary-blue">
              {vialWeight}
            </span>
            {inventoryBadge}
          </div>
          <h3 className="text-xl font-bold text-gray-800">{product?.name || id}</h3>
          <p className="text-lg font-bold text-primary-blue-dark">{priceDisplay}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          className="w-full"
          variant={isOutOfStock ? 'secondary' : 'outline'}
          onClick={onView}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? 'View' : 'View'}
        </Button>
        <Button
          className="w-full"
          disabled={isOutOfStock}
          onClick={() => onAdd(id, product)}
          variant={isOutOfStock ? 'secondary' : 'default'}
        >
          {isOutOfStock ? 'Out of Stock' : (
            <span className="flex items-center justify-center gap-2">
              <i className="fa-solid fa-plus" />
              Add
            </span>
          )}
        </Button>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductGrid;
