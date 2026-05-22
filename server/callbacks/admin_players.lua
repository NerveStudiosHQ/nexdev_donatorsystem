--[[
    nex_donatorsystem :: server/callbacks/admin_players.lua
    NEX Development | wreckzy

    Admin endpoints for stats, transaction history, top-selling items,
    online player listing, and direct coin manipulation.
]]

local FW    = Nex.Framework
local SEC   = Nex.Security
local COINS = Nex.Coins
local DB    = Nex.DB
local WH    = Nex.Webhook

local function tr(k, ...) return T and T(k, ...) or k end
local function notify(src, msg, ntype)
    TriggerClientEvent('nex_donatorsystem:client:notify', src, msg, ntype or 'inform')
end

-- ============================================================
-- Read-only stats
-- ============================================================
SEC.protectedCallback('getAdminStats', { admin = true }, function()
    return {
        totalPackages = DB.scalar('SELECT COUNT(*) FROM nex_donatorsystem_items') or 0,
        totalSales    = DB.scalar('SELECT COUNT(*) FROM nex_donatorsystem_purchases') or 0,
        coinsSpent24h = DB.scalar('SELECT COALESCE(SUM(price), 0) FROM nex_donatorsystem_purchases WHERE purchased_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)') or 0,
        activePlayers = #GetPlayers(),
    }
end)

SEC.protectedCallback('getRecentTransactions', { admin = true }, function()
    local rows = DB.query('SELECT identifier, item_id, price, purchased_at FROM nex_donatorsystem_purchases ORDER BY purchased_at DESC LIMIT 25')
    local out = {}
    for _, r in ipairs(rows or {}) do
        out[#out + 1] = {
            identifier = r.identifier,
            itemId     = r.item_id,
            price      = tonumber(r.price) or 0,
            date       = tostring(r.purchased_at),
        }
    end
    return out
end)

SEC.protectedCallback('getTopSelling', { admin = true }, function()
    local rows = DB.query([[
        SELECT p.item_id, COUNT(*) AS sales, COALESCE(i.name, p.item_id) AS name
        FROM nex_donatorsystem_purchases p
        LEFT JOIN nex_donatorsystem_items i ON i.id = p.item_id
        GROUP BY p.item_id
        ORDER BY sales DESC
        LIMIT 10
    ]])
    local out = {}
    for _, r in ipairs(rows or {}) do
        out[#out + 1] = { id = r.item_id, name = r.name, sales = tonumber(r.sales) or 0 }
    end
    return out
end)

SEC.protectedCallback('getOnlinePlayers', { admin = true }, function()
    local list = {}
    for _, pid in ipairs(GetPlayers()) do
        local p = tonumber(pid)
        list[#list + 1] = {
            id    = p,
            name  = FW.getPlayerName(p),
            coins = COINS.get(FW.getIdentifier(p)),
        }
    end
    table.sort(list, function(a, b) return a.id < b.id end)
    return list
end)

SEC.protectedCallback('getPurchaseHistory', { admin = true }, function()
    local rows = DB.query([[
        SELECT 'purchase' AS kind, identifier, item_id AS detail, price, purchased_at AS at
        FROM nex_donatorsystem_purchases
        UNION ALL
        SELECT 'redeem' AS kind, identifier, redeem_key AS detail, coins_added AS price, redeemed_at AS at
        FROM nex_donatorsystem_redeems
        ORDER BY at DESC
        LIMIT 50
    ]])
    local out = {}
    for _, r in ipairs(rows or {}) do
        out[#out + 1] = {
            kind       = r.kind,
            identifier = r.identifier,
            detail     = r.detail,
            price      = tonumber(r.price) or 0,
            date       = tostring(r.at),
        }
    end
    return out
end)

-- ============================================================
-- Coin manipulation
-- ============================================================
local function coinAction(src, data, mode)
    local okT, target = SEC.isPositiveInt(data.targetId, 1, 65535)
    local okA, amount = SEC.isPositiveInt(data.amount, 0, 9999999999)
    if not okT or not okA then
        return { success = false, message = tr('invalid_target_amount') }
    end
    if not GetPlayerName(target) then
        return { success = false, message = tr('target_not_found') }
    end

    local tIdentifier = FW.getIdentifier(target)
    local newBalance
    if mode == 'set' then
        newBalance = COINS.set(tIdentifier, amount)
    else
        newBalance = COINS.add(tIdentifier, amount)
    end

    local currencyTxt = (Config and Config.CurrencyName) or 'Coins'

    TriggerClientEvent('nex_donatorsystem:client:updateCoins', target, newBalance)
    if mode == 'set' then
        notify(target, tr('coins_set_to', newBalance), 'inform')
        WH.send('admin', '⚙️ ' .. currencyTxt .. ' Set',
            ('**%s** set **%s** (%d) %s to **%d**.'):format(FW.getPlayerName(src), FW.getPlayerName(target), target, currencyTxt, newBalance))
        return { success = true, message = tr('set_coins_msg', target, newBalance) }
    end
    notify(target, tr('received_coins', amount), 'success')
    WH.send('admin', '💰 ' .. currencyTxt .. ' Given',
        ('**%s** gave **%d** %s to **%s** (%d).'):format(FW.getPlayerName(src), amount, currencyTxt, FW.getPlayerName(target), target))
    return { success = true, message = tr('gave_coins', amount, target) }
end

SEC.protectedCallback('adminGiveCoins', { admin = true }, function(src, data)
    return coinAction(src, data, 'give')
end)

SEC.protectedCallback('adminSetCoins', { admin = true }, function(src, data)
    return coinAction(src, data, 'set')
end)
