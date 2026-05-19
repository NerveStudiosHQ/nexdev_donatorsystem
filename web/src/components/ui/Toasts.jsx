// nex_donatorsystem :: src/components/ui/Toasts.jsx — NEX Development | wreckzy

import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiAlertTriangle, FiInfo, FiXCircle } from 'react-icons/fi';
import { useApp } from '../../state/AppContext.jsx';

const TONE = {
  success: { icon: FiCheckCircle, border: 'border-emerald-500/35', glow: 'shadow-[0_8px_30px_-10px_rgba(16,185,129,0.45)]', tint: 'text-emerald-300' },
  error:   { icon: FiXCircle,     border: 'border-red-500/35',     glow: 'shadow-[0_8px_30px_-10px_rgba(239,68,68,0.45)]',  tint: 'text-red-300' },
  warn:    { icon: FiAlertTriangle, border: 'border-amber-500/35', glow: 'shadow-[0_8px_30px_-10px_rgba(245,158,11,0.45)]', tint: 'text-amber-300' },
  inform:  { icon: FiInfo,        border: 'border-white/15',       glow: 'shadow-[0_8px_30px_-10px_rgba(0,0,0,0.6)]',       tint: 'text-zinc-200' },
};

export default function Toasts() {
  const { state } = useApp();
  return (
    <div className="pointer-events-none fixed top-4 right-4 z-[200] flex flex-col gap-2 max-w-[360px]">
      <AnimatePresence>
        {state.toasts.map((t) => {
          const tone = TONE[t.type] || TONE.inform;
          const Icon = tone.icon;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={`ox-panel pointer-events-auto px-4 py-3 flex items-start gap-3 ${tone.border} ${tone.glow}`}
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${tone.tint}`} />
              <div className="text-[13px] text-zinc-100 font-medium leading-snug">{t.message}</div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
