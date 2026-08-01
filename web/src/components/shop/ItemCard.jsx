
import { FiTruck, FiPackage, FiCrosshair, FiTool, FiZap, FiArrowRight } from 'react-icons/fi';
import { Coin } from '../ui/Primitives.jsx';
import { useItemImagePath } from '../../state/AppContext.jsx';
import { resolveItemImage, handleItemImageError, sizeImageToNative } from '../../lib/itemImage';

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

  return (
    <button
      type="button"
      onClick={onClick}
      className="ox-card nexdev-card-interactive group relative w-full overflow-hidden text-left p-0"
    >
      {/* Buttons are unreliable flex containers in CEF — when the grid
          stretches the card, children may not follow and the card base
          colour shows through as a strip. An inner div does the layout
          and hard-fills the button instead. */}
      <div className="flex flex-col w-full h-full">
      {/* Image area — fixed ratio, the info block below never overlaps it */}
      <div className="relative w-full aspect-[4/3] shrink-0 bg-[#141517] border-b border-[#2c2e33] p-4 flex items-center justify-center">
        {/* Images render at native pixel size (zoom-compensated) capped to
            the box — small inventory icons stay crisp, large sources
            (vehicle previews, custom URLs) shrink to fit. */}
        <img
          src={firstImage}
          alt={item.name}
          className="object-contain max-w-full max-h-full"
          onLoad={sizeImageToNative}
          onError={handleItemImageError}
          draggable={false}
        />

        {item.trending && (
          <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-ox-sm bg-white border border-white">
            <FiZap className="w-3 h-3 text-accent-fg" />
            <span className="text-[12px] font-bold text-accent-fg">Trending</span>
          </div>
        )}

        <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2 py-1 rounded-ox-sm bg-black/50 border border-white/10 text-white/80">
          <CatIcon className="w-3 h-3" />
          <span className="text-[12px] font-semibold capitalize leading-none">{item.category}</span>
        </div>
      </div>

      {/* Info block — sized by its content; the price row pins to the
          bottom so cards in the same grid row stay aligned */}
      <div className="flex-1 bg-[#1a1b1e] p-3.5 flex flex-col gap-2">
        <div className="text-[15px] font-bold text-white truncate">{item.name}</div>

        {item.description && (
          <p className="text-[13px] text-zinc-400 line-clamp-2 leading-snug">{item.description}</p>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="px-2 py-0.5 rounded-ox-sm text-[12px] font-semibold text-zinc-300 bg-[#25262b] border border-[#373a40]">{tag}</span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 mt-auto pt-1">
          <div className="min-w-0 truncate"><Coin value={item.price} size="md" /></div>
          <div className="w-9 h-9 rounded-full bg-[#25262b] border border-[#2c2e33] flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-white group-hover:border-white">
            <FiArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-accent-fg transition-colors" />
          </div>
        </div>
      </div>
      </div>
    </button>
  );
}
