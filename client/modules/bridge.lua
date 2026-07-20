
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

-- Player clicked the Tebex storefront button: hand the configured URL
-- back to the JS side, which passes it to invokeNative('openUrl').
-- FiveM's "open this website?" confirmation renders in the main UI
-- frame above the NUI and takes input priority, so the shop stays
-- open and focused the whole time.
RegisterNUICallback('openStore', function(_, cb)
    local url = (Config and Config.StoreURL) or ''
    if url == '' then
        UI.notify('No store URL is configured.', 'error')
        cb({ ok = false })
        return
    end
    cb({ ok = true, url = url })
end)

RegisterNUICallback('testDrive', function(data, cb)
    lib.callback('nexdev_donatorsystem:server:getItem', false, function(item)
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

bridge('purchaseItem',         'nexdev_donatorsystem:server:purchaseItem')
bridge('purchaseDeal',         'nexdev_donatorsystem:server:purchaseDeal')
bridge('redeemCode',           'nexdev_donatorsystem:server:redeemCode')
bridge('getAdminStats',        'nexdev_donatorsystem:server:getAdminStats')
bridge('getRecentTransactions','nexdev_donatorsystem:server:getRecentTransactions')
bridge('getTopSelling',        'nexdev_donatorsystem:server:getTopSelling')
bridge('getOnlinePlayers',     'nexdev_donatorsystem:server:getOnlinePlayers')
bridge('getPurchaseHistory',   'nexdev_donatorsystem:server:getPurchaseHistory')
bridge('adminCreateItem',      'nexdev_donatorsystem:server:adminCreateItem')
bridge('adminEditItem',        'nexdev_donatorsystem:server:adminEditItem')
bridge('adminDeleteItem',      'nexdev_donatorsystem:server:adminDeleteItem')
bridge('adminCreateCategory',  'nexdev_donatorsystem:server:adminCreateCategory')
bridge('adminEditCategory',    'nexdev_donatorsystem:server:adminEditCategory')
bridge('adminDeleteCategory',  'nexdev_donatorsystem:server:adminDeleteCategory')
bridge('adminCreateDeal',      'nexdev_donatorsystem:server:adminCreateDeal')
bridge('adminDeleteDeal',      'nexdev_donatorsystem:server:adminDeleteDeal')
bridge('adminClearAll',        'nexdev_donatorsystem:server:adminClearAll')
bridge('adminGiveCoins',       'nexdev_donatorsystem:server:adminGiveCoins')
bridge('adminSetCoins',        'nexdev_donatorsystem:server:adminSetCoins')
bridge('adminSaveSettings',    'nexdev_donatorsystem:server:adminSaveSettings')
bridge('adminResetSettings',   'nexdev_donatorsystem:server:adminResetSettings')
