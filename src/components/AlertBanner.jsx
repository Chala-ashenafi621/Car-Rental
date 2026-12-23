import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VARIANTS = {
  error: {
    box: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
    Icon: AlertCircle,
  },
  success: {
    box: 'bg-[#00C853]/12 border-[#00C853]/35 text-[#00E676]',
    Icon: CheckCircle2,
  },
  info: {
    box: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
    Icon: Info,
  },
};

export default function AlertBanner({ variant = 'info', message, onDismiss }) {
  const { box, Icon } = VARIANTS[variant] || VARIANTS.info;

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur-sm ${box}`}
        >
          <div className="flex items-start gap-2.5">
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{message}</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="text-xs font-medium underline opacity-80 hover:opacity-100 transition"
            >
              Dismiss
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
