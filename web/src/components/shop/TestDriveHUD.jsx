//
// On-screen timer overlay shown while a test drive is active.  Rendered
// at the App root (outside the shop) so it stays visible even when the
// NUI is otherwise closed and the player is driving.
//
// The Lua client sends a single 'show' message with the total duration;
// the countdown runs entirely in React so we don't need per-second NUI
// chatter.  Drive ends -> Lua sends 'hide' and this unmounts.

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiClock } from 'react-icons/fi';
import { useApp } from '../../state/AppContext.jsx';

const POSITIONS = {
  'top':          { classes: 'top-8 left-1/2 -translate-x-1/2',    enter: { y: -20 } },
  'top-left':     { classes: 'top-8 left-8',                       enter: { y: -20 } },
  'top-right':    { classes: 'top-8 right-8',                      enter: { y: -20 } },
  'bottom':       { classes: 'bottom-8 left-1/2 -translate-x-1/2', enter: { y: 20 }  },
  'bottom-left':  { classes: 'bottom-8 left-8',                    enter: { y: 20 }  },
  'bottom-right': { classes: 'bottom-8 right-8',                   enter: { y: 20 }  },
};

function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export default function TestDriveHUD() {
  const { state } = useApp();
  const td = state.testDrive || {};
  const total = td.duration || 0;
  const [remaining, setRemaining] = useState(total);

  // Reset & run the per-second countdown whenever a new drive begins.
  useEffect(() => {
    if (!td.active) return;
    setRemaining(total);
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - td.startedAt) / 1000);
      setRemaining(Math.max(0, total - elapsed));
    }, 250);
    return () => clearInterval(interval);
  }, [td.active, td.startedAt, total]);

  const slot = POSITIONS[td.position] || POSITIONS.top;
  const pct  = total > 0 ? Math.max(0, Math.min(100, (remaining / total) * 100)) : 0;
  const mm   = Math.floor(remaining / 60);
  const ss   = remaining % 60;
  const lowTime = remaining <= 10;

  return (
    <AnimatePresence>
      {td.active && (
        <motion.div
          key="test-drive-hud"
          initial={{ opacity: 0, ...slot.enter }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, ...slot.enter }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed ${slot.classes} z-[200] pointer-events-none select-none`}
        >
          <div className="flex flex-col gap-2 min-w-[260px] px-5 py-3.5 rounded-2xl bg-black/85 border border-white/15 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <motion.div
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center"
                  animate={lowTime ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  transition={lowTime ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' } : {}}
                >
                  <FiPlay className="w-3.5 h-3.5 text-black ml-0.5" />
                </motion.div>
                <div className="flex flex-col leading-tight">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-zinc-400 font-bold">Test Drive</span>
                  <span className="text-[10.5px] text-zinc-500 font-medium">Vehicle returns when timer ends</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <FiClock className={`w-3.5 h-3.5 ${lowTime ? 'text-red-400' : 'text-white'}`} />
                <span className={`text-[20px] font-bold tabular-nums tracking-tight ${lowTime ? 'text-red-400' : 'text-white'}`}>
                  {mm > 0 ? `${pad(mm)}:${pad(ss)}` : `${ss}s`}
                </span>
              </div>
            </div>

            <div className="h-[3px] rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${lowTime ? 'bg-red-400' : 'bg-white'}`}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.4, ease: 'linear' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
