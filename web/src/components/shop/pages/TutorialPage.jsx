// nex_donatorsystem :: src/components/shop/pages/TutorialPage.jsx — NEX Development | wreckzy

import { FiBookOpen, FiShoppingCart, FiGift, FiUsers, FiExternalLink } from 'react-icons/fi';
import { useT, useStoreUrl } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';
import PageHeader from '../PageHeader.jsx';

function Step({ index, icon: Icon, title, body, action, last }) {
  return (
    <div className="ox-card p-6 flex gap-5">
      <div className="shrink-0 flex flex-col items-center">
        <div className="w-11 h-11 rounded-ox bg-white text-black flex items-center justify-center font-bold text-[16px]">
          {index}
        </div>
        {!last && <div className="w-px flex-1 bg-white/10 mt-3" />}
      </div>
      <div className="min-w-0 flex-1 py-1">
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-4 h-4 text-zinc-300" />
          <h3 className="text-[15px] font-bold text-white leading-tight">{title}</h3>
        </div>
        <p className="text-[13px] text-zinc-400 leading-relaxed">{body}</p>
        {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  );
}

export default function TutorialPage() {
  const t = useT();
  const storeUrl = useStoreUrl();

  const openStore = () => sendToLua('openStore');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PageHeader
        icon={FiBookOpen}
        title={t('ui_tutorial', 'Tutorial')}
        subtitle={t('ui_tutorial_desc', 'This section will show you all the required knowledge on how to use this system')}
      />

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="px-7 py-6 max-w-[840px] flex flex-col gap-4">
          <Step
            index={1}
            icon={FiShoppingCart}
            title={t('ui_step_1', 'Step 1') + ' — ' + t('ui_step_1_action', 'Purchase a {currency} package')}
            body={t('ui_tutorial_step_1', 'First get the TBX ID from here:') + ' ' + t('ui_step_1_body', 'Open your server\'s Tebex store, choose a {currency} package, complete checkout. Tebex emails you a transaction id that starts with `tbx-`.')}
            action={storeUrl && (
              <button
                onClick={openStore}
                className="ox-btn-primary inline-flex items-center gap-2 h-10 px-5 text-[13px] font-semibold"
              >
                <FiExternalLink className="w-3.5 h-3.5" />
                Open Tebex Store
              </button>
            )}
          />
          <Step
            index={2}
            icon={FiGift}
            title={t('ui_step_2', 'Step 2') + ' — ' + t('ui_step_2_action', 'Redeem {currency} to your wallet')}
            body={t('ui_tutorial_step_2', 'Once you have the TBX ID, go to redeem and paste the TBX ID in the redeem box')}
          />
          <Step
            index={3}
            icon={FiUsers}
            last
            title={t('ui_step_3_title', 'Step 3 - How to Gift')}
            body={t('ui_tutorial_step_3', 'Optionally, if you want to gift it to someone, press "Gift to Someone". They must be online to do this. Put their server ID and then paste the TBX ID and they will receive the {currency}.')}
          />
        </div>
      </div>
    </div>
  );
}
