import { useEffect } from 'react';
import HomePage from '@/components/HomePage';
import { AppProvider, useAppContext } from '@/context/AppContext';

const AppContent = () => {
  const { setCurrentRoute, openProductDetail, products } = useAppContext();

  useEffect(() => {
    const handleRouteChange = () => {
      const path = window.location.pathname;
      const route = path.slice(1); // Remove leading slash

      switch (route) {
        case '':
          setCurrentRoute('home');
          break;
        case 'shop':
          setCurrentRoute('shop');
          break;
        case 'coa':
          setCurrentRoute('coa');
          break;
        case 'faq':
          setCurrentRoute('faq');
          break;
        default:
          // Handle product routes
          if (route.startsWith('product/')) {
            const productSlug = route.split('/')[1];
            // Find product by slug/id
            const productEntry = Object.entries(products).find(([_, product]) => 
              product.name.toLowerCase().replace(/\s+/g, '-') === productSlug
            );
            
            if (productEntry) {
              const [id, product] = productEntry;
              setCurrentRoute('product');
              openProductDetail(id, product);
            } else {
              // Product not found, redirect to shop
              window.history.replaceState({}, '', '/shop');
              setCurrentRoute('shop');
            }
          } else {
            // Handle 404 or redirect to home
            window.history.replaceState({}, '', '/');
            setCurrentRoute('home');
          }
      }
    };

    // Handle initial route
    handleRouteChange();

    // Listen for browser navigation
    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, [setCurrentRoute, openProductDetail, products]);

  return <HomePage />;
};

const App = () => (
  <AppProvider>
    <AppContent />
  </AppProvider>
);

export default App;
