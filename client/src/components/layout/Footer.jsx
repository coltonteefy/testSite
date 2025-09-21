import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';

const Footer = () => {
  const { subscribeNewsletter, newsletterState, setCurrentRoute } = useAppContext();
  const [email, setEmail] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!/.+@.+\..+/.test(email.trim())) return;
    await subscribeNewsletter(email.trim());
  };

  const handleTermsClick = (e) => {
    e.preventDefault();
    setCurrentRoute('terms');
    window.history.pushState({}, '', '/terms');
  };

  const isLoading = newsletterState.status === 'loading';

  return (
    <footer className="mt-16 w-full bg-gradient-to-r from-primary-blue to-dark-teal text-white">
      <div className="w-full px-6 py-12 lg:px-16 xl:px-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img
                src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/officialLOGO.png"
                alt="Midway Grays"
                className="h-8"
              />
            </div>
            <p className="mb-4 text-sm text-gray-100">Balanced access, quality, and price.</p>
            <ul className="space-y-2 text-sm text-gray-100">
              <li className="flex items-center gap-2">
                <i className="fa-solid fa-check text-xl" />
                Trusted products
              </li>
              <li className="flex items-center gap-2">
                <i className="fa-regular fa-comment text-xl" />
                Fast support
              </li>
              <li className="flex items-center gap-2">
                <i className="fa-solid fa-truck text-xl" />
                Quick shipping
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-2xl font-semibold">Quick Links</h3>
            <div className="my-2 h-0.5 w-16 bg-primary-blue-light" />
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#shop" className="hover:text-primary-blue-light">
                  All Products
                </a>
              </li>
              <li>
                <a href="#coa" className="hover:text-primary-blue-light">
                  COAs
                </a>
              </li>
              <li>
                <a href="mailto:contact@midwaygrays.com" className="hover:text-primary-blue-light">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-2xl font-semibold">Contact Us</h3>
            <div className="my-2 h-0.5 w-16 bg-primary-blue-light" />
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <i className="fa-brands fa-telegram text-xl" />
                <a href="https://t.me/midwaygray" target="_blank" rel="noopener" className="break-all hover:text-primary-blue-light">
                  t.me/midwaygray
                </a>
              </li>
              <li className="flex items-center gap-3">
                <i className="fa-solid fa-phone text-xl" />
                <a href="tel:4046300071" className="hover:text-primary-blue-light">
                  404-630-0071
                </a>
              </li>
              <li className="flex items-center gap-3">
                <i className="fa-regular fa-envelope text-xl" />
                <a href="mailto:contact@midwaygrays.com" className="hover:text-primary-blue-light">
                  contact@midwaygrays.com
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-2xl font-semibold">Our Newsletter</h3>
            <div className="my-2 h-0.5 w-16 bg-primary-blue-light" />
            <p className="mb-3 text-sm text-gray-200">Stay up to date with news and product updates.</p>
            <form onSubmit={handleSubmit} className="space-y-2">
              <Input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="bg-white text-gray-900"
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Submitting…' : 'Submit'}
              </Button>
              {newsletterState.message && (
                <p
                  className={`text-xs ${newsletterState.status === 'error' ? 'text-red-200' : 'text-green-200'}`}
                >
                  {newsletterState.message}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="my-8 border-t border-white/20" />

        <div className="mx-auto max-w-3xl rounded-xl bg-white/10 px-5 py-4 text-sm text-white">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={handleTermsClick} className="hover:text-gray-200">
              Terms &amp; Conditions
            </button>
            <span className="opacity-60">|</span>
            <a href="#" className="hover:text-gray-200">
              Privacy Policy
            </a>
            <span className="opacity-60">|</span>
            <a href="#" className="hover:text-gray-200">
              Shipping and Refund Policy
            </a>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-200">
          FDA Disclaimer: The statements made within this website have not been evaluated by the US Food and Drug
          Administration. The statements and the products of this company are not intended to diagnose, treat, cure or
          prevent any disease. Midway Gray is not a compounding pharmacy or chemical compounding facility as defined under
          503A of the Federal Food, Drug, and Cosmetic act. Midway Gray is not an outsourcing facility as defined under 503B
          of the Federal Food, Drug, and Cosmetic act. All products are sold for research, laboratory, or analytical
          purposes only, and are not for human consumption.
        </p>

        <div className="mt-4 text-center text-xs text-gray-300">© {new Date().getFullYear()} Midway Grays. For Research Use Only.</div>
      </div>
    </footer>
  );
};

export default Footer;
