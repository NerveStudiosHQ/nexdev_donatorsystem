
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

      <div className="flex items-end justify-between gap-4 shrink-0 pb-4 border-b border-[#2c2e33]">
        <div className="min-w-0">
          <h2 className="text-[19px] font-semibold text-white leading-tight">
            {t('ui_browse_items', 'Browse Items')}
          </h2>
          <p className="text-[14px] text-zinc-400 mt-1">
            {t('ui_explore_items', 'Explore all available items.')}
          </p>
        </div>

        <div className="relative w-[360px] shrink-0">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('ui_search_placeholder', 'Search item here ...')}
            className="ox-input pl-11"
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
              className={`inline-flex items-center gap-2 h-10 px-3.5 rounded-ox text-[14px] font-semibold border transition-colors duration-150 ${
                active
                  ? 'bg-white text-accent-fg border-white'
                  : 'bg-[#25262b] text-[#c1c2c5] border-[#373a40] hover:bg-[#2c2e33] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide min-h-0">
        {filteredItems.length === 0 ? (
          <EmptyState icon={FiPackage} title="No items found" hint={search ? 'Try a different search term.' : 'This category is empty.'} />
        ) : (
          <motion.div
            layout
            className="grid gap-4"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}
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
