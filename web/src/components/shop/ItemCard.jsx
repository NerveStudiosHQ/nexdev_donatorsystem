// nex_donatorsystem :: src/components/shop/ItemCard.jsx — NEX Development | wreckzy

import { motion } from 'framer-motion';
import { FiTruck, FiPackage, FiCrosshair, FiTool, FiZap, FiArrowRight } from 'react-icons/fi';
import { Coin, Tag } from '../ui/Primitives.jsx';
import { useApp } from '../../state/AppContext.jsx';

const CATEGORY_ICON = {
  vehicle: FiTruck,
  item:    FiPackage,
  weapon:  FiCrosshair,
  tool:    FiTool,
};

const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2318181b'/><rect x='70' y='60' width='60' height='50' rx='4' fill='none' stroke='%2371717a' stroke-width='4'/><circle cx='90' cy='80' r='8' fill='none' stroke='%2371717a' stroke-width='3'/><path d='M50 150l40-40 30 30 20-20 30 30' fill='none' stroke='%2371717a' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/></svg>";

export default function ItemCard({ item, onClick }) {
  const { state } = useApp();
  const coinIcon = state.settings?.coinIcon;
  const CatIcon = CATEGORY_ICON[item.category] || FiPackage;
  const firstImage = (item.images && item.images[0]) || PLACEHOLDER;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="ox-card group relative flex flex-col text-left overflow-hidden cursor-pointer hover:border-white/25 hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow]"
    >
      {item.trending && (
        <div className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-ox-sm bg-white/15 border border-white/30">
          <FiZap className="w-3 h-3 text-white" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-white">Trending</span>
        </div>
      )}

      <div className="aspect-[5/3] w-full bg-black/30 border-b border-white/[0.06] flex items-center justify-center p-4 overflow-hidden">
        <img
          src={firstImage}
          alt={item.name}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.target.src = PLACEHOLDER; }}
          draggable={false}
        />
      </div>

      <div className="p-4 flex-1 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[14px] font-bold text-white truncate">{item.name}</div>
            <div className="flex items-center gap-1.5 mt-0.5 text-zinc-500">
              <CatIcon className="w-3 h-3" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">{item.category}</span>
            </div>
          </div>
        </div>

        {item.description && (
          <p className="text-[12px] text-zinc-400 line-clamp-2 leading-snug">{item.description}</p>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.slice(0, 3).map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 py-3.5 border-t border-white/[0.06] bg-black/30 flex items-center justify-between gap-3">
        <div className="min-w-0 truncate"><Coin value={item.price} size="lg" /></div>
        <div className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:border-white transition-colors">
          <FiArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-black transition-colors" />
        </div>
      </div>
    </motion.button>
  );
}
