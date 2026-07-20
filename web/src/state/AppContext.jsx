//
// App-wide state for the coin-shop NUI.  Pulls payloads off the
// `window.postMessage` bridge and exposes a small API (state, update,
// useT, useNotify) to the rest of the React tree.

import { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { onMessage, sendToLua } from '../lib/nui';
import { applyAccent } from '../utils/theme';
import { pushEscapeLayer, popEscapeLayer } from '../lib/escape.js';

const AppContext = createContext(null);

const initialState = {
  open: false,
  items: [],
  categories: [],
  deals: [],
  coins: 0,
  playerName: 'Player',
  playerAvatar: '',
  isAdmin: false,
  dealResetHour: 0,
  locale: {},
  logo: '',

  // Admin-configurable branding (resolved from Config.ShopName / Config.CurrencyName)
  shopName: 'Donator Shop',
  currencyName: 'Coins',
  currencyIcon: '',
  itemImagePath: 'nui://ox_inventory/web/images/',
  storeUrl: '',
  accentColor: '#ffffff',

  // Test-drive HUD: { active, duration, position, startedAt }
  testDrive: { active: false, duration: 0, position: 'top', startedAt: 0 },

  toasts: [],   // [{ id, message, type }]
};

let _toastId = 0;

export function AppProvider({ children }) {
  const [state, setState] = useState(initialState);
  const updateRef = useRef();

  const update = useCallback((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);
  updateRef.current = update;

  const pushToast = useCallback((message, type = 'inform') => {
    if (!message) return;
    const id = ++_toastId;
    setState((s) => ({ ...s, toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      setState((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  }, []);

  useEffect(() => {
    const off = onMessage((data) => {
      if (!data || !data.action) return;
      switch (data.action) {
        case 'open':
          applyAccent(data.accentColor || '#ffffff');
          update({
            open: true,
            items: data.items || [],
            categories: data.categories || [],
            deals: data.deals || [],
            coins: data.coins || 0,
            playerName: data.playerName || 'Player',
            playerAvatar: data.playerAvatar || '',
            isAdmin: !!data.isAdmin,
            dealResetHour: data.dealResetHour || 0,
            locale: data.locale || {},
            logo: data.logo || '',
            shopName: data.shopName || 'Donator Shop',
            currencyName: data.currencyName || 'Coins',
            currencyIcon: data.currencyIcon || '',
            itemImagePath: data.itemImagePath || 'nui://ox_inventory/web/images/',
            storeUrl: data.storeUrl || '',
            accentColor: data.accentColor || '#ffffff',
          });
          break;
        case 'close':
          update({ open: false });
          break;
        case 'updateCoins':
          update({ coins: data.coins || 0 });
          break;
        case 'refreshItems':
          update({ items: data.items || [] });
          break;
        case 'refreshCategories':
          update({ categories: data.categories || [] });
          break;
        case 'refreshDeals':
          update({ deals: data.deals || [] });
          break;
        case 'notify':
          pushToast(data.message, data.type || 'inform');
          break;
        case 'testDriveHUD':
          if (data.mode === 'show') {
            update({
              testDrive: {
                active: true,
                duration: Number(data.duration) || 60,
                position: data.position || 'top',
                startedAt: Date.now(),
              },
            });
          } else {
            update({ testDrive: { active: false, duration: 0, position: 'top', startedAt: 0 } });
          }
          break;
        default:
          break;
      }
    });

    // ESC closes the shop — registered on the shared escape stack so any
    // dialog above it closes first, one layer per press.
    const escRef = { current: () => sendToLua('close') };
    pushEscapeLayer(escRef);

    // Tell Lua the UI is ready (idempotent on Lua side)
    sendToLua('uiReady', {});

    return () => {
      off();
      popEscapeLayer(escRef);
    };
  }, [update, pushToast]);

  const value = useMemo(() => ({ state, update, pushToast }), [state, update, pushToast]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useT() {
  const { state } = useApp();
  return (key, fallback, ...args) => {
    let s = (state.locale && state.locale[key]) || fallback || key;
    if (typeof s === 'string') {
      if (s.indexOf('{currency}') !== -1) {
        s = s.replace(/\{currency\}/g, state.currencyName || 'Coins');
      }
      if (s.indexOf('{shop}') !== -1) {
        s = s.replace(/\{shop\}/g, state.shopName || 'Donator Shop');
      }
    }
    if (args.length > 0) {
      let i = 0;
      s = String(s).replace(/%[sd]/g, () => args[i++] ?? '');
    }
    return s;
  };
}

export function useCurrency() {
  const { state } = useApp();
  return state.currencyName || 'Coins';
}

export function useShopName() {
  const { state } = useApp();
  return state.shopName || 'Donator Shop';
}

export function useStoreUrl() {
  const { state } = useApp();
  return state.storeUrl || '';
}

export function useCurrencyIcon() {
  const { state } = useApp();
  return state.currencyIcon || '';
}

export function useItemImagePath() {
  const { state } = useApp();
  return state.itemImagePath || 'nui://ox_inventory/web/images/';
}

export function useNotify() {
  return useApp().pushToast;
}
