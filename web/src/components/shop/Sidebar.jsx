// nex_donatorsystem :: src/components/shop/Sidebar.jsx — NEX Development | wreckzy

import { FiHome, FiBookOpen, FiGift, FiShield, FiLogOut } from 'react-icons/fi';
import { useApp, useT } from '../../state/AppContext.jsx';
import { sendToLua } from '../../lib/nui';
import { Coin } from '../ui/Primitives.jsx';
import Watermark from '../ui/Watermark.jsx';

const LOGO_URL = 'https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/ZEX-dev-banner-1000x1000-removebg-preview.png';

const PAGES = [
  { id: 'home',     icon: FiHome,     labelKey: 'ui_home',     fallback: 'Home' },
  { id: 'tutorial', icon: FiBookOpen, labelKey: 'ui_tutorial', fallback: 'Tutorial' },
  { id: 'redeem',   icon: FiGift,     labelKey: 'ui_redeem',   fallback: 'Redeem' },
];

export default function Sidebar({ current, onSwitch, onOpenAdmin }) {
  const { state } = useApp();
  const t = useT();
  const coinIcon = state.settings?.coinIcon;

  return (
    <aside className="w-[240px] shrink-0 flex flex-col p-5 border-r border-white/10 bg-[#0a0a0c]">
      <div className="px-1 py-2 mb-4 flex items-center gap-3">
        <img src={state.logo || LOGO_URL} alt="" className="w-8 h-8 rounded-ox object-cover border border-white/10" draggable={false} />
        <div className="leading-tight min-w-0">
          <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-semibold">Store</div>
          <div className="text-[15px] font-bold text-white truncate">{state.shopName || 'Donator Shop'}</div>
        </div>
      </div>

      <div className="ox-divider mb-4" />

      <nav className="flex flex-col gap-1">
        {PAGES.map((page) => {
          const Icon = page.icon;
          const active = current === page.id;
          return (
            <button
              key={page.id}
              onClick={() => onSwitch(page.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-[14px] font-semibold rounded-ox-sm transition-colors ${
                active
                  ? 'bg-white/[0.08] text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t(page.labelKey, page.fallback)}</span>
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
            </button>
          );
        })}

        {state.isAdmin && (
          <button
            onClick={onOpenAdmin}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-[14px] font-semibold rounded-ox-sm text-amber-200 hover:text-amber-100 hover:bg-amber-500/[0.07] transition-colors"
          >
            <FiShield className="w-4 h-4" />
            <span>{t('ui_admin', 'Admin')}</span>
          </button>
        )}
      </nav>

      <div className="mt-auto">
        <div className="ox-divider mb-4" />

        <div className="flex items-center gap-3 px-1 mb-4">
          <div className="w-10 h-10 rounded-ox bg-white/[0.06] border border-white/10 flex items-center justify-center text-white font-bold uppercase">
            {(state.playerName || 'P').slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="text-[12px] text-zinc-500">Signed in</div>
            <div className="text-[13px] font-semibold text-white truncate">{state.playerName || 'Player'}</div>
          </div>
        </div>

        <div className="px-3.5 py-3 rounded-ox bg-white/[0.04] border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">{t('ui_coins', 'Coins')}</div>
            <Coin value={state.coins} size="lg" icon={coinIcon} />
          </div>
        </div>

        <button
          onClick={() => sendToLua('close')}
          className="mt-4 w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-[13px] font-semibold rounded-ox-sm text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors"
        >
          <FiLogOut className="w-4 h-4" />
          <span>{t('ui_close', 'Close')}</span>
        </button>

        <div className="ox-divider mt-4 mb-3" />
        <Watermark className="px-1" />
      </div>
    </aside>
  );
}
