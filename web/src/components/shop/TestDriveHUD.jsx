//
// On-screen timer overlay shown while a test drive is active.  Rendered
// at the App root (outside the shop) so it stays visible even when the
// NUI is otherwise closed and the player is driving.
//
// The Lua client sends a single 'show' message with the total duration;
// the countdown runs entirely in React so we don't need per-second NUI
// chatter.  Drive ends -> Lua sends 'hide' and this unmounts.
//
// FiveM's CEF does NOT support backdrop-filter / backdrop-blur, so this
// uses a solid dark fill instead.  Deliberately animation-free: it is
// on screen while the player is driving, so every frame it costs is a
// frame stolen from the game.

import { useEffect, useState } from 'react';
import { FiPlay, FiClock } from 'react-icons/fi';
import { useApp } from '../../state/AppContext.jsx';
import { useFadePresence } from '../../lib/fade.js';

// `outer` positions the anchor box (no transform - just top/left/right
// with flex centering for the centered variants).  `enterY` is how far
// the inner card slides on enter/exit.
const POSITIONS = {
  'top': {
    outer: 'top-8 left-0 right-0 flex justify-center',
    enterY: -20,
  },
  'top-left': {
    outer: 'top-8 left-8',
    enterY: -20,
  },
  'top-right': {
    outer: 'top-8 right-8',
    enterY: -20,
  },
  'bottom': {
    outer: 'bottom-8 left-0 right-0 flex justify-center',
    enterY: 20,
  },
  'bottom-left': {
    outer: 'bottom-8 left-8',
    enterY: 20,
  },
  'bottom-right': {
    outer: 'bottom-8 right-8',
    enterY: 20,
  },
};

function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export default function TestDriveHUD() {
  const { state } = useApp();
  const td = state.testDrive || {};
  const total = td.duration || 0;
  const [remaining, setRemaining] = useState(total);

  // Anchor the countdown on Date.now() so it self-corrects against any
  // tick drift / tab throttling instead of decrementing blindly.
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

  const mounted = useFadePresence(!!td.active, 100);
  if (!mounted) return null;

  return (
    <div className={`fixed ${slot.outer} z-[200] pointer-events-none select-none`}>
          <div
            className={`flex flex-col gap-2 min-w-[260px] px-5 py-3.5 rounded-2xl bg-zinc-950/95 border border-[#373a40] shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)] ${td.active ? 'nexdev-fade-in' : 'nexdev-fade-out'}`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center">
                  <FiPlay className="w-3.5 h-3.5 text-accent-fg ml-0.5" />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-[13px] text-white font-bold">Test Drive</span>
                  <span className="text-[10.5px] text-zinc-500 font-medium">Vehicle returns when timer ends</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <FiClock className={`w-3.5 h-3.5 ${lowTime ? 'text-red-400' : 'text-white'}`} />
                <span className={`text-[22px] font-bold tabular-nums tracking-tight ${lowTime ? 'text-red-400' : 'text-white'}`}>
                  {mm > 0 ? `${pad(mm)}:${pad(ss)}` : `${ss}s`}
                </span>
              </div>
            </div>

            <div className="h-[3px] rounded-full bg-[#2c2e33] overflow-hidden">
              <div
                className={`h-full rounded-full ${lowTime ? 'bg-red-400' : 'bg-white'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
    </div>
  );
}
