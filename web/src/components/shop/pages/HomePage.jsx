// nex_donatorsystem :: src/components/shop/pages/HomePage.jsx — NEX Development | wreckzy

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiHome, FiGrid, FiTruck, FiPackage, FiCrosshair, FiTool } from 'react-icons/fi';
import { useApp, useT } from '../../../state/AppContext.jsx';
import PageHeader from '../PageHeader.jsx';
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

  const allTabs = useMemo(() => {
    return [
      ...BUILTIN_CATEGORIES,
      ...customCats.map((c) => ({ id: 'custom_' + c.id, icon: FiGrid, label: c.name, customId: c.id })),
    ];
  }, [customCats]);

  const filteredItems = useMemo(() => {
    let list = state.items || [];
    const tab = allTabs.find((t) => t.id === activeCat);
    if (tab && !tab.isAll) {
      if (tab.customId) {
        list = list.filter((i) => i.customCategory === tab.customId);
      } else if (tab.type) {
        list = list.filter((i) => i.category === tab.type && !i.customCategory);
      }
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
    <div className="flex flex-col h-full overflow-hidden">
      <PageHeader
        icon={FiHome}
        title={t('ui_browse_items', 'Browse Items')}
        subtitle={t('ui_explore_items', 'Explore all available items.')}
        right={
          <div className="flex items-center gap-2.5 h-9 px-3 rounded-ox bg-white/[0.04] border border-white/10 w-[300px]">
            <FiSearch className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('ui_search_placeholder', 'Search item here ...')}
              className="bg-transparent outline-none text-[13px] text-white placeholder-zinc-500 w-full"
            />
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="px-7 py-6 flex flex-col gap-6">
          <DealBanner onBuy={() => onSelectDeal(state.deals && state.deals[0])} />

          <div className="flex flex-wrap items-center gap-2">
            {allTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeCat === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCat(tab.id)}
                  className={`inline-flex items-center gap-2 h-9 px-4 rounded-ox-sm text-[13px] font-semibold transition-colors ${
                    active
                      ? 'bg-white text-black border border-white'
                      : 'bg-white/[0.04] text-zinc-300 border border-white/10 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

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
    </div>
  );
}
