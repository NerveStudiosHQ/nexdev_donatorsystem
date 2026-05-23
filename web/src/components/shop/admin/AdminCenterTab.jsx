// nex_donatorsystem :: src/components/shop/admin/AdminCenterTab.jsx — NEX Development | wreckzy

import { useEffect, useState } from 'react';
import { FiPackage, FiShoppingCart, FiTrendingUp, FiUsers, FiRefreshCw } from 'react-icons/fi';
import { StatCard, SectionTitle, EmptyState, Coin } from '../../ui/Primitives.jsx';
import { useApp, useT } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

function timeAgo(date) {
  if (!date) return '';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (diff < 60) return diff + 's ago';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return Math.floor(diff / 86400) + 'd ago';
}

export default function AdminCenterTab() {
  const { state } = useApp();
  const t = useT();
  const coinIcon = state.settings?.coinIcon;
  const [stats, setStats] = useState({ totalPackages: 0, totalSales: 0, coinsSpent24h: 0, activePlayers: 0 });
  const [recent, setRecent] = useState([]);
  const [top, setTop] = useState([]);

  async function refresh() {
    const [s, r, t] = await Promise.all([
      sendToLua('getAdminStats'),
      sendToLua('getRecentTransactions'),
      sendToLua('getTopSelling'),
    ]);
    if (s) setStats(s);
    if (Array.isArray(r)) setRecent(r);
    if (Array.isArray(t)) setTop(t);
  }
  useEffect(() => { refresh(); }, []);

  return (
    <div className="flex flex-col gap-6 px-7 py-6">
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={FiPackage}      title="Total Packages"  value={stats.totalPackages.toLocaleString()}  hint="Registered" />
        <StatCard icon={FiShoppingCart} title="Total Sales"     value={stats.totalSales.toLocaleString()}     hint="All time" />
        <StatCard icon={FiTrendingUp}   title={t('ui_coins_spent_24h', '{currency} Spent (24h)')} value={stats.coinsSpent24h.toLocaleString()}  hint="Last day" />
        <StatCard icon={FiUsers}        title="Active Players"  value={stats.activePlayers.toLocaleString()}  hint="Online now" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="ox-card p-5 min-h-[320px] flex flex-col">
          <SectionTitle right={<button onClick={refresh} className="text-zinc-400 hover:text-white transition-colors" aria-label="Refresh"><FiRefreshCw className="w-3.5 h-3.5" /></button>}>
            Recent Transactions
          </SectionTitle>
          {recent.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState icon={FiShoppingCart} title="No transactions yet" />
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto scrollbar-hide">
              {recent.map((tx, i) => (
                <div key={i} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-ox-sm bg-white/[0.02] border border-white/[0.04]">
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] text-white font-semibold truncate">{tx.itemId}</div>
                    <div className="text-[11px] text-zinc-500 truncate mt-0.5">{(tx.identifier || '').substring(0, 22)}… · {timeAgo(tx.date)}</div>
                  </div>
                  <Coin value={tx.price} size="sm" icon={coinIcon} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ox-card p-5 min-h-[320px] flex flex-col">
          <SectionTitle right={<button onClick={refresh} className="text-zinc-400 hover:text-white transition-colors" aria-label="Refresh"><FiRefreshCw className="w-3.5 h-3.5" /></button>}>
            Top Selling Items
          </SectionTitle>
          {top.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState icon={FiTrendingUp} title="No sales data yet" />
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto scrollbar-hide">
              {top.map((item, i) => (
                <div key={item.id} className="flex items-center gap-3 px-3 py-2.5 rounded-ox-sm bg-white/[0.02] border border-white/[0.04]">
                  <div className="w-8 h-8 rounded-ox-sm bg-white/[0.08] border border-white/10 flex items-center justify-center text-[12px] font-bold text-white font-mono tabular-nums shrink-0">{i + 1}</div>
                  <div className="text-[13px] font-semibold text-white truncate flex-1">{item.name}</div>
                  <div className="text-[12px] font-mono font-semibold text-zinc-300 tabular-nums shrink-0">{item.sales} sales</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
