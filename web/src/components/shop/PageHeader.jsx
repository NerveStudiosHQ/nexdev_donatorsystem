// nex_donatorsystem :: src/components/shop/PageHeader.jsx — NEX Development | wreckzy

import { FiX } from 'react-icons/fi';
import { sendToLua } from '../../lib/nui';

export default function PageHeader({ icon: Icon, title, subtitle, right }) {
  return (
    <div className="px-7 py-5 flex items-center justify-between border-b border-white/10 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <div className="w-10 h-10 rounded-ox bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-white" />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-[20px] font-bold text-white leading-tight truncate">{title}</h2>
          {subtitle && <p className="text-[13px] text-zinc-400 mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        {right}
        <button
          onClick={() => sendToLua('close')}
          className="w-9 h-9 rounded-ox border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] hover:border-white/20 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
          aria-label="Close"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
