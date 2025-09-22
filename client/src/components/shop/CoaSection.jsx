import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const CoaSection = () => {
  const { products } = useAppContext();

  const entries = useMemo(() => {
    const list = Object.values(products || {}).filter((product) => product?.coa);
    return list.sort((a, b) => (a?.name || '').localeCompare(b?.name || ''));
  }, [products]);

  return (
    <section id="coa" className="mt-12 rounded-3xl bg-white p-6 shadow-lg sm:p-10">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-800 uppercase tracking-wide">
            Certificates of Analysis
          </h1>
          <p className="mt-2 text-gray-600">
            Authentic COAs for transparency. Tap a product below to view its most recent lab results.
          </p>
        </div>
        {entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
            COAs will appear here as soon as they are available.
          </div>
        ) : (
          <div className="grid gap-4">
            {entries.map((product) => {
              const meta = [];
              if (product.totalVialWeight) meta.push(`${product.totalVialWeight}mg`);
              if (product.manufacturer) meta.push(product.manufacturer);
              if (product.vendorName) meta.push(product.vendorName);
              return (
                <div
                  key={product.coa}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{product.name || 'Unnamed Product'}</h3>
                    {meta.length > 0 && <p className="text-sm text-gray-500">{meta.join(' • ')}</p>}
                  </div>
                  <Button asChild variant="outline">
                    <a href={product.coa} target="_blank" rel="noopener" className="inline-flex items-center gap-2">
                      <i className="fa-solid fa-file-invoice" /> View COA
                    </a>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default CoaSection;
