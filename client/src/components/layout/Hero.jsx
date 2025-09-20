import { motion as Motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const scrollToProducts = () => {
  const section = document.getElementById('peptides-section');
  if (section) section.scrollIntoView({ behavior: 'smooth' });
};

const Hero = () => {
  return (
    <section className="hero-background relative mb-6 flex min-h-[60vh] flex-col items-center justify-start overflow-hidden rounded-3xl px-4 py-16 text-white sm:px-8 md:min-h-[80vh] md:flex-row">
      <div className="spline-container opacity-80">
        <iframe
          src="https://my.spline.design/venturadaccord2copycopy-iOeF1h9eOZyNW4lCTWoX263y/"
          allow="autoplay; fullscreen; xr-spatial-tracking"
          title="Hero Animation"
          loading="lazy"
          allowFullScreen
          style={{ pointerEvents: 'none' }}
        />
      </div>
      <div className="relative z-20 mx-auto max-w-2xl text-left md:mx-0">
        <Motion.span
          className="mb-2 block text-base font-bold text-primary-blue-dark sm:text-xl md:text-2xl"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          MIDWAY GRAY
        </Motion.span>
        <Motion.h1
          className="mb-4 text-3xl font-bold leading-tight sm:text-4xl md:text-5xl"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          The Balanced Source for Peptides
        </Motion.h1>
        <Motion.p
          className="mb-8 text-base font-normal leading-relaxed sm:text-lg"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          In the middle gray space, we find the balance between access, quality, and price.
        </Motion.p>
        <Motion.div
          className="flex items-center gap-4"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Button size="lg" onClick={scrollToProducts}>
            Shop All Peptides
          </Button>
          <button
            type="button"
            className="relative inline-flex h-24 w-24 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-28 sm:w-28"
            aria-label="Scroll to peptides"
            onClick={scrollToProducts}
          >
            <svg
              className="animate-spin-slow absolute inset-0 h-full w-full text-white opacity-90"
              viewBox="0 0 250 250"
              width="250"
              height="250"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <path id="dialCircle" d="M125,125 m-100,0 a100,100 0 1,1 200,0 a100,100 0 1,1 -200,0" pathLength="628" />
              </defs>
              <text fontSize="20" fill="currentColor" style={{ letterSpacing: '2px' }}>
                <textPath href="#dialCircle" startOffset="0" textLength="600" lengthAdjust="spacing">
                  SHOP PEPTIDES • SHOP PEPTIDES •
                </textPath>
              </text>
            </svg>
            <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-primary-blue">
              <i className="fa-solid fa-arrow-down" />
            </span>
          </button>
        </Motion.div>
      </div>
      <div className="relative z-10 mt-10 w-full max-w-lg md:absolute md:bottom-0 md:right-0 md:mt-0 md:w-1/2 md:max-w-none">
        <img
          src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/hero_image.PNG"
          alt="Midway Grays Research"
          className="hidden w-full object-contain md:block"
        />
        <img
          src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/mobile_hero.PNG"
          alt="Midway Grays Research"
          className="block w-full object-contain md:hidden"
        />
      </div>
    </section>
  );
};

export default Hero;
