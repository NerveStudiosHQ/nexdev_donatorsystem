//
// Command bar mirroring the crafting Creator panel:
//   [Logo + title]  [segmented nav]  [Redeem] [Admin] [balance] [avatar] [X]

import { useEffect, useState } from 'react';
import { FiHome, FiBookOpen, FiGift, FiShield, FiLogOut } from 'react-icons/fi';
import { useApp, useT } from '../../state/AppContext.jsx';
import { sendToLua } from '../../lib/nui';
import { Coin } from '../ui/Primitives.jsx';

const PAGES = [
  { id: 'home',     icon: FiHome,     labelKey: 'ui_home',     fallback: 'Home' },
  { id: 'tutorial', icon: FiBookOpen, labelKey: 'ui_tutorial', fallback: 'Tutorial' },
];

/* Segmented navigation — the raised indicator slides between equal-width tabs
   via a deterministic CSS transform, so it stays rock solid under the
   resolution zoom (layout-measured animations jitter there). */
function SegmentedNav({ current, onSwitch }) {
  const t = useT();
  const idx = Math.max(0, PAGES.findIndex((p) => p.id === current));
  return (
    <nav className="relative flex h-12 rounded-ox bg-[#1a1b1e] border border-[#2c2e33] p-1">
      <span
        className="absolute top-1 bottom-1 left-1 rounded-[6px] bg-[#373a40] shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out"
        style={{ width: `calc((100% - 8px) / ${PAGES.length})`, transform: `translateX(${idx * 100}%)` }}
      />
      {PAGES.map((p) => {
        const Icon = p.icon;
        const active = current === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onSwitch(p.id)}
            className={`relative z-10 w-[130px] flex items-center justify-center gap-2 text-[14px] font-semibold rounded-[6px] leading-none transition-colors ${
              active ? 'text-white' : 'text-[#909296] hover:text-[#c1c2c5]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="whitespace-nowrap">{t(p.labelKey, p.fallback)}</span>
          </button>
        );
      })}
    </nav>
  );
}

/* Standard 36px toolbar button — solid surface, colour-only hover. */
function BarButton({ icon: Icon, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 h-11 px-3.5 rounded-ox text-[14px] font-semibold border border-[#373a40] bg-[#25262b] text-[#c1c2c5] hover:bg-[#2c2e33] hover:text-white transition-colors"
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span className="whitespace-nowrap">{children}</span>
    </button>
  );
}

export default function TopBar({ current, onSwitch, onOpenRedeem, onOpenAdmin }) {
  const { state } = useApp();
  const t = useT();

  // Fall back to the initial letter if the Discord CDN image 404s.
  const [avatarOk, setAvatarOk] = useState(true);
  useEffect(() => setAvatarOk(true), [state.playerAvatar]);

  return (
    <header className="flex items-center justify-between gap-4 w-full shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-11 h-11 rounded-ox border border-[#373a40] bg-[#25262b] flex items-center justify-center overflow-hidden shrink-0">
          {state.logo
            ? <img src={state.logo} alt="" className="w-full h-full object-cover" draggable={false} />
            : <FiGift className="w-5 h-5 text-white" />}
        </div>
        <div className="min-w-0">
          <div className="text-[17px] font-bold text-white leading-tight whitespace-nowrap">
            {t('ui_shop_title', 'Donator Shop')}
          </div>
          <div className="text-[13px] text-[#909296] whitespace-nowrap">
            {t('ui_shop_subtitle', 'Support the server')}
          </div>
        </div>
      </div>

      <SegmentedNav current={current} onSwitch={onSwitch} />

      {/* Actions + account */}
      <div className="flex items-center gap-2.5 shrink-0">
        <BarButton icon={FiGift} onClick={onOpenRedeem}>{t('ui_redeem', 'Redeem')}</BarButton>
        {state.isAdmin && (
          <BarButton icon={FiShield} onClick={onOpenAdmin}>{t('ui_admin', 'Admin')}</BarButton>
        )}

        {/* Account chip — single row, locked to the same 44px height as the
            toolbar buttons so the whole cluster lines up. */}
        <div className="flex items-center gap-2.5 h-11 pl-3.5 pr-1.5 rounded-ox border border-[#373a40] bg-[#25262b]">
          <span className="text-[13px] font-semibold text-[#909296] leading-none truncate max-w-[150px]">
            {state.playerName || 'Player'}
          </span>
          <span className="w-px h-5 bg-[#373a40] shrink-0" />
          <Coin value={state.coins} size="sm" />
          <div className="w-8 h-8 rounded-full bg-[#2c2e33] border border-[#5c5f66] flex items-center justify-center overflow-hidden text-white font-bold uppercase text-[14px] shrink-0">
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
        </div>

        <button
          onClick={() => sendToLua('close')}
          aria-label="Close"
          className="w-11 h-11 rounded-ox border border-[#373a40] bg-[#25262b] hover:bg-[#2c2e33] hover:border-[#5c5f66] flex items-center justify-center text-[#c1c2c5] hover:text-white transition-colors"
        >
          <FiLogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
