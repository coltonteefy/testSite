import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const Hero = () => {
  const { setCurrentRoute } = useAppContext();

  return (
    <section className="relative flex flex-col md:flex-row md:items-center md:justify-between">
      {/* Left side - Copy */}
      <motion.div
        className="flex flex-col gap-6 py-12 md:w-1/2 md:pr-8"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex flex-col gap-4">
          <span className="text-xl font-bold text-primary-blue-dark md:text-2xl">
            MIDWAY GRAY
          </span>
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 md:text-6xl">
            The Balanced Source for Peptides
          </h1>
          <p className="text-xl text-gray-600">
            In the middle gray space, we find the balance between access, quality, and price.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button
            size="lg"
            onClick={() => setCurrentRoute('shop')}
            className="group"
          >
            Browse Products
            <i className="fa-solid fa-arrow-right ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => setCurrentRoute('coa')}
          >
            View COAs
          </Button>
        </div>

        {/* Add the features section */}
        <div className="mt-8 flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-flask text-primary-blue text-xl" />
            <span className="text-sm text-gray-600">RUO only</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-truck-fast text-primary-blue text-xl" />
            <span className="text-sm text-gray-600">Fast US shipping</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-credit-card text-primary-blue text-xl" />
            <span className="text-sm text-gray-600">Seamless checkout</span>
          </div>
        </div>
      </motion.div>

      {/* Right side - replacing Spline content */}
      <div className="hidden md:block flex-1">
        <img
          src="https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/heroImage.jpg"
          alt="Research Quality Illustration"
          className="w-3/4 h-[400px] object-cover rounded-2xl mx-auto border-2 border-primary-blue/20 bg-white/50 p-4 shadow-lg"
        />
      </div>
    </section>
  );
};

export default Hero;

