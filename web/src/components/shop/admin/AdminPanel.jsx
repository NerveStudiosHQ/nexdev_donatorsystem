// nex_donatorsystem :: src/components/shop/admin/AdminPanel.jsx — NEX Development | wreckzy

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { FiGrid, FiTool, FiUsers, FiSliders, FiX, FiShield } from 'react-icons/fi';
import AdminCenterTab   from './AdminCenterTab.jsx';
import CreatorCenterTab from './CreatorCenterTab.jsx';
import PlayersTab       from './PlayersTab.jsx';
import CustomizeTab     from './CustomizeTab.jsx';

const TABS = [
  { id: 'admin',     icon: FiGrid,    label: 'Admin Center' },
  { id: 'creator',   icon: FiTool,    label: 'Creator Center' },
  { id: 'players',   icon: FiUsers,   label: 'Player Management' },
  { id: 'customize', icon: FiSliders, label: 'Customize UI' },
];

export default function AdminPanel({ open, onClose }) {
  const [tab, setTab] = useState('admin');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 bg-black/70 flex items-center justify-center z-40"
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="ox-panel w-[1240px] h-[800px] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-5 flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-ox bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
                  <FiShield className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-[20px] font-bold text-white leading-tight">Admin Panel</h2>
                  <p className="text-[13px] text-zinc-400 mt-0.5">Manage packages, players, and theme</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-ox border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] hover:border-white/20 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-4 flex items-center gap-2 border-b border-white/[0.06] shrink-0">
              {TABS.map((T) => {
                const Icon = T.icon;
                const active = tab === T.id;
                return (
                  <button
                    key={T.id}
                    onClick={() => setTab(T.id)}
                    className={`inline-flex items-center gap-2 h-9 px-4 rounded-ox-sm text-[13px] font-semibold border transition-colors ${
                      active
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {T.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-hide">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {tab === 'admin' && <AdminCenterTab />}
                  {tab === 'creator' && <CreatorCenterTab />}
                  {tab === 'players' && <PlayersTab />}
                  {tab === 'customize' && <CustomizeTab />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
