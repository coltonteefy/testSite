import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const OrderSummarySection = () => {
  const { cart, updateCartItem, totals, appliedPromo, appliedPromoFeedback } = useAppContext();

  const items = useMemo(() => Object.values(cart || {}), [cart]);

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-center justify-between border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-primary-blue">Your Order</h2>
        <span className="text-sm text-gray-500">{items.length} item{items.length === 1 ? '' : 's'}</span>
      </header>

      <div className="scroll-hidden flex-1 space-y-3 overflow-y-auto pr-2">
        {items.length === 0 && (
          <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
            Your cart is empty.
          </div>
        )}

        {items.map((item) => (
          <div key={item.id} className="rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-500">${item.price.toFixed(2)} per unit</p>
              </div>
              <strong className="text-lg text-gray-800">${(item.price * item.quantity).toFixed(2)}</strong>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="h-8 w-8"
                  onClick={() => updateCartItem(item.id, 'decrement')}
                >
                  <i className="fa-solid fa-minus" />
                </Button>
                <span className="w-6 text-center text-lg font-semibold">{item.quantity}</span>
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="h-8 w-8"
                  onClick={() => updateCartItem(item.id, 'increment')}
                >
                  <i className="fa-solid fa-plus" />
                </Button>
              </div>
              <Button type="button" variant="ghost" onClick={() => updateCartItem(item.id, 'remove')}>
                <i className="fa-solid fa-xmark" /> Remove
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-semibold text-gray-800">${totals.rawSubtotal.toFixed(2)}</span>
        </div>
        {totals.discount > 0 && (
          <div className="flex items-center justify-between text-green-600">
            <span>Discount{appliedPromoFeedback ? ` (${appliedPromoFeedback})` : ''}</span>
            <span>- ${totals.discount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span>Shipping</span>
          <span className="font-semibold text-gray-800">{totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`}</span>
        </div>
        <div className="flex items-center justify-between border-t border-gray-200 pt-2 text-base font-semibold text-gray-900">
          <span>Total</span>
          <span>${totals.total.toFixed(2)}</span>
        </div>
        {appliedPromo && appliedPromo.code === 'FREESHIP' && (
          <p className="text-xs text-green-600">Local free shipping applied automatically.</p>
        )}
      </div>
    </section>
  );
};

export default OrderSummarySection;
