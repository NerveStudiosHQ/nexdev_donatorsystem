
import { motion } from 'framer-motion';
import { FiTruck, FiPackage, FiCrosshair, FiTool, FiZap, FiArrowRight } from 'react-icons/fi';
import { Coin, Tag } from '../ui/Primitives.jsx';
import { useItemImagePath } from '../../state/AppContext.jsx';
import { resolveItemImage, PLACEHOLDER } from '../../lib/itemImage';
import { useTilt } from '../../utils/motion';

const CATEGORY_ICON = {
  vehicle: FiTruck,
  item:    FiPackage,
  weapon:  FiCrosshair,
  tool:    FiTool,
};

export default function ItemCard({ item, onClick }) {
  const itemImagePath = useItemImagePath();
  const CatIcon = CATEGORY_ICON[item.category] || FiPackage;
  const firstImage = resolveItemImage(item, itemImagePath);
  const tilt = useTilt(6);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      {...tilt.handlers}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      style={tilt.style}
      className="ox-card nex-card-interactive group relative flex flex-col text-left overflow-hidden"
    >
      {/* Accent wash that fades in on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-gradient-to-b from-white/[0.06] to-transparent" />

      {item.trending && (
        <div className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-ox-sm bg-gradient-accent border border-white shadow-glow-accent-sm">
          <FiZap className="w-3 h-3 text-accent-fg" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent-fg">Trending</span>
        </div>
      )}

      <div className="aspect-[5/3] w-full bg-black/30 border-b border-white/[0.06] flex items-center justify-center p-4 overflow-hidden">
        <img
          src={firstImage}
          alt={item.name}
          className="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-300"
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

      <div className="relative px-4 py-3.5 border-t border-white/[0.06] bg-black/30 flex items-center justify-between gap-3">
        <div className="min-w-0 truncate"><Coin value={item.price} size="lg" /></div>
        <div className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 transition-all duration-200 group-hover:bg-gradient-accent group-hover:border-white group-hover:shadow-glow-accent-sm group-hover:translate-x-0.5">
          <FiArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-accent-fg transition-colors" />
        </div>
      </div>
    </motion.button>
  );
}
