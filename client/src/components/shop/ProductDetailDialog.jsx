import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const badgeItems = (product) => {
  if (!product) return [];
  const items = [];
  if (product.purity || product.purityNote) items.push(product.purity || product.purityNote);
  if (product.formFactor) items.push(product.formFactor);
  if (product.coa) items.push('COA available');
  if (product.manufacturer) items.push(product.manufacturer);
  return items.slice(0, 3);
};

const ProductDetailDialog = () => {
  const {
    activeProductId,
    activeProduct,
    closeProductDetail,
    addToCart,
    ensureRoute,
  } = useAppContext();

  useEffect(() => {
    if (!activeProductId) return;
    const handler = (event) => {
      if (event.key === 'Escape') closeProductDetail();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeProductId, closeProductDetail]);

  if (typeof document === 'undefined') return null;

  const priceValue = typeof activeProduct?.sellPricePerVial === 'number'
    ? activeProduct.sellPricePerVial
    : typeof activeProduct?.price === 'number'
      ? activeProduct.price
      : null;
  const priceLabel = priceValue !== null ? `$${priceValue.toFixed(2)}` : 'Contact for pricing';
  const compareAt = typeof activeProduct?.compareAtPrice === 'number' ? `$${activeProduct.compareAtPrice.toFixed(2)}` : null;
  const image = activeProduct?.image || activeProduct?.heroImage || '';
  const name = activeProduct?.name || 'Research Product';
  const description = activeProduct?.description || activeProduct?.summary || 'Intended for research use only.';
  const badges = badgeItems(activeProduct);

  const handleAddToCart = () => {
    if (!activeProductId) return;
    addToCart(activeProductId, activeProduct);
    ensureRoute('shop');
  };

  return createPortal(
    <AnimatePresence>
      {activeProductId ? (
        <>
          <Motion.div
            key="overlay"
            className="fixed inset-0 z-[70] bg-gray-900/60 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeProductDetail}
          />
          <Motion.div
            key="panel"
            className="fixed left-1/2 top-1/2 z-[75] w-full max-w-4xl -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
              <div className="flex justify-end p-4">
                <button
                  type="button"
                  onClick={closeProductDetail}
                  className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Close product details"
                >
                  <i className="fa-solid fa-xmark" />
                </button>
              </div>
              <div className="grid gap-8 px-8 pb-8 md:grid-cols-2">
                <div className="flex flex-col gap-4">
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-primary-blue/10 via-white to-dark-teal/10">
                    {image ? (
                      <img src={image} alt={name} className="h-full w-full object-contain" loading="lazy" />
                    ) : (
                      <span className="text-sm text-primary-blue">Image unavailable</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{name}</h2>
                    <p className="text-sm text-gray-600">{description}</p>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-primary-blue">{priceLabel}</span>
                    {compareAt ? <span className="text-sm text-gray-400 line-through">{compareAt}</span> : null}
                  </div>
                  {badges.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {badges.map((badge) => (
                        <span
                          key={badge}
                          className="inline-flex items-center gap-2 rounded-full border border-primary-blue/30 bg-primary-blue/10 px-3 py-1 text-xs font-semibold text-primary-blue"
                        >
                          <i className="fa-solid fa-circle-check" aria-hidden="true" />
                          {badge}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-3">
                    <Button size="lg" onClick={handleAddToCart}>
                      <i className="fa-solid fa-cart-plus" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </Button>
                    <Button size="lg" variant="outline" onClick={closeProductDetail}>
                      Continue Shopping
                    </Button>
                  </div>
                  <div className="rounded-2xl border border-primary-blue/20 bg-primary-blue/5 p-4 text-sm text-primary-blue-dark">
                    <div className="flex items-start gap-3">
                      <i className="fa-solid fa-shield fa-lg mt-1" aria-hidden="true" />
                      <div>
                        <p className="font-semibold">Research Use Only</p>
                        <p>
                          Products are intended exclusively for laboratory research. Not for human or veterinary use,
                          consumption, injection, or diagnostic applications.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Motion.div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
};

export default ProductDetailDialog;
