'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { AuthProvider } from '@/components/ui/AuthProvider';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';

const ComparisonContext = createContext({
  compareList: [],
  drawerOpen: false,
  setDrawerOpen: () => {},
  toggleCompare: () => {},
  clearCompare: () => {},
  isCompared: () => false,
});

const ToastContext = createContext({
  notify: () => {},
});

export function useComparison() {
  return useContext(ComparisonContext);
}

export function useToast() {
  return useContext(ToastContext);
}

export function AppProviders({ children }) {
  const [compareList, setCompareList] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const toggleCompare = useCallback(
    (product) => {
      setCompareList((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          notify(`Removed "${product.name}" from comparison.`, 'info');
          return prev.filter((p) => p.id !== product.id);
        }
        if (prev.length >= 3) {
          notify('You can compare up to 3 crafts at a time.', 'info');
          return prev;
        }
        notify(`Added "${product.name}" to Craft Compare.`, 'success');
        return [...prev, product];
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => {
    setCompareList([]);
    setDrawerOpen(false);
  }, []);

  const isCompared = useCallback(
    (id) => compareList.some((p) => p.id === id),
    [compareList]
  );

  return (
    <AuthProvider>
      <ToastContext.Provider value={{ notify }}>
        <ComparisonContext.Provider
          value={{
            compareList,
            drawerOpen,
            setDrawerOpen,
            toggleCompare,
            clearCompare,
            isCompared,
          }}
        >
          {children}

          {/* Global React Toast Stack */}
          <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
            <AnimatePresence>
              {toasts.map((t) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.96 }}
                  className="flex items-center gap-2.5 rounded-xl border border-gold-400/40 bg-navy-950 px-4 py-3 text-xs font-medium text-ivory-50 shadow-premium"
                >
                  {t.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
                  ) : (
                    <Info className="h-4 w-4 shrink-0 text-gold-400" />
                  )}
                  <span className="flex-1">{t.message}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setToasts((prev) => prev.filter((item) => item.id !== t.id))
                    }
                    className="text-ivory-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </ComparisonContext.Provider>
      </ToastContext.Provider>
    </AuthProvider>
  );
}
