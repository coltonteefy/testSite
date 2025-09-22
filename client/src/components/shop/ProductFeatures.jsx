import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

const ProductFeatures = () => {
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is the md breakpoint in Tailwind
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const features = [
    {
      icon: <i className="fa-solid fa-flask text-3xl text-primary-blue" />,
      title: "High Purity",
      description: "Our products are scientifically tested to ensure a minimum of 99% purity, providing you with reliable and high-quality peptides.",
      yOffset: -50,
    },
    {
      icon: <i className="fa-regular fa-comment text-3xl text-primary-blue" />,
      title: "Exceptional Support",
      description: "We're dedicated to your satisfaction, offering timely, friendly, and helpful assistance.",
      yOffset: 30,
      zIndex: 2,
      className: "md:-mt-8"
    },
    {
      icon: <i className="fa-solid fa-truck-fast text-3xl text-primary-blue" />,
      title: "Fast Fulfillment",
      description: "Same-day processing, tracked US shipping.",
      yOffset: -50,
    }
  ];

  return (
    <section 
      ref={containerRef}
      className="relative py-8 sm:py-16 my-4 sm:my-8 overflow-hidden"
    >
      {/* Blob background */}
      <div className="absolute inset-0 -z-10 hidden md:block">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rotate-[10deg]">
          <div className="absolute inset-0 bg-primary-blue/5 rounded-full blur-3xl transform scale-y-50" />
          <div className="absolute inset-0 bg-primary-blue/3 rounded-full blur-3xl -rotate-12 scale-110" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-7xl mx-auto px-4 sm:px-6">
        {features.map((feature, index) => (
          <ParallaxCard
            key={feature.title}
            scrollYProgress={scrollYProgress}
            yOffset={isMobile ? 0 : feature.yOffset}
            delay={isMobile ? 0 : index * 0.1}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            zIndex={feature.zIndex || 1}
            className={feature.className}
            isMobile={isMobile}
          />
        ))}
      </div>
    </section>
  );
};

const ParallaxCard = ({ scrollYProgress, yOffset, delay, icon, title, description, zIndex = 1, className = '', isMobile }) => {
  const y = useTransform(scrollYProgress, [0, 1], [0, yOffset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.95]);

  if (isMobile) {
    return (
      <div className={`flex flex-col items-start p-6 sm:p-8 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-sm border border-primary-blue/10 shadow-lg ${className}`}>
        <div className="mb-3 sm:mb-4">{icon}</div>
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm sm:text-base">{description}</p>
      </div>
    );
  }

  return (
    <motion.div 
      style={{ y, scale, zIndex }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col items-start p-4 sm:p-6 rounded-xl bg-white/90 backdrop-blur-sm border border-primary-blue/10 shadow-lg hover:shadow-xl transition-shadow ${className}`}
    >
      <div className="mb-3 sm:mb-4">{icon}</div>
      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm sm:text-base">{description}</p>
    </motion.div>
  );
};

export default ProductFeatures;