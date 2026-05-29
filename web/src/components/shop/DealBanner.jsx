//
// Header banner shown at the top of HomePage.  Priority order:
//   1. Active deal (full banner with countdown + Buy Bundle button)
//   2. Trending items (horizontal rail of cards, each opens payment modal)
//   3. Empty state (nothing trending / no deals)

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiZap, FiClock } from 'react-icons/fi';
import { useApp, useT, useItemImagePath } from '../../state/AppContext.jsx';
import { Coin } from '../ui/Primitives.jsx';
import { resolveItemImage, PLACEHOLDER } from '../../lib/itemImage';

function formatRemaining(seconds) {
  if (!seconds || seconds <= 0) return '00H 00M 00S';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}H ${pad(m)}M ${pad(s)}S`;
}

function TrendingItemCard({ item, onSelect }) {
  const itemImagePath = useItemImagePath();
  const img = resolveItemImage(item, itemImagePath);
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect && onSelect(item)}
      className="shrink-0 w-[160px] bg-white/[0.06] border border-white/15 rounded-ox overflow-hidden text-left hover:border-white/30 hover:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.7)] transition-[border-color,box-shadow] cursor-pointer"
    >
      <div className="h-[88px] bg-black/30 flex items-center justify-center p-2">
        <img
          src={img}
          alt={item.name}
          className="max-h-full max-w-full object-contain"
          onError={(e) => { e.target.src = PLACEHOLDER; }}
          draggable={false}
        />
      </div>
      <div className="px-3 py-2 border-t border-white/[0.06] bg-black/30">
        <div className="text-[12px] font-bold text-white truncate mb-1">{item.name}</div>
        <Coin value={item.price} size="sm" />
      </div>
    </motion.button>
  );
}

export default function DealBanner({ onBuy, onSelectItem }) {
  const { state } = useApp();
  const t = useT();
  const itemImagePath = useItemImagePath();
  const deal = state.deals && state.deals[0];

  const trendingItems = useMemo(
    () => (state.items || []).filter((i) => i.trending),
    [state.items]
  );

  const [remaining, setRemaining] = useState(deal?.remainingSeconds || 0);

  useEffect(() => {
    setRemaining(deal?.remainingSeconds || 0);
  }, [deal?.id, deal?.remainingSeconds]);

  useEffect(() => {
    if (!deal) return;
    const tick = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(tick);
  }, [deal?.id]);

  // ──────────────────────────────────────────────────────────
  // Empty state — no deal AND no trending items
  // ──────────────────────────────────────────────────────────
  if (!deal && trendingItems.length === 0) {
    return (
      <div className="ox-card relative overflow-hidden">
        <div className="px-6 py-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-ox bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
            <FiZap className="w-5 h-5 text-zinc-400" />
          </div>
          <div>
            <div className="text-[16px] font-bold text-white">Trending Deals</div>
            <div className="text-[13px] text-zinc-400 mt-0.5">No active deals or trending items right now — check back later.</div>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────
  // Fallback — no deal, but admin has flagged items as trending
  // ──────────────────────────────────────────────────────────
  if (!deal) {
    return (
      <div className="ox-card nex-edge-light relative overflow-hidden">
        <div className="nex-glow" style={{ width: 320, height: 180, top: -90, left: 40, opacity: 0.10, zIndex: 0 }} />
        <div className="relative p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-ox bg-gradient-accent border border-white flex items-center justify-center shrink-0 shadow-glow-accent">
              <FiZap className="w-5 h-5 text-accent-fg" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-[18px] font-bold text-white">Trending Items</h3>
                <span className="px-2 py-0.5 rounded-ox-sm bg-gradient-accent border border-white text-[10px] font-bold uppercase tracking-wider text-accent-fg shadow-glow-accent">Hot</span>
              </div>
              <p className="text-[13px] text-zinc-400 mt-0.5">Most popular packages on the shop right now.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto overflow-y-hidden p-1.5 -m-1.5 scrollbar-hide">
            {trendingItems.map((item) => (
              <TrendingItemCard key={item.id} item={item} onSelect={onSelectItem} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────
  // Active deal — full banner with countdown + Buy Bundle
  // ──────────────────────────────────────────────────────────
  const bgImage = deal.image || (deal.items && deal.items[0] && resolveItemImage(deal.items[0], itemImagePath));

  return (
    <div className="ox-card nex-edge-light relative overflow-hidden">
      {bgImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bgImage}')`, filter: 'blur(18px) brightness(0.35)', transform: 'scale(1.15)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30" />
        </>
      )}
      <div className="nex-glow" style={{ width: 360, height: 220, top: -110, right: 60, opacity: 0.12, zIndex: 1 }} />

      <div className="relative z-10 p-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-ox bg-gradient-accent border border-white flex items-center justify-center shrink-0 shadow-glow-accent">
              <FiZap className="w-5 h-5 text-accent-fg" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-[18px] font-bold text-white truncate">{deal.name}</h3>
                <span className="px-2 py-0.5 rounded-ox-sm bg-gradient-accent border border-white text-[10px] font-bold uppercase tracking-wider text-accent-fg shadow-glow-accent">Deal</span>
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
                  <img
                    src={resolveItemImage(it, itemImagePath)}
                    alt=""
                    className="w-5 h-5 object-contain"
                    onError={(e) => { e.target.src = PLACEHOLDER; }}
                  />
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
          <Coin value={deal.price} size="xl" />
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
