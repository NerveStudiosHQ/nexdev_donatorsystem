
local FW    = Nex.Framework
local SEC   = Nex.Security
local CACHE = Nex.Cache
local COINS = Nex.Coins
local DB    = Nex.DB

local function tr(k, ...) return T and T(k, ...) or k end
local function notify(src, msg, ntype)
    TriggerClientEvent('nexdev_donatorsystem:client:notify', src, msg, ntype or 'inform')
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
    TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', target, newBalance)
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
    TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', target, amount)
    notify(target, tr('coins_set_to', amount), 'inform')
    if src ~= 0 then notify(src, tr('set_coins_msg', target, amount), 'success') end
end, false)

-- ============================================================
-- Net events
-- ============================================================
RegisterNetEvent('nexdev_donatorsystem:server:vehicleSpawned', function(_, _)
    -- Hook point for external systems (key/fuel/garage scripts).
end)

-- ============================================================
-- Vehicle-keys server dispatcher
-- ============================================================
-- Some keys scripts only expose their give-keys API as a SERVER export
-- (qbx_vehiclekeys, jaksam's vehicles_keys, MrNewbVehicleKeys fallback).
-- client/modules/vkeys.lua hops those hand-offs over here.
--
-- Because any client can fire a net event, the plate is validated first:
-- a test-drive grant must look like our TSTxxxxx temp plate, and a
-- purchase grant must reference a vehicle row the caller actually owns
-- (delivery.lua inserts the row before the spawn event reaches the
-- client, so a real buyer always passes).
local function plateBelongsTo(src, plate)
    local kind = FW.kind()
    if kind == 'none' then return true end   -- standalone: no table to check

    if kind == 'esx' then
        -- delivery.lua writes owner = citizenid OR license, so accept either.
        local citizenid = FW.getCitizenId(src)
        local license   = FW.getLicense(src)
        local ok, hit = pcall(DB.scalar,
            'SELECT 1 FROM owned_vehicles WHERE plate = ? AND owner IN (?, ?) LIMIT 1',
            { plate, citizenid or '', license or '' })
        return ok and hit ~= nil
    end

    local citizenid = FW.getCitizenId(src)
    if not citizenid or citizenid == '' then return false end
    local ok, hit = pcall(DB.scalar,
        'SELECT 1 FROM player_vehicles WHERE plate = ? AND citizenid = ? LIMIT 1',
        { plate, citizenid })
    return ok and hit ~= nil
end

RegisterNetEvent('nexdev_donatorsystem:server:giveVehicleKeys', function(data)
    local src = source
    if type(data) ~= 'table' then return end

    local plate = data.plate
    if type(plate) ~= 'string' or plate == '' or #plate > 16 then return end
    local kind = data.kind == 'testdrive' and 'testdrive' or 'purchase'

    if kind == 'testdrive' then
        if not plate:match('^TST%d%d%d%d%d$') then return end
    elseif not plateBelongsTo(src, plate) then
        return
    end

    local system = data.system
    if system == 'jaksam' then
        local res = GetResourceState('vehicles_keys') == 'started' and 'vehicles_keys'
                 or GetResourceState('jaksam_vehicles_keys') == 'started' and 'jaksam_vehicles_keys'
                 or nil
        if res then
            pcall(function()
                exports[res]:giveVehicleKeysToPlayerId(
                    src, plate, kind == 'testdrive' and 'temporary' or 'owned')
            end)
        end

    elseif system == 'qbx' and GetResourceState('qbx_vehiclekeys') == 'started' then
        local netId = tonumber(data.netId)
        local veh = netId and NetworkGetEntityFromNetworkId(netId) or 0
        if veh ~= 0 and DoesEntityExist(veh) then
            pcall(function() exports.qbx_vehiclekeys:GiveKeys(src, veh) end)
        end

    elseif system == 'mrnewb' and GetResourceState('MrNewbVehicleKeys') == 'started' then
        pcall(function() exports.MrNewbVehicleKeys:GiveKeysByPlate(src, plate) end)
    end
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
        DB.update('DELETE FROM nexdev_donatorsystem_deals')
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
    print(('^2[nexdev_donatorsystem]^7 Loaded %d items, %d categories, %d deals.'):format(
        #CACHE.items, #CACHE.categories, #CACHE.deals))
end)
