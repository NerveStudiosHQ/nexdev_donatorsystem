// nex_donatorsystem :: src/components/shop/DealBanner.jsx — NEX Development | wreckzy

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiZap, FiClock } from 'react-icons/fi';
import { useApp, useT } from '../../state/AppContext.jsx';
import { Coin } from '../ui/Primitives.jsx';

function formatRemaining(seconds) {
  if (!seconds || seconds <= 0) return '00H 00M 00S';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}H ${pad(m)}M ${pad(s)}S`;
}

export default function DealBanner({ onBuy }) {
  const { state } = useApp();
  const t = useT();
  const coinIcon = state.settings?.coinIcon;
  const deal = state.deals && state.deals[0];

  const [remaining, setRemaining] = useState(deal?.remainingSeconds || 0);

  useEffect(() => {
    setRemaining(deal?.remainingSeconds || 0);
  }, [deal?.id, deal?.remainingSeconds]);

  useEffect(() => {
    if (!deal) return;
    const t = setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [deal?.id]);

  if (!deal) {
    return (
      <div className="ox-card relative overflow-hidden">
        <div className="px-6 py-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-ox bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
            <FiZap className="w-5 h-5 text-zinc-400" />
          </div>
          <div>
            <div className="text-[16px] font-bold text-white">Trending Deals</div>
            <div className="text-[13px] text-zinc-400 mt-0.5">No active deals right now — check back later.</div>
          </div>
        </div>
      </div>
    );
  }

  const bgImage = deal.image || (deal.items && deal.items[0] && deal.items[0].images && deal.items[0].images[0]);

  return (
    <div className="ox-card relative overflow-hidden">
      {bgImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bgImage}')`, filter: 'blur(18px) brightness(0.35)', transform: 'scale(1.15)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30" />
        </>
      )}

      <div className="relative z-10 p-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-ox bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
              <FiZap className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-[18px] font-bold text-white truncate">{deal.name}</h3>
                <span className="px-2 py-0.5 rounded-ox-sm bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold uppercase tracking-wider text-amber-200">Deal</span>
              </div>
              {deal.description && <p className="text-[13px] text-zinc-300 line-clamp-2">{deal.description}</p>}

              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-ox-sm bg-white/[0.06] border border-white/10">
                <FiClock className="w-3.5 h-3.5 text-zinc-400" />
                <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">{t('ui_expires_in', 'Expires in')}</span>
                <span className="font-mono text-[12px] font-bold text-white tabular-nums">{formatRemaining(remaining)}</span>
              </div>
            </div>
          </div>

          {deal.items && deal.items.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {deal.items.slice(0, 6).map((it) => (
                <motion.div
                  key={it.id}
                  whileHover={{ y: -2 }}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-ox-sm bg-white/[0.06] border border-white/10"
                >
                  {it.images && it.images[0] && (
                    <img src={it.images[0]} alt="" className="w-5 h-5 object-contain" />
                  )}
                  <span className="text-[12px] font-semibold text-white truncate max-w-[140px]">{it.name}</span>
                </motion.div>
              ))}
              {deal.items.length > 6 && (
                <span className="px-2.5 py-1.5 rounded-ox-sm bg-white/[0.04] border border-white/10 text-[12px] font-semibold text-zinc-400">
                  +{deal.items.length - 6} more
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end justify-between gap-3 shrink-0 lg:min-w-[180px]">
          <Coin value={deal.price} size="xl" icon={coinIcon} />
          <button
            onClick={onBuy}
            className="ox-btn-primary px-5 py-2.5 text-[14px] font-bold whitespace-nowrap"
          >
            Buy Bundle →
          </button>
        </div>
      </div>
    </div>
  );
}
