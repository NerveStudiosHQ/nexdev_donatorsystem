//
// Step rail (left) + active step content (right). Each step is a full
// guide: intro, numbered walkthrough, info cards and a tip box — all
// strings run through t() so locales can override every line.

import { useState } from 'react';
import {
  FiBookOpen, FiShoppingCart, FiGift, FiUsers, FiExternalLink,
  FiShoppingBag, FiPlay, FiInfo, FiMail, FiHash, FiKey, FiEye,
  FiTruck, FiPackage, FiCrosshair, FiZap, FiClock, FiSearch,
} from 'react-icons/fi';
import { useT, useStoreUrl } from '../../../state/AppContext.jsx';
import { sendToLua, openExternalUrl } from '../../../lib/nui';

const STEPS = [
  {
    id: 'step-1',
    icon: FiShoppingCart,
    label: ['ui_tut1_label', 'Buy {currency}'],
    title: ['ui_step_1_action', 'Purchase a {currency} package'],
    intro: ['ui_tut1_intro', '{currency} are the wallet currency of the {shop}. You buy them once from the official store, redeem them in-game, and spend them on anything in the shop whenever you like — they stay in your wallet until you use them.'],
    howto: [
      [['ui_tut1_s1t', 'Open the store'],   ['ui_tut1_s1b', 'Click "Open Tebex Store" below — the link also appears at the bottom of the Redeem window.']],
      [['ui_tut1_s2t', 'Pick a package'],   ['ui_tut1_s2b', 'Choose how many {currency} you want. Bigger packages usually give a better rate.']],
      [['ui_tut1_s3t', 'Complete checkout'], ['ui_tut1_s3b', 'Payment is handled entirely by Tebex with all its supported payment methods — the server never sees your payment details.']],
      [['ui_tut1_s4t', 'Save your transaction ID'], ['ui_tut1_s4b', 'Tebex emails you a receipt with a transaction ID. That ID is your redeem key for the next step.']],
    ],
    cards: [
      { icon: FiHash, title: ['ui_tut1_c1t', 'Key format'], body: ['ui_tut1_c1b', 'Redeem keys look like tbx-1a2b3c4d5e6f-789012 — always starting with "tbx-".'] },
      { icon: FiMail, title: ['ui_tut1_c2t', "Can't find your key?"], body: ['ui_tut1_c2b', 'Check the email receipt from Tebex (spam folder too). The ID is also shown on the checkout confirmation page.'] },
    ],
    tip: ['ui_tut1_tip', 'Buying a package does not change your in-game balance by itself — the {currency} land in your wallet when you redeem the key in-game.'],
    showStoreBtn: true,
  },
  {
    id: 'step-2',
    icon: FiKey,
    label: ['ui_tut2_label', 'Redeem'],
    title: ['ui_step_2_action', 'Redeem {currency} to your wallet'],
    intro: ['ui_tut2_intro', 'Once you have your tbx- key, redeeming takes about ten seconds and your balance updates instantly.'],
    howto: [
      [['ui_tut2_s1t', 'Open the Redeem window'], ['ui_tut2_s1b', 'Click the Redeem button in the top bar of the shop.']],
      [['ui_tut2_s2t', 'Stay on "Redeem Yourself"'], ['ui_tut2_s2b', 'That tab credits the {currency} to your own wallet.']],
      [['ui_tut2_s3t', 'Paste your key'], ['ui_tut2_s3b', 'Paste the full tbx- transaction ID into the key field — no spaces before or after.']],
      [['ui_tut2_s4t', 'Confirm'], ['ui_tut2_s4b', 'Your new balance shows immediately in the top-right of the shop, next to your name.']],
    ],
    cards: [
      { icon: FiZap,  title: ['ui_tut2_c1t', 'One-time use'], body: ['ui_tut2_c1b', 'Every key can be redeemed exactly once. After that it is locked to the account that used it.'] },
      { icon: FiEye,  title: ['ui_tut2_c2t', 'Watch your balance'], body: ['ui_tut2_c2b', 'Your wallet is always visible in the top bar — in the account chip on the right, and in every purchase window.'] },
    ],
    tip: ['ui_tut2_tip', 'Key rejected as invalid or already used? Contact the server staff and include your tbx- ID — they can look the transaction up.'],
  },
  {
    id: 'step-3',
    icon: FiUsers,
    label: ['ui_tut3_label', 'Gift'],
    title: ['ui_step_3_title', 'Gift {currency} to a friend'],
    intro: ['ui_tut3_intro', 'Any unredeemed key can be gifted instead — the whole package goes to another player’s wallet rather than yours.'],
    howto: [
      [['ui_tut3_s1t', 'Open the Redeem window'], ['ui_tut3_s1b', 'Same Redeem button in the top bar.']],
      [['ui_tut3_s2t', 'Switch to "Gift Someone"'], ['ui_tut3_s2b', 'The second tab at the top of the window.']],
      [['ui_tut3_s3t', 'Enter their server ID'], ['ui_tut3_s3b', 'The number next to their name on the scoreboard. The player must be online on this server right now.']],
      [['ui_tut3_s4t', 'Paste the key and confirm'], ['ui_tut3_s4b', 'The full package is credited to their wallet instantly — they will see it in their top bar.']],
    ],
    cards: [
      { icon: FiUsers, title: ['ui_tut3_c1t', 'Online only'], body: ['ui_tut3_c1b', 'Gifting needs the receiver connected to the server — if they are offline the redeem is refused and your key stays valid.'] },
      { icon: FiGift,  title: ['ui_tut3_c2t', 'All or nothing'], body: ['ui_tut3_c2b', 'A key cannot be split — the entire {currency} amount goes to one wallet.'] },
    ],
    tip: ['ui_tut3_tip', 'Double-check the server ID before confirming — a gift sent to the wrong player cannot be reversed by you (staff may be able to help).'],
  },
  {
    id: 'step-4',
    icon: FiShoppingBag,
    label: ['ui_tut4_label', 'Spend'],
    title: ['ui_tut4_title', 'Spend {currency} in the shop'],
    intro: ['ui_tut4_intro', 'Everything on the Home page is bought with {currency}. Find a package, check the details, confirm — delivery is instant and automatic.'],
    howto: [
      [['ui_tut4_s1t', 'Browse or search'], ['ui_tut4_s1b', 'Filter by category (Vehicles, Items, Weapons, Tools) or type in the search box — it matches names, descriptions and tags.']],
      [['ui_tut4_s2t', 'Open a package'], ['ui_tut4_s2b', 'Click any card to see the full description, pictures, tags and price.']],
      [['ui_tut4_s3t', 'Check the price'], ['ui_tut4_s3b', 'Your current balance is shown in the same window — if you can’t afford it, the confirm button stays disabled.']],
      [['ui_tut4_s4t', 'Confirm the purchase'], ['ui_tut4_s4b', 'The {currency} are deducted and your goods are delivered on the spot.']],
    ],
    cards: [
      { icon: FiTruck,     title: ['ui_tut4_c1t', 'Vehicles'], body: ['ui_tut4_c1b', 'Registered to your garage with a fresh plate, in brand-new condition. Collect it like any other owned vehicle.'] },
      { icon: FiPackage,   title: ['ui_tut4_c2t', 'Items & tools'], body: ['ui_tut4_c2b', 'Added straight into your inventory, including the full stack count listed on the package.'] },
      { icon: FiCrosshair, title: ['ui_tut4_c3t', 'Weapons'], body: ['ui_tut4_c3b', 'Placed in your inventory ready to equip.'] },
      { icon: FiZap,       title: ['ui_tut4_c4t', 'Deal bundles'], body: ['ui_tut4_c4b', 'Buying a deal delivers every item in the bundle at once, at the discounted bundle price.'] },
    ],
    tip: ['ui_tut4_tip', 'Make sure you have some inventory space free before buying item packs — a full inventory can block the delivery.'],
  },
  {
    id: 'step-5',
    icon: FiPlay,
    label: ['ui_tut5_label', 'Test Drive & Deals'],
    title: ['ui_tut5_title', 'Test drives, deals & trending'],
    intro: ['ui_tut5_intro', 'Not sure about a car? Take it for a free spin first. And keep an eye on the banner at the top of the shop — limited deals and trending picks rotate through it.'],
    howto: [
      [['ui_tut5_s1t', 'Open any vehicle package'], ['ui_tut5_s1b', 'Every vehicle’s purchase window has a Test Drive button next to the price.']],
      [['ui_tut5_s2t', 'Start the drive'], ['ui_tut5_s2b', 'You are placed in the car with a countdown timer on screen.']],
      [['ui_tut5_s3t', 'Drive it like you mean it'], ['ui_tut5_s3b', 'Roughly two minutes to feel the speed and handling — completely free.']],
      [['ui_tut5_s4t', 'Automatic return'], ['ui_tut5_s4b', 'When the timer runs out the car despawns and you are returned — nothing to clean up, nothing charged.']],
    ],
    cards: [
      { icon: FiClock,  title: ['ui_tut5_c1t', 'Limited deals'], body: ['ui_tut5_c1b', 'The banner shows the active bundle with a live countdown — when it hits zero, the deal price is gone.'] },
      { icon: FiZap,    title: ['ui_tut5_c2t', 'Trending'], body: ['ui_tut5_c2b', 'Packages with the white Trending badge are the most popular picks on the server right now.'] },
      { icon: FiSearch, title: ['ui_tut5_c3t', 'Tags'], body: ['ui_tut5_c3b', 'The small labels on each card (fast, armored, jdm, …) are searchable — type a tag to find everything like it.'] },
    ],
    tip: ['ui_tut5_tip', 'Test drives cost nothing and you can take as many as you want — try before you buy, every time.'],
  },
];

export default function TutorialPage() {
  const t = useT();
  const storeUrl = useStoreUrl();
  const [active, setActive] = useState('step-1');
  const step = STEPS.find((s) => s.id === active) || STEPS[0];
  const stepIdx = STEPS.indexOf(step);
  const Icon = step.icon;

  return (
    <div className="flex flex-col gap-5 h-full min-h-0">
      <div className="flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <FiBookOpen className="w-5 h-5 text-white" />
          <h2 className="text-[22px] font-semibold text-white leading-tight">
            {t('ui_tutorial', 'Tutorial')}
          </h2>
        </div>
        <p className="text-[14px] text-zinc-400">
          {t('ui_tutorial_desc', 'This section will show you all the required knowledge on how to use this system')}
        </p>
      </div>

      <div className="flex items-stretch gap-5 flex-1 w-full min-h-0">
        {/* Step rail */}
        <nav className="flex flex-col w-[250px] gap-2 shrink-0">
          {STEPS.map((s, i) => {
            const isActive = s.id === active;
            return (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`flex items-center gap-3 px-4 h-12 rounded-full text-[15px] font-medium border transition-colors text-left ${
                  isActive
                    ? 'bg-white text-accent-fg border-white'
                    : 'bg-[#25262b] text-white border-[#2c2e33] hover:bg-[#2c2e33] hover:border-[#5c5f66]'
                }`}
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${
                  isActive ? 'bg-accent-fg/10 text-accent-fg' : 'bg-[#373a40] text-white'
                }`}>{i + 1}</span>
                <span className="truncate">{t(s.label[0], s.label[1])}</span>
              </button>
            );
          })}
        </nav>

        {/* Step content */}
        <div className="flex-1 min-w-0 bg-[#25262b] border border-[#2c2e33] rounded-[20px] p-6 overflow-y-auto scrollbar-hide">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-ox bg-[#1a1b1e] border border-[#373a40] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] text-zinc-500 font-semibold">
                {t('ui_tut_step_n', 'Step %s of %s', String(stepIdx + 1), String(STEPS.length))}
              </div>
              <h3 className="text-[19px] font-bold text-white leading-tight">
                {t(step.title[0], step.title[1])}
              </h3>
            </div>
          </div>

          <p className="text-[15px] text-zinc-300 leading-relaxed mb-5">
            {t(step.intro[0], step.intro[1])}
          </p>

          <div className="grid grid-cols-[1.15fr_1fr] gap-5 items-start">
            {/* Numbered walkthrough */}
            <div className="flex flex-col gap-1">
              <div className="text-[14px] font-semibold text-white mb-2">
                {t('ui_tut_how', 'How it works')}
              </div>
              <div className="flex flex-col">
                {step.howto.map(([title, body], i) => (
                  <div key={i} className="flex gap-3.5 relative pb-4 last:pb-0">
                    {i < step.howto.length - 1 && (
                      <span className="absolute left-[13px] top-8 bottom-0 w-px bg-[#373a40]" />
                    )}
                    <span className="w-7 h-7 rounded-full bg-[#373a40] text-white text-[13px] font-bold flex items-center justify-center shrink-0 relative z-10">
                      {i + 1}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <div className="text-[14px] font-semibold text-white">{t(title[0], title[1])}</div>
                      <p className="text-[13px] text-zinc-400 leading-relaxed mt-0.5">{t(body[0], body[1])}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Info cards */}
            <div className="flex flex-col gap-3">
              <div className="text-[14px] font-semibold text-white mb-[-4px]">
                {t('ui_tut_good_to_know', 'Good to know')}
              </div>
              {step.cards.map((c, i) => {
                const CIcon = c.icon;
                return (
                  <div key={i} className="bg-[#1a1b1e] border border-[#2c2e33] rounded-ox p-3.5 flex gap-3">
                    <div className="w-9 h-9 rounded-ox bg-[#25262b] border border-[#373a40] flex items-center justify-center shrink-0">
                      <CIcon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-white">{t(c.title[0], c.title[1])}</div>
                      <p className="text-[13px] text-zinc-400 leading-relaxed mt-0.5">{t(c.body[0], c.body[1])}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tip */}
          {step.tip && (
            <div className="mt-5 flex items-start gap-3 bg-[#141517] border border-[#2c2e33] rounded-ox p-3.5">
              <FiInfo className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
              <p className="text-[13px] text-zinc-300 leading-relaxed">{t(step.tip[0], step.tip[1])}</p>
            </div>
          )}

          {step.showStoreBtn && storeUrl && (
            <button
              onClick={async () => {
                // Lua just validates and returns the configured URL; the shop
                // stays open — FiveM's confirmation overlay sits above the NUI.
                const res = await sendToLua('openStore');
                if (res && res.ok === false) return;
                openExternalUrl((res && res.url) || storeUrl);
              }}
              className="ox-btn-primary h-11 px-5 rounded-full text-[14px] mt-5"
            >
              <FiExternalLink className="w-3.5 h-3.5" />
              {t('ui_open_store', 'Open Tebex Store')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
