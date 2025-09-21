import { motion } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: {
    duration: 0.3,
    ease: [0.22, 1, 0.36, 1]
  }
};

const TermsPage = () => {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Terms &amp; Conditions</h1>
        <p className="mt-2 text-gray-600">
          These terms govern access to Midway Gray products. Please read carefully before proceeding.
        </p>
      </header>

      <div className="space-y-8 text-sm leading-relaxed text-gray-700">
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
          <p className="mt-4">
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

        <Section title="11. Modifications">
          Midway Gray may update these Terms and Conditions at any time without prior notice. It is your responsibility
          to review this page periodically. Continued use of this site constitutes acceptance of the most recent
          version of these terms.
        </Section>

        <Section title="12. Contact">
          <p>If you have any questions about these Terms and Conditions, contact us at:</p>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2">
              <i className="fa-regular fa-envelope text-xl text-primary-blue" />
              <a
                href="mailto:contact@midwaygrays.com"
                className="text-primary-blue hover:underline"
              >
                contact@midwaygrays.com
              </a>
            </div>
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-phone text-xl text-primary-blue" />
              <a
                href="tel:4046300071"
                className="text-primary-blue hover:underline"
              >
                404-630-0071
              </a>
            </div>
          </div>
        </Section>
      </div>
    </motion.div>
  );
};

const Section = ({ title, children }) => (
  <section className="space-y-4">
    <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
    <div className="space-y-2 text-base text-gray-700">{children}</div>
  </section>
);

export default TermsPage;