import { memo } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import ProductGrid from "./ProductGrid";

const FeaturedProducts = () => {
  const { setCurrentRoute } = useAppContext();

  const handleViewAll = () => {
    setCurrentRoute("shop");
  };

  return (
    <section className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-800 uppercase tracking-wide">
            Featured Products
          </h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">
            Our most popular research compounds
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleViewAll}
          className="group w-full sm:w-auto"
        >
          View All
          <i className="fa-solid fa-arrow-right ml-2 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>

      <ProductGrid
        limit={8}
        filterFn={(p) => p?.featured === true || p?.featured === "true"}
      />
    </section>
  );
};

export default memo(FeaturedProducts);
