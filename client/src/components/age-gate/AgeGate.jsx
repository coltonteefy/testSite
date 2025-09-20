import { useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

const AgeGate = () => {
  const { isAdult, confirmAdult, firebaseReady, firebaseError } = useAppContext();
  const [showRejection, setShowRejection] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (firebaseReady) {
      setIsLoading(false);
    }
  }, [firebaseReady]);

  useEffect(() => {
    if (!isAdult) {
      setIsLoading(false);
      setShowRejection(false);
    }
  }, [isAdult]);

  const handleYes = () => {
    setShowRejection(false);
    setIsLoading(true);
    confirmAdult();
  };

  const handleNo = () => {
    setShowRejection(true);
  };

  const shouldRender = !isAdult || !firebaseReady;

  return (
    <AnimatePresence>
      {shouldRender && (
        <Motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/80 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Motion.div
            className="relative w-full max-w-xl rounded-2xl bg-white p-8 shadow-2xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {!isLoading && (
              <div className="space-y-6 text-center">
                <div className="flex justify-center">
                  <img
                    src="https://raw.githubusercontent.com/coltonteefy/inventory/refs/heads/main/assets/MWG_LOGO_3.PNG"
                    alt="Midway Grays Logo"
                    className="h-24"
                  />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Are you 21 years of age or older?</h2>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="min-w-[120px]" onClick={handleYes}>
                    Yes
                  </Button>
                  <Button size="lg" variant="secondary" className="min-w-[120px]" onClick={handleNo}>
                    No
                  </Button>
                </div>
                <p className="text-sm text-gray-500 italic">
                  By entering this site, you acknowledge and agree that this site is for research purposes only.
                </p>
                {showRejection && (
                  <div className="rounded-lg bg-red-100 p-4 text-red-600">
                    <p className="font-semibold">Access Denied.</p>
                    <p>You must be 21 or older to view this content.</p>
                  </div>
                )}
                {firebaseError && (
                  <div className="rounded-lg bg-red-100 p-4 text-left text-red-600">
                    <p className="font-semibold">Initialization Error</p>
                    <p className="text-sm">{firebaseError.message}</p>
                  </div>
                )}
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center justify-center gap-6 py-10">
                <div className="vial-container">
                  <div className="vial">
                    <div className="liquid" />
                    <div className="bubble" style={{ left: '10%', width: 10, height: 10, animationDelay: '0s' }} />
                    <div className="bubble" style={{ left: '40%', width: 8, height: 8, animationDelay: '0.5s' }} />
                    <div className="bubble" style={{ left: '70%', width: 12, height: 12, animationDelay: '1s' }} />
                  </div>
                </div>
                <p className="text-xl font-semibold text-primary-blue-dark">Preparing Inventory…</p>
              </div>
            )}
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default AgeGate;
