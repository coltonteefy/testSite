import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';

const FloatingCartButton = () => {
  const { totals, isCartEmpty, setOrderDrawerOpen, isAdult } = useAppContext();

  if (isCartEmpty || !isAdult) return null;

  return null
  // (
  //   <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
  //     <Button
  //       type="button"
  //       size="lg"
  //       className={cn(
  //         'pointer-events-auto flex w-full max-w-2xl items-center justify-center gap-3 rounded-full bg-orange-500 text-lg font-semibold text-white shadow-xl transition hover:bg-orange-600',
  //       )}
  //       onClick={() => setOrderDrawerOpen(true)}
  //     >
  //       <i className="fa-solid fa-shopping-cart text-xl" aria-hidden="true" />
  //       <span>View Cart:</span>
  //       <span className="font-bold">${totals.total.toFixed(2)}</span>
  //     </Button>
  //   </div>
  // );
};

export default FloatingCartButton;
