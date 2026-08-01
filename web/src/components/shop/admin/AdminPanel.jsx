
import { useFadePresence } from '../../../lib/fade.js';
import { useEscapeClose } from '../../../lib/escape.js';
import { useModalLayer } from '../../../lib/layers.js';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { FiGrid, FiTool, FiUsers, FiX, FiShield } from 'react-icons/fi';
import AdminCenterTab   from './AdminCenterTab.jsx';
import CreatorCenterTab from './CreatorCenterTab.jsx';
import PlayersTab       from './PlayersTab.jsx';

const TABS = [
  { id: 'admin',   icon: FiGrid,  label: 'Admin Center' },
  { id: 'creator', icon: FiTool,  label: 'Creator Center' },
  { id: 'players', icon: FiUsers, label: 'Player Management' },
];

export default function AdminPanel({ open, onClose }) {
  const [tab, setTab] = useState('admin');

  useEscapeClose(open, onClose);
  const { isTop } = useModalLayer(open);

  const mounted = useFadePresence(open, 100);
  if (!mounted) return null;

  return createPortal(
    (
        <div
          className={`fixed inset-0 bg-black/70 flex items-center justify-center z-40 ${open ? 'nexdev-fade-in' : 'nexdev-fade-out'}`}
          style={{ opacity: isTop ? 1 : 0, pointerEvents: isTop && open ? 'auto' : 'none' }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <div
            className="ox-panel w-[1240px] h-[800px] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#2c2e33] bg-[#141517] rounded-t-[12px] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-ox bg-white border border-white flex items-center justify-center">
                  <FiShield className="w-5 h-5 text-accent-fg" />
                </div>
                <div>
                  <h2 className="text-[19px] font-bold text-white leading-tight">Admin Panel</h2>
                  <p className="text-[13px] text-zinc-400 mt-1 font-medium">Manage packages, players, and theme</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-11 h-11 rounded-ox border border-[#2c2e33] bg-[#25262b] hover:bg-[#2c2e33] hover:border-[#5c5f66] flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-4 border-b border-[#2c2e33] shrink-0">
              {/* Segmented tabs — indicator slides via a deterministic CSS
                  transform so it stays still under the resolution zoom. */}
              <div className="relative flex h-12 rounded-ox bg-[#1a1b1e] border border-[#2c2e33] p-1">
                <span
                  className="absolute top-1 bottom-1 left-1 rounded-[6px] bg-white transition-transform duration-200 ease-out"
                  style={{
                    width: `calc((100% - 8px) / ${TABS.length})`,
                    transform: `translateX(${Math.max(0, TABS.findIndex((x) => x.id === tab)) * 100}%)`,
                  }}
                />
                {TABS.map((T) => {
                  const Icon = T.icon;
                  const active = tab === T.id;
                  return (
                    <button
                      key={T.id}
                      onClick={() => setTab(T.id)}
                      className={`relative z-10 flex-1 flex items-center justify-center gap-2 px-3.5 rounded-[6px] text-[14px] font-semibold leading-none transition-colors ${
                        active ? 'text-accent-fg' : 'text-[#909296] hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {T.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {/* key remount + CSS fade-in = the tab transition, without
                  framer-motion's per-frame JS cost */}
              <div key={tab} className="nexdev-fade-in">
                {tab === 'admin'   && <AdminCenterTab />}
                {tab === 'creator' && <CreatorCenterTab />}
                {tab === 'players' && <PlayersTab />}
              </div>
            </div>
          </div>
        </div>
    ),
    document.body
  );
}
