
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiGrid, FiTruck, FiPackage, FiCrosshair, FiTool } from 'react-icons/fi';
import { useApp, useT } from '../../../state/AppContext.jsx';
import ItemCard from '../ItemCard.jsx';
import DealBanner from '../DealBanner.jsx';
import { EmptyState } from '../../ui/Primitives.jsx';

const BUILTIN_CATEGORIES = [
  { id: 'all',     icon: FiGrid,      label: 'All',      type: null,       isAll: true },
  { id: 'vehicle', icon: FiTruck,     label: 'Vehicles', type: 'vehicle' },
  { id: 'item',    icon: FiPackage,   label: 'Items',    type: 'item' },
  { id: 'weapon',  icon: FiCrosshair, label: 'Weapons',  type: 'weapon' },
  { id: 'tool',    icon: FiTool,      label: 'Tools',    type: 'tool' },
];

export default function HomePage({ onSelectItem, onSelectDeal }) {
  const { state } = useApp();
  const t = useT();
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');

  const customCats = useMemo(() => (state.categories || []).filter((c) => !c.type), [state.categories]);

  const allTabs = useMemo(() => [
    ...BUILTIN_CATEGORIES,
    ...customCats.map((c) => ({ id: 'custom_' + c.id, icon: FiGrid, label: c.name, customId: c.id })),
  ], [customCats]);

  const filteredItems = useMemo(() => {
    let list = state.items || [];
    const tab = allTabs.find((x) => x.id === activeCat);
    if (tab && !tab.isAll) {
      if (tab.customId)  list = list.filter((i) => i.customCategory === tab.customId);
      else if (tab.type) list = list.filter((i) => i.category === tab.type && !i.customCategory);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((i) =>
        (i.name || '').toLowerCase().includes(q) ||
        (i.description || '').toLowerCase().includes(q) ||
        (i.tags || []).some((tg) => (tg || '').toLowerCase().includes(q))
      );
    }
    return list;
  }, [state.items, allTabs, activeCat, search]);

  return (
    <div className="flex flex-col gap-6 h-full min-h-0">
      <DealBanner
        onBuy={() => onSelectDeal(state.deals && state.deals[0])}
        onSelectItem={onSelectItem}
      />

      <div className="flex items-end justify-between gap-4 shrink-0">
        <div className="flex flex-col gap-1.5 min-w-0">
          <h2 className="text-[20px] font-semibold text-white leading-tight tracking-[0.4px] flex items-center gap-2.5">
            <span className="w-1.5 h-5 rounded-full bg-gradient-accent shadow-[0_0_10px_rgb(var(--nex-accent-rgb)/0.6)]" />
            {t('ui_browse_items', 'Browse Items')}
          </h2>
          <p className="text-[13px] text-zinc-400">
            {t('ui_explore_items', 'Explore all available items.')}
          </p>
        </div>

        <div className="group flex items-center gap-2.5 h-11 px-4 w-[400px] rounded-full bg-white/[0.04] border border-white/15 shrink-0 transition-all duration-200 focus-within:border-white/40 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_0_3px_rgb(var(--nex-accent-rgb)/0.10)]">
          <FiSearch className="w-4 h-4 text-zinc-400 shrink-0 group-focus-within:text-white transition-colors" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('ui_search_placeholder', 'Search item here ...')}
            className="bg-transparent outline-none text-[14px] text-white placeholder-zinc-500 w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {allTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeCat === tab.id;
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveCat(tab.id)}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-[13px] font-semibold border transition-all duration-150 ease-out-expo ${
                active
                  ? 'bg-gradient-accent text-accent-fg border-white shadow-glow-accent'
                  : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/[0.10] hover:text-white hover:border-white/25'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* The scrollport is inflated by the panel's full 24px gutter
          (-m-6 + p-6) so card hover glows, the -4px lift and the 3D tilt
          all have room to render instead of getting a hard clip line.
          Content position is unchanged — margin and padding cancel out. */}
      <div className="flex-1 overflow-y-auto scrollbar-hide min-h-0 -m-6 p-6">
        {filteredItems.length === 0 ? (
          <EmptyState icon={FiPackage} title="No items found" hint={search ? 'Try a different search term.' : 'This category is empty.'} />
        ) : (
          <motion.div
            layout
            className="grid gap-4"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
          >
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} onClick={() => onSelectItem(item)} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
