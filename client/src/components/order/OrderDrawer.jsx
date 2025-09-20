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
      <SheetContent side="right" className="flex h-full max-w-xl flex-col gap-6">
        <SheetHeader className="pb-0">
          <SheetTitle>Your Cart & Checkout</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto pb-10">
          <CheckoutForm />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default OrderDrawer;
