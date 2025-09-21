import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const ProductFeatures = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  return (
    <section 
      ref={containerRef}
      className="relative py-24 my-16 overflow-hidden"
    >
      {/* Blob background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rotate-[10deg]">
          <div className="absolute inset-0 bg-primary-blue/5 rounded-full blur-3xl transform scale-y-50" />
          <div className="absolute inset-0 bg-primary-blue/3 rounded-full blur-3xl -rotate-12 scale-110" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-7xl mx-auto px-8">
        <ParallaxCard
          scrollYProgress={scrollYProgress}
          yOffset={-50}
          delay={0}
          icon={<i className="fa-solid fa-flask text-3xl text-primary-blue" />}
          title="High Purity"
          description="Our products are scientifically tested to ensure a minimum of 99% purity, providing you with reliable and high-quality peptides."
          zIndex={1}
        />
        <ParallaxCard
          scrollYProgress={scrollYProgress}
          yOffset={30}  // Changed from 50 to 30 to make it float above
          delay={0.1}
          icon={<i className="fa-regular fa-comment text-3xl text-primary-blue" />}
          title="Exceptional Support"
          description="We're dedicated to your satisfaction, offering timely, friendly, and helpful assistance."
          zIndex={2}  // Higher z-index to appear above others
          className="md:-mt-8"  // Negative margin to lift card up
        />
        <ParallaxCard
          scrollYProgress={scrollYProgress}
          yOffset={-50}
          delay={0.2}
          icon={<i className="fa-solid fa-truck-fast text-3xl text-primary-blue" />}
          title="Fast Fulfillment"
          description="Same-day processing, tracked US shipping."
          zIndex={1}
        />
      </div>
    </section>
  );
};

const ParallaxCard = ({ scrollYProgress, yOffset, delay, icon, title, description, zIndex = 1, className = '' }) => {
  const y = useTransform(scrollYProgress, [0, 1], [0, yOffset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.95]);

  return (
    <motion.div 
      style={{ 
        y, 
        scale,
        zIndex 
      }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ 
        duration: 0.7,
        delay,
        ease: [0.22, 1, 0.36, 1] 
      }}
      className={`flex flex-col items-start p-8 rounded-2xl bg-white/90 backdrop-blur-sm border border-primary-blue/10 shadow-lg hover:shadow-xl transition-shadow ${className}`}
    >
      <div className="mb-6">{icon}</div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 text-lg">{description}</p>
    </motion.div>
  );
};

export default ProductFeatures;