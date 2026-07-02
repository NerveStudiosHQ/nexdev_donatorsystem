//
// Horizontal nav strip mirroring the reference HTML layout:
//   [Logo] [Home] [Tutorial] [Redeem]      [Admin] PlayerName/Coins [Avatar●]

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiHome, FiBookOpen, FiGift, FiShield, FiLogOut } from 'react-icons/fi';
import { useApp, useT } from '../../state/AppContext.jsx';
import { sendToLua } from '../../lib/nui';
import { Coin } from '../ui/Primitives.jsx';

const PAGES = [
  { id: 'home',     icon: FiHome,     labelKey: 'ui_home',     fallback: 'Home' },
  { id: 'tutorial', icon: FiBookOpen, labelKey: 'ui_tutorial', fallback: 'Tutorial' },
];

function Pill({ active, icon: Icon, onClick, children }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center gap-2.5 h-11 px-4 rounded-full text-[14px] font-medium border transition-all duration-150 ease-out-expo ${
        active
          ? 'bg-gradient-accent text-accent-fg border-white shadow-glow-accent'
          : 'bg-white/[0.04] text-ox-subtle border-white/10 hover:bg-white/[0.10] hover:border-white/25 hover:text-white'
      }`}
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span className="whitespace-nowrap">{children}</span>
    </motion.button>
  );
}

export default function TopBar({ current, onSwitch, onOpenRedeem, onOpenAdmin }) {
  const { state } = useApp();
  const t = useT();

  // Fall back to the initial letter if the Discord CDN image 404s.
  const [avatarOk, setAvatarOk] = useState(true);
  useEffect(() => setAvatarOk(true), [state.playerAvatar]);

  return (
    <header className="flex items-center justify-between w-full shrink-0">
      <div className="flex items-center gap-2.5">
        {state.logo && (
          <img
            src={state.logo}
            alt=""
            className="w-[50px] h-[50px] rounded-full object-cover -my-1.5 -ml-1.5 border border-white/10"
            draggable={false}
          />
        )}

        {PAGES.map((p) => (
          <Pill
            key={p.id}
            active={current === p.id}
            icon={p.icon}
            onClick={() => onSwitch(p.id)}
          >
            {t(p.labelKey, p.fallback)}
          </Pill>
        ))}

        <Pill icon={FiGift} onClick={onOpenRedeem}>
          {t('ui_redeem', 'Redeem')}
        </Pill>
      </div>

      <div className="flex items-center gap-3">
        {state.isAdmin && (
          <Pill icon={FiShield} onClick={onOpenAdmin}>
            {t('ui_admin', 'Admin')}
          </Pill>
        )}

        <div className="flex flex-col items-end gap-1.5 leading-none">
          <div className="text-[13px] font-semibold text-zinc-400 truncate max-w-[200px]">{state.playerName || 'Player'}</div>
          <Coin value={state.coins} size="md" />
        </div>

        <div className="relative">
          <div className="w-[50px] h-[50px] rounded-full bg-white/[0.06] border border-white/20 flex items-center justify-center overflow-hidden text-white font-bold uppercase text-[18px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_18px_-6px_rgb(var(--nex-accent-rgb)/0.5)]">
            {state.playerAvatar && avatarOk ? (
              <img
                src={state.playerAvatar}
                alt=""
                className="w-full h-full object-cover"
                draggable={false}
                onError={() => setAvatarOk(false)}
              />
            ) : (
              (state.playerName || 'P').slice(0, 1)
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-white border-2 border-[#09090b] shadow-[0_0_8px_rgb(var(--nex-accent-rgb)/0.7)]" />
        </div>

        <button
          onClick={() => sendToLua('close')}
          aria-label="Close"
          className="ml-1 w-10 h-10 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.10] hover:border-white/20 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
        >
          <FiLogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
