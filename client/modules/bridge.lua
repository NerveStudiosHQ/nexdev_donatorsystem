--[[
    nex_donatorsystem :: client/modules/bridge.lua
    NEX Development | wreckzy

    NUI -> server callback bridge.  Most NUI callbacks just forward
    the payload to a matching server callback; this file exposes a
    tiny `bridge(name, eventName)` factory so each forward is one
    line of code instead of a 7-line repeat.
]]

local UI = Nex.UI
local TD = Nex.TestDrive

-- React side fires this once it's mounted.  No-op response so the
-- console doesn't complain about an unregistered callback.
RegisterNUICallback('uiReady', function(_, cb)
    cb({ ok = true })
end)

RegisterNUICallback('close', function(_, cb)
    UI.close()
    cb({ ok = true })
end)

RegisterNUICallback('notify', function(data, cb)
    UI.notify(data and data.message, data and data.type or 'inform')
    cb({ ok = true })
end)

-- Player clicked the Tebex storefront button: copy the configured URL
-- to their clipboard so they can paste it into a browser (FiveM CEF
-- can't open external URLs directly).
RegisterNUICallback('openStore', function(_, cb)
    local url = (Config and Config.StoreURL) or ''
    if url == '' then
        UI.notify('No store URL is configured.', 'error')
        cb({ ok = false })
        return
    end
    SetClipboard(url)
    UI.notify('Store link copied! Paste it in your browser.', 'success')
    cb({ ok = true })
end)

RegisterNUICallback('testDrive', function(data, cb)
    lib.callback('nex_donatorsystem:server:getItem', false, function(item)
        if not item then
            cb({ success = false, message = T('item_not_found') })
            return
        end
        if item.category ~= 'vehicle' or not item.spawnName or item.spawnName == '' then
            cb({ success = false, message = T('vehicle_not_found') })
            return
        end
        cb({ success = true })
        UI.close()
        TD.start(item.spawnName)
    end, data and data.itemId)
end)

local function bridge(name, serverEvent)
    RegisterNUICallback(name, function(data, cb)
        lib.callback(serverEvent, false, function(result)
            cb(result or { success = false, message = 'No response from server' })
        end, data or {})
    end)
end

bridge('purchaseItem',         'nex_donatorsystem:server:purchaseItem')
bridge('purchaseDeal',         'nex_donatorsystem:server:purchaseDeal')
bridge('redeemCode',           'nex_donatorsystem:server:redeemCode')
bridge('getAdminStats',        'nex_donatorsystem:server:getAdminStats')
bridge('getRecentTransactions','nex_donatorsystem:server:getRecentTransactions')
bridge('getTopSelling',        'nex_donatorsystem:server:getTopSelling')
bridge('getOnlinePlayers',     'nex_donatorsystem:server:getOnlinePlayers')
bridge('getPurchaseHistory',   'nex_donatorsystem:server:getPurchaseHistory')
bridge('adminCreateItem',      'nex_donatorsystem:server:adminCreateItem')
bridge('adminEditItem',        'nex_donatorsystem:server:adminEditItem')
bridge('adminDeleteItem',      'nex_donatorsystem:server:adminDeleteItem')
bridge('adminCreateCategory',  'nex_donatorsystem:server:adminCreateCategory')
bridge('adminEditCategory',    'nex_donatorsystem:server:adminEditCategory')
bridge('adminDeleteCategory',  'nex_donatorsystem:server:adminDeleteCategory')
bridge('adminCreateDeal',      'nex_donatorsystem:server:adminCreateDeal')
bridge('adminDeleteDeal',      'nex_donatorsystem:server:adminDeleteDeal')
bridge('adminClearAll',        'nex_donatorsystem:server:adminClearAll')
bridge('adminGiveCoins',       'nex_donatorsystem:server:adminGiveCoins')
bridge('adminSetCoins',        'nex_donatorsystem:server:adminSetCoins')
bridge('adminSaveSettings',    'nex_donatorsystem:server:adminSaveSettings')
bridge('adminResetSettings',   'nex_donatorsystem:server:adminResetSettings')
