import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppContext } from '@/context/AppContext';

const TermsModal = () => {
  const { termsOpen, setTermsOpen } = useAppContext();

  return (
    <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
      <DialogContent className="max-h-[80vh] max-w-3xl overflow-hidden">
        <DialogHeader>
          <DialogTitle>Terms &amp; Conditions</DialogTitle>
          <DialogDescription>
            These terms govern access to Midway Gray products. Please read carefully before proceeding.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6 text-sm leading-relaxed text-gray-700">
            <Section title="1. Research Use Only">
              All products sold by Midway Gray are strictly intended for laboratory research purposes. They are not for
              human or veterinary consumption, injection, or diagnostic use. By purchasing from us, you agree not to use
              our products in any manner that violates local, state, federal, or international laws.
            </Section>
            <Section title="2. Legal Disclaimer">
              None of the products offered on this site have been evaluated by the FDA or any other regulatory authority.
              Nothing on this website should be interpreted as medical advice or as an endorsement of off-label use.
              Midway Gray does not sell products for use as drugs, supplements, cosmetics, or food additives.
            </Section>
            <Section title="3. Eligibility">
              <p>To purchase from Midway Gray, you must meet the following requirements:</p>
              <ul className="ml-4 list-disc space-y-1">
                <li>Be at least 21 years of age</li>
                <li>Be a qualified researcher, licensed institution, or entity using the products for lawful laboratory research</li>
              </ul>
              <p>
                We reserve the right to refuse service to any individual or entity suspected of improper or unlawful use of our
                products.
              </p>
            </Section>
            <Section title="4. Product Information">
              We strive for accuracy, but product details—including descriptions, labels, and specifications—may change
              without notice. All products are sold as-is, and Certificates of Analysis (COAs) are available upon request.
              Purity is verified by batch testing but is not guaranteed beyond the listed shelf life.
            </Section>
            <Section title="5. Order Acceptance & Fulfillment">
              Orders are typically processed within 1–2 business days. Midway Gray reserves the right to cancel or refuse
              any order at its sole discretion, including if fulfilling it would violate these terms or pose legal risk.
            </Section>
            <Section title="6. Shipping & Risk">
              Once an order leaves our facility, responsibility for the shipment transfers to the carrier and the
              purchaser. Midway Gray is not liable for shipping delays, state-specific restrictions, or losses occurring
              after shipment.
            </Section>
            <Section title="7. Returns & Refunds">
              Due to the nature of our products, all sales are final. If you receive a damaged or incorrect item, please
              contact our support team within 48 hours of delivery for assistance.
            </Section>
            <Section title="8. Intellectual Property">
              All content on this site—including text, logos, images, and trademarks—is the property of Midway Gray and
              may not be used, reproduced, or distributed without prior written permission.
            </Section>
            <Section title="9. Limitation of Liability">
              Midway Gray shall not be held liable for any direct, indirect, incidental, punitive, or consequential damages
              resulting from product misuse, website use, or order fulfillment.
            </Section>
            <Section title="10. Privacy">
              Your privacy matters to us. Please refer to our Privacy Policy for details on how your data is collected, used,
              and protected.
            </Section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

const Section = ({ title, children }) => (
  <section className="space-y-2">
    <h3 className="text-base font-semibold text-gray-900">{title}</h3>
    <div className="space-y-2 text-sm text-gray-700">{children}</div>
  </section>
);

export default TermsModal;
