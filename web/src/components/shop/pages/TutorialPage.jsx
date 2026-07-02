//
// Step rail (left) + active step content (right), mirroring the
// reference layout.

import { useState } from 'react';
import { FiBookOpen, FiShoppingCart, FiGift, FiUsers, FiExternalLink } from 'react-icons/fi';
import { useT, useStoreUrl } from '../../../state/AppContext.jsx';
import { sendToLua, openExternalUrl } from '../../../lib/nui';

const STEPS = [
  {
    id: 'step-1',
    icon: FiShoppingCart,
    labelKey: 'ui_step_1',
    labelFallback: 'Step 1',
    titleKey: 'ui_step_1_action',
    titleFallback: 'Purchase a {currency} package',
    bodyKey: 'ui_step_1_body',
    bodyFallback: "Open your server's Tebex store, choose a {currency} package, complete checkout. Tebex emails you a transaction id that starts with `tbx-`.",
    showStoreBtn: true,
  },
  {
    id: 'step-2',
    icon: FiGift,
    labelKey: 'ui_step_2',
    labelFallback: 'Step 2',
    titleKey: 'ui_step_2_action',
    titleFallback: 'Redeem {currency} to your wallet',
    bodyKey: 'ui_tutorial_step_2',
    bodyFallback: 'Once you have the TBX ID, click Redeem in the top bar and paste the TBX ID in the redeem box.',
  },
  {
    id: 'step-3',
    icon: FiUsers,
    labelKey: 'ui_step_3',
    labelFallback: 'Step 3',
    titleKey: 'ui_step_3_title',
    titleFallback: 'Step 3 - How to Gift',
    bodyKey: 'ui_tutorial_step_3',
    bodyFallback: 'Optionally, if you want to gift it to someone, press "Gift Someone". They must be online to do this. Put their server ID and then paste the TBX ID and they will receive the {currency}.',
  },
];

export default function TutorialPage() {
  const t = useT();
  const storeUrl = useStoreUrl();
  const [active, setActive] = useState('step-1');
  const step = STEPS.find((s) => s.id === active) || STEPS[0];
  const Icon = step.icon;

  return (
    <div className="flex flex-col gap-5 h-full min-h-0">
      <div className="flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <FiBookOpen className="w-5 h-5 text-white" />
          <h2 className="text-[20px] font-semibold text-white leading-tight tracking-[0.4px]">
            {t('ui_tutorial', 'Tutorial')}
          </h2>
        </div>
        <p className="text-[13px] text-zinc-400">
          {t('ui_tutorial_desc', 'This section will show you all the required knowledge on how to use this system')}
        </p>
      </div>

      <div className="flex items-stretch gap-5 flex-1 w-full min-h-0">
        {/* Fixed 3-step rail — no scroll container, it was clipping the
            active step's glow at the rail edges. */}
        <nav className="flex flex-col w-[250px] gap-2 shrink-0">
          {STEPS.map((s) => {
            const isActive = s.id === active;
            return (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`flex items-center gap-3 px-4 h-12 rounded-full text-[14px] font-medium border transition-colors text-left ${
                  isActive
                    ? 'bg-gradient-accent text-accent-fg border-white shadow-glow-accent'
                    : 'bg-white/[0.04] text-white border-white/10 hover:bg-white/[0.10] hover:border-white/20'
                }`}
              >
                <s.icon className="w-4 h-4 shrink-0" />
                <span>{t(s.labelKey, s.labelFallback)}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex-1 min-w-0 bg-white/[0.04] border border-white/10 rounded-[20px] p-6 overflow-y-auto scrollbar-hide">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-ox bg-white/[0.06] border border-white/15 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-[18px] font-bold text-white leading-tight">
              {t(step.titleKey, step.titleFallback)}
            </h3>
          </div>

          <p className="text-[14px] text-zinc-300 leading-relaxed mb-4">
            {t(step.bodyKey, step.bodyFallback)}
          </p>

          {step.showStoreBtn && storeUrl && (
            <button
              onClick={async () => {
                // Lua just validates and returns the configured URL; the shop
                // stays open — FiveM's confirmation overlay sits above the NUI.
                const res = await sendToLua('openStore');
                if (res && res.ok === false) return;
                openExternalUrl((res && res.url) || storeUrl);
              }}
              className="ox-btn-primary h-10 px-5 rounded-full text-[13px]"
            >
              <FiExternalLink className="w-3.5 h-3.5" />
              Open Tebex Store
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
