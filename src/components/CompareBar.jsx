import { Link } from 'react-router-dom';
import { GitCompareArrows, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCompare } from '../context/CompareContext';

export default function CompareBar() {
  const { selected, removeVehicle, clearCompare } = useCompare();

  return (
    <AnimatePresence>
      {selected.length > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-4 inset-x-4 z-40 max-w-4xl mx-auto"
        >
          <div className="rounded-2xl bg-[#1D2025]/95 backdrop-blur-xl border border-[#00C853]/50 shadow-[0_16px_45px_rgba(0,0,0,0.7)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00C853] mr-1">
                <GitCompareArrows className="w-4 h-4" />
                Compare ({selected.length}/3)
              </span>
              {selected.map((v) => (
                <span
                  key={v.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#101114] border border-white/15 pl-3 pr-2 py-1 text-xs text-white"
                >
                  {v.make} {v.model}
                  <button
                    type="button"
                    onClick={() => removeVehicle(v.id)}
                    className="text-[#A6A6A6] hover:text-white"
                    aria-label={`Remove ${v.make} ${v.model}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs text-[#A6A6A6] hover:text-white px-2 py-1"
              >
                Clear
              </button>
              <Link
                to="/compare"
                className="rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676] transition"
              >
                Compare Side by Side
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
