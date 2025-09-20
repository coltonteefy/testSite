import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { id: 'shop', label: 'Shop' },
  { id: 'coa', label: 'COA' },
  { id: 'faq', label: 'FAQ' },
];

const Header = () => {
  const { currentRoute, setRoute, ensureRoute, searchTerm, setSearchTerm } = useAppContext();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handler = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handler, { passive: true });
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-transparent">
      <nav
        className={cn(
          'mx-auto mt-4 flex w-full max-w-7xl flex-col gap-4 rounded-2xl bg-white/95 p-4 text-primary shadow-md transition-all backdrop-blur md:flex-row md:items-center md:justify-between',
          isScrolled && 'rounded-none shadow-lg',
        )}
      >
        <div className="flex items-center justify-start">
          <img
            src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/officialLOGO.png"
            alt="Midway Grays"
            className="h-8"
          />
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] sm:text-sm">
          {NAV_LINKS.map((link) => {
            const isActive = currentRoute === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => setRoute(link.id)}
                className={cn(
                  'border-b-2 pb-1 text-gray-600 transition-colors duration-200',
                  isActive ? 'border-primary-blue text-primary-blue' : 'border-transparent',
                )}
              >
                {link.label}
              </button>
            );
          })}
        </div>
        <div className="flex w-full justify-center md:w-auto md:justify-end">
          <Input
            value={searchTerm}
            onFocus={() => ensureRoute('shop')}
            onChange={(event) => {
              ensureRoute('shop');
              setSearchTerm(event.target.value);
            }}
            placeholder="Search products..."
            className="md:w-64"
            aria-label="Product search"
          />
        </div>
      </nav>
    </header>
  );
};

export default Header;
