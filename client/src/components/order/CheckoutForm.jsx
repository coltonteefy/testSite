import { useEffect } from 'react';
import OrderSummarySection from '@/components/order/OrderSummarySection';
import PromoCodeForm from '@/components/order/PromoCodeForm';
import ContactFields from '@/components/order/ContactFields';
import PaymentMethods from '@/components/order/PaymentMethods';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const CheckoutForm = () => {
  const {
    prepareAndSubmitOrder,
    selectedPayment,
    paymentButtonState,
    isSubmittingOrder,
    submissionError,
    updateVenmoQr,
  } = useAppContext();

  useEffect(() => {
    updateVenmoQr();
  }, [updateVenmoQr]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmittingOrder) return;
    if (!paymentButtonState[selectedPayment]) return;
    try {
      await prepareAndSubmitOrder();
    } catch (error) {
      console.error(error);
    }
  };

  const isDisabled = !paymentButtonState[selectedPayment] || isSubmittingOrder;

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col gap-6">
      <div className="rounded-3xl border border-gray-200 bg-white/95 p-6 shadow-sm">
        <OrderSummarySection />
      </div>
      <PromoCodeForm />
      <div className="rounded-3xl border border-gray-200 bg-white/95 p-6 shadow-sm">
        <ContactFields />
      </div>
      <div className="rounded-3xl border border-gray-200 bg-white/95 p-6 shadow-sm">
        <PaymentMethods />
      </div>

      {submissionError && <p className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">{submissionError}</p>}

      <Button type="submit" size="lg" disabled={isDisabled} className="w-full">
        {isSubmittingOrder ? 'Submitting…' : 'Submit Order'}
      </Button>
    </form>
  );
};

export default CheckoutForm;
