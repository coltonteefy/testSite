import { useEffect } from 'react';
import CheckoutForm from '@/components/order/CheckoutForm';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAppContext } from '@/context/AppContext';

const OrderDrawer = () => {
  const { orderDrawerOpen, setOrderDrawerOpen, updateVenmoQr } = useAppContext();

  useEffect(() => {
    if (orderDrawerOpen) {
      updateVenmoQr();
    }
  }, [orderDrawerOpen, updateVenmoQr]);

  return (
    <Sheet open={orderDrawerOpen} onOpenChange={setOrderDrawerOpen}>
      <SheetContent side="right" className="flex h-full max-w-xl flex-col bg-white">
        <SheetHeader className="border-b border-gray-200 px-6 pb-4 pt-6">
          <SheetTitle className="text-2xl font-semibold text-gray-900">Your Cart & Checkout</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
            <CheckoutForm />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default OrderDrawer;
