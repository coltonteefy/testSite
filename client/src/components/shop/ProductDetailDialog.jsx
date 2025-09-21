import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';
import { motion } from 'framer-motion';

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeProductId]);

  if (!activeProductId || !activeProduct) {
    if (ensureRoute) ensureRoute('shop');
    return null;
  }

  const priceValue = typeof activeProduct?.sellPricePerVial === 'number'
    ? activeProduct.sellPricePerVial
    : typeof activeProduct?.price === 'number'
      ? activeProduct.price
      : null;
  const priceLabel = priceValue !== null ? `$${priceValue.toFixed(2)}` : 'Contact for pricing';
  const compareAt = typeof activeProduct?.compareAtPrice === 'number' ? `$${activeProduct.compareAtPrice.toFixed(2)}` : null;
  const image = activeProduct?.image || activeProduct?.heroImage || '';
  const name = activeProduct?.name || 'Research Product';
  const description = activeProduct?.productDescription || 
                     activeProduct?.description || 
                     activeProduct?.summary || 
                     'Intended for research use only.';
  const badges = badgeItems(activeProduct);

  const handleBack = () => {
    if (ensureRoute) ensureRoute('shop');
    else window.history.back();
  };

  const handleAddToCart = () => {
    if (!activeProductId) return;
    addToCart(activeProductId, activeProduct);
    ensureRoute('shop');
  };

  const containerVariants = {
    initial: { 
      opacity: 0,
      y: 20
    },
    animate: { 
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1], // custom easing
        staggerChildren: 0.06
      }
    },
    exit: {
      opacity: 0,
      y: 10,
      transition: {
        duration: 0.3,
        ease: 'easeInOut'
      }
    }
  };

  const itemVariants = {
    initial: { 
      opacity: 0,
      y: 15 
    },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  const imageVariants = {
    initial: { 
      opacity: 0,
      scale: 0.95
    },
    animate: { 
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <motion.div 
      className="w-full bg-white py-12 mt-9" // Changed from py-8 to py-12 for even spacing
      variants={containerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="max-w-5xl mx-auto px-4">
        <motion.div 
          className="flex items-start justify-between mb-6"
          variants={itemVariants}
        >
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">{name}</h1>
            {activeProduct.manufacturer && (
              <p className="text-sm text-gray-500 mt-1">{activeProduct.manufacturer}</p>
            )}
          </div>
          <button
            onClick={handleBack}
            className="px-3 py-2 rounded-md border bg-white text-gray-700 hover:bg-gray-50"
          >
            Back
          </button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div 
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-primary-blue/10 via-white to-dark-teal/10 p-12"
            variants={imageVariants}
          >
            {image ? (
              <img 
                src={image} 
                alt={name} 
                className="h-full w-full object-contain rounded-2xl" 
                loading="lazy" 
              />
            ) : (
              <span className="text-sm text-primary-blue">Image unavailable</span>
            )}
          </motion.div>

          <motion.div 
            className="flex flex-col gap-6"
            variants={containerVariants}
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-primary-blue">{priceLabel}</span>
                  {compareAt ? <span className="text-sm text-gray-400 line-through">{compareAt}</span> : null}
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  <i className="fa-solid fa-circle text-[8px]" />
                  In Stock
                </span>
              </div>
            </div>

            {/* Badges section - always display pills */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-blue/30 bg-primary-blue/10 px-3 py-1 text-xs font-semibold text-primary-blue">
                <i className="fa-solid fa-vial" aria-hidden="true" />
                Lyophilized
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-blue/30 bg-primary-blue/10 px-3 py-1 text-xs font-semibold text-primary-blue">
                <i className="fa-solid fa-flask" aria-hidden="true" />
                99%+ purity
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-blue/30 bg-primary-blue/10 px-3 py-1 text-xs font-semibold text-primary-blue">
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                COA available
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button 
                size="lg" 
                onClick={handleAddToCart} 
                className="flex items-center gap-2 w-full md:w-auto bg-primary-blue hover:bg-primary-blue-dark"
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                Add
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                onClick={handleBack}
                className="w-full md:w-auto"
              >
                Continue Shopping
              </Button>
            </div>

            {/* Product Details section */}
            <div className="mt-4 border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Product Details</h3>
              <div className="prose prose-sm text-gray-600">
                <p>{description}</p>
                
                {/* Add Key Features section */}
                <div className="mt-6">
                  <h4 className="text-base font-semibold text-gray-900 mb-3">Key Features</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start">
                      <i className="fa-solid fa-circle-check text-primary-blue mt-1 mr-2" />
                      <span>Supplied as lyophilized (freeze-dried) powder for maximum stability</span>
                    </li>
                    <li className="flex items-start">
                      <i className="fa-solid fa-circle-check text-primary-blue mt-1 mr-2" />
                      <span>Third-party tested for identity and purity</span>
                    </li>
                    <li className="flex items-start">
                      <i className="fa-solid fa-circle-check text-primary-blue mt-1 mr-2" />
                      <span>Store lyophilized vials at -20 °C; after reconstitution, refrigerate at 2-8 °C and use within recommended timelines</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Add Research Use Only disclaimer */}
        <motion.div 
          variants={itemVariants}
          className="mt-8 rounded-2xl bg-gray-50/80 border border-gray-200/60 p-6 backdrop-blur"
        >
          <div className="flex items-start gap-4">
            <i className="fa-solid fa-shield-halved text-primary-blue-dark text-xl mt-1" />
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold text-gray-900">Research Use Only</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Products are intended exclusively for laboratory research. Not for human or veterinary use, consumption, injection, or diagnostic applications.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ProductDetailDialog;
