import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAppContext } from '@/context/AppContext';

const ConfirmationModal = () => {
  const { confirmationModalOpen, setConfirmationModalOpen, confirmationOrderId } = useAppContext();

  const handleClose = () => {
    setConfirmationModalOpen(false);
  };

  return (
    <Dialog open={confirmationModalOpen} onOpenChange={setConfirmationModalOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Order received!</DialogTitle>
          <DialogDescription>
            Thank you for your order. We’ll review your payment and get things moving.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-2xl bg-gray-100 p-4 text-center">
            <p className="text-sm text-gray-600">Your order ID</p>
            <p className="text-2xl font-semibold text-gray-900">{confirmationOrderId}</p>
          </div>
          <p className="text-sm text-gray-600">
            You will receive a confirmation email shortly. Feel free to reach out if you have any questions.
          </p>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmationModal;
