import { Menu, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { useEffect, useMemo, useState } from 'react';

const NAV_LINKS = [
  { id: 'shop', label: 'Shop' },
  { id: 'coa', label: 'COA' },
  { id: 'faq', label: 'FAQ' },
];

const Header = () => {
  const {
    currentRoute,
    setCurrentRoute,
    ensureRoute,
    searchTerm,
    setSearchTerm,
    cartItemCount,
    setOrderDrawerOpen,
    filteredProducts,
    addToCart,
    openProductDetail,
  } = useAppContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handler, { passive: true });
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const suggestionItems = useMemo(() => {
    const term = searchTerm.trim();
    if (!term) return [];
    const entries = Object.entries(filteredProducts || {});
    return entries.slice(0, 6).map(([id, product]) => ({ id, product }));
  }, [filteredProducts, searchTerm]);

  const hasQuery = searchTerm.trim().length > 0;
  const showSuggestions = suggestionItems.length > 0;
  const showNoResults = hasQuery && !showSuggestions;

  const handleLogoClick = (e) => {
    e.preventDefault();
    ensureRoute('home');
  };

  const handleNavClick = (route) => {
    ensureRoute(route); // Change to use ensureRoute instead of setCurrentRoute
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Mobile Header - Only visible on mobile */}
      <div className="flex items-center justify-between p-4 md:hidden border-b border-gray-200">
        <a href="/" onClick={handleLogoClick}>
          <img
            src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/officialLOGO.png"
            alt="Midway Grays"
            className="h-10 w-auto"
          />
        </a>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex items-center gap-2 border-primary-blue/50 bg-primary-blue/10 text-primary-blue hover:bg-primary-blue/20"
            onClick={() => setOrderDrawerOpen(true)}
          >
            <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            {cartItemCount > 0 && (
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary-blue px-2 text-xs font-semibold text-white">
                {cartItemCount}
              </span>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Mobile Menu - Slides down when menu is open */}
      <div
        className={cn(
          'md:hidden bg-white overflow-hidden transition-all duration-200 ease-in-out',
          isMobileMenuOpen ? 'max-h-[500px]' : 'max-h-0'
        )}
      >
        <div className="p-4 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(event) => {
                ensureRoute('shop');
                setSearchTerm(event.target.value);
              }}
              placeholder="Search peptides..."
              className="w-full border-gray-300 pl-9"
            />
          </div>
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  ensureRoute(link.id);
                  setIsMobileMenuOpen(false);
                }}
                className={cn(
                  'text-left py-2 px-3 rounded-lg text-sm font-semibold uppercase tracking-[0.25em] text-primary-blue-dark',
                  currentRoute === link.id && 'bg-primary-blue/10 text-primary-blue'
                )}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Existing Desktop Navigation - Hidden on mobile */}
      <nav className="hidden md:flex w-full flex-col gap-4 border-b border-gray-200 bg-white/95 px-4 py-3 text-primary shadow-sm transition-all backdrop-blur md:flex-row md:items-center md:justify-between lg:px-16 xl:px-24">
        <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:gap-8">
          <div className="flex items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                ensureRoute('home'); // Change to use ensureRoute
              }}
              className="flex items-center gap-2"
            >
              <img
                src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/officialLOGO.png"
                alt="Midway Grays"
                className="h-10 w-auto"
              />
            </a>
          </div>
          <div className="flex items-center gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = currentRoute === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => ensureRoute(link.id)} // Change to use ensureRoute
                  className={cn(
                    'text-sm font-semibold uppercase tracking-[0.25em] text-primary-blue-dark transition-colors hover:text-primary-blue',
                    isActive && 'text-primary-blue',
                  )}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-end md:gap-4">
          <div className="flex w-full items-center gap-2">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                value={searchTerm}
                onFocus={() => ensureRoute('shop')}
                onChange={(event) => {
                  ensureRoute('shop');
                  setSearchTerm(event.target.value);
                }}
                placeholder="Search peptides..."
                className="w-full border-gray-300 pl-9"
                aria-label="Product search"
              />
              {(showSuggestions || showNoResults) && (
                <div className="absolute left-0 right-0 top-[110%] z-50 rounded-xl border border-gray-200 bg-white shadow-xl">
                  {showSuggestions ? (
                    <ul className="max-h-72 overflow-y-auto py-2">
                      {suggestionItems.map(({ id, product }) => {
                        const priceValue =
                          typeof product?.sellPricePerVial === 'number'
                            ? product.sellPricePerVial
                            : typeof product?.price === 'number'
                              ? product.price
                              : null;
                        const priceLabel = priceValue !== null ? `$${priceValue.toFixed(2)}` : 'N/A';
                        const inventory = product?.currentInventory ?? 0;
                        const isOut = inventory <= 0;
                        const image = product?.image || product?.heroImage || '';
                        return (
                          <li
                            key={id}
                            className="flex items-center justify-between gap-4 px-4 py-2 hover:bg-primary-blue/5"
                            onMouseDown={(event) => event.preventDefault()}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              {image ? (
                                <img
                                  src={image}
                                  alt={product?.name || id}
                                  className="h-10 w-10 rounded-md border border-gray-200 object-cover"
                                  onError={(event) => { event.currentTarget.style.display = 'none'; }}
                                />
                              ) : null}
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-gray-800">{product?.name || id}</p>
                                <p className="text-xs text-gray-500">{priceLabel}</p>
                              </div>
                            </div>
                            <div className="flex shrink-0 gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isOut}
                              onClick={() => {
                                addToCart(id, product);
                                ensureRoute('shop');
                              }}
                            >
                              {isOut ? 'Out' : 'Add'}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                openProductDetail(id);
                                ensureRoute('shop');
                              }}
                            >
                              View
                            </Button>
                          </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="px-4 py-3 text-sm text-gray-500">No matches found.</div>
                  )}
                </div>
              )}
            </div>
            <span className="hidden items-center gap-1 rounded-full border border-primary-blue/40 bg-primary-blue/10 px-3 py-1 text-xs font-semibold text-primary-blue sm:inline-flex">
              <i className="fa-solid fa-shield" aria-hidden="true" />
              RUO
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            className="flex items-center gap-2 border-primary-blue/50 bg-primary-blue/10 text-primary-blue hover:bg-primary-blue/20"
            onClick={() => setOrderDrawerOpen(true)}
          >
            <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            <span>Cart</span>
            {cartItemCount > 0 && (
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary-blue px-2 text-xs font-semibold text-white">
                {cartItemCount}
              </span>
            )}
          </Button>
        </div>
      </nav>
    </header>
  );
};

export default Header;
