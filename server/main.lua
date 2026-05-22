--[[
    ╔══════════════════════════════════════════════════════════╗
    ║   nex_donatorsystem :: server/main.lua                   ║
    ║   NEX Development | wreckzy                              ║
    ║                                                          ║
    ║   Boot entry point.  All business logic lives in the     ║
    ║   Nex.* modules; this file just wires console commands,  ║
    ║   net events, periodic threads, and the initial cache    ║
    ║   load.                                                  ║
    ╚══════════════════════════════════════════════════════════╝
]]

local FW    = Nex.Framework
local SEC   = Nex.Security
local CACHE = Nex.Cache
local COINS = Nex.Coins
local DB    = Nex.DB

local function tr(k, ...) return T and T(k, ...) or k end
local function notify(src, msg, ntype)
    TriggerClientEvent('nex_donatorsystem:client:notify', src, msg, ntype or 'inform')
end

-- ============================================================
-- Console / admin commands
-- ============================================================
RegisterCommand('givecoins', function(src, args)
    if src ~= 0 and not SEC.isAdmin(src) then
        notify(src, tr('no_permission'), 'error'); return
    end
    local target = tonumber(args[1])
    local amount = tonumber(args[2])
    if not target or not amount then
        if src ~= 0 then notify(src, tr('usage_givecoins'), 'error') end
        return
    end
    if not GetPlayerName(target) then
        if src ~= 0 then notify(src, tr('target_not_found'), 'error') end
        return
    end
    local newBalance = COINS.add(FW.getIdentifier(target), amount)
    TriggerClientEvent('nex_donatorsystem:client:updateCoins', target, newBalance)
    notify(target, tr('received_coins', amount), 'success')
    if src ~= 0 then notify(src, tr('gave_coins', amount, target), 'success') end
end, false)

RegisterCommand('setcoins', function(src, args)
    if src ~= 0 and not SEC.isAdmin(src) then
        notify(src, tr('no_permission'), 'error'); return
    end
    local target = tonumber(args[1])
    local amount = tonumber(args[2])
    if not target or not amount then
        if src ~= 0 then notify(src, tr('usage_setcoins'), 'error') end
        return
    end
    if not GetPlayerName(target) then
        if src ~= 0 then notify(src, tr('target_not_found'), 'error') end
        return
    end
    COINS.set(FW.getIdentifier(target), amount)
    TriggerClientEvent('nex_donatorsystem:client:updateCoins', target, amount)
    notify(target, tr('coins_set_to', amount), 'inform')
    if src ~= 0 then notify(src, tr('set_coins_msg', target, amount), 'success') end
end, false)

-- ============================================================
-- Net events
-- ============================================================
RegisterNetEvent('nex_donatorsystem:server:vehicleSpawned', function(_, _)
    -- Hook point for external systems (key/fuel/garage scripts).
end)

-- ============================================================
-- Background workers
-- ============================================================
CreateThread(function()
    while true do
        Wait(5 * 60 * 1000)
        local before = #CACHE.deals
        CACHE.loadDeals()
        if #CACHE.deals ~= before then
            CACHE.broadcastDeals()
        end
    end
end)

CreateThread(function()
    local resetHour = (Config and Config.DealResetHour) or 0
    while true do
        local now = os.date('*t')
        local secondsToReset
        if now.hour < resetHour then
            secondsToReset = (resetHour - now.hour) * 3600 - now.min * 60 - now.sec
        else
            secondsToReset = ((24 - now.hour) + resetHour) * 3600 - now.min * 60 - now.sec
        end
        Wait(math.max(60, secondsToReset) * 1000)
        DB.update('DELETE FROM nex_donatorsystem_deals')
        CACHE.loadDeals()
        CACHE.broadcastDeals()
    end
end)

-- ============================================================
-- Bootstrap
-- ============================================================
CreateThread(function()
    while GetResourceState('oxmysql') ~= 'started' do Wait(100) end
    Wait(250)

    -- Auto-deploy DB schema (idempotent) so the resource is drag-and-drop.
    Nex.Schema.ensureTables()

    CACHE.loadItems()
    CACHE.loadCategories()
    CACHE.loadDeals()
    CACHE.loadSettings()
    print(('^2[nex_donatorsystem]^7 Loaded %d items, %d categories, %d deals.'):format(
        #CACHE.items, #CACHE.categories, #CACHE.deals))
end)
