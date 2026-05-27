local M = Nex.module('VKeys')

-- Silently swallow "No such export" errors (the resource is running but
-- doesn't expose that specific API, which is normal across script
-- versions).  Anything else still prints when Config.Debug = true.
local function safeCall(fn)
    local ok, err = pcall(fn)
    if not ok and Config and Config.Debug then
        local msg = tostring(err or '')
        if msg:find('No such export', 1, true) then return end
        print(('^3[nex_donatorsystem][vkeys]^7 give skipped: %s'):format(msg))
    end
end

local function running(name)
    return GetResourceState(name) == 'started'
end

-- Returns true if the resource exposes the named export function.  Uses
-- pcall because exports.<res>.<name> errors when the export is missing.
local function hasExport(resource, name)
    local ok, fn = pcall(function() return exports[resource][name] end)
    return ok and fn ~= nil
end

-- ============================================================
-- Per-backend givers
-- ============================================================
local backends = {
    qbx = function(plate)
        if not running('qbx_vehiclekeys') then return end
        if hasExport('qbx_vehiclekeys', 'GiveKeys') then
            safeCall(function() exports.qbx_vehiclekeys:GiveKeys(plate) end)
        else
            safeCall(function() TriggerServerEvent('qb-vehiclekeys:server:AcquireVehicleKeys', plate) end)
        end
    end,
    qb = function(plate)
        if not running('qb-vehiclekeys') then return end
        safeCall(function() TriggerEvent('vehiclekeys:client:SetOwner', plate) end)
        safeCall(function() TriggerServerEvent('qb-vehiclekeys:server:AcquireVehicleKeys', plate) end)
    end,
    wasabi = function(plate)
        if running('wasabi_carlock') and hasExport('wasabi_carlock', 'GiveKey') then
            safeCall(function() exports.wasabi_carlock:GiveKey(plate) end)
        end
    end,
    mrnewb = function(plate)
        if running('MrNewbVehicleKeys') and hasExport('MrNewbVehicleKeys', 'GiveKey') then
            safeCall(function() exports.MrNewbVehicleKeys:GiveKey(plate) end)
        end
    end,
    qs = function(plate, model)
        if running('qs-vehiclekeys') and hasExport('qs-vehiclekeys', 'GiveKeys') then
            safeCall(function() exports['qs-vehiclekeys']:GiveKeys(plate, model) end)
        end
    end,
    renewed = function(plate)
        if running('Renewed-Vehiclekeys') and hasExport('Renewed-Vehiclekeys', 'addKey') then
            safeCall(function() exports['Renewed-Vehiclekeys']:addKey(plate) end)
        end
    end,
    t1ger = function(plate)
        if running('t1ger_keys') then
            safeCall(function() TriggerEvent('t1ger_keys:setOwner', plate) end)
        end
    end,
    mono = function(plate)
        if running('mono_carkeys') and hasExport('mono_carkeys', 'GiveKey') then
            safeCall(function() exports.mono_carkeys:GiveKey(plate) end)
        end
    end,
    jaksam = function(plate)
        if running('vehicles_keys') or running('jaksam_vehicles_keys') then
            safeCall(function() TriggerEvent('vehicles_keys:selfGiveVehicleKeys', plate) end)
        end
    end,
}

function M.give(plate, model)
    if Config and Config.GiveVehicleKeys == false then return end
    if not plate or plate == '' then return end

    local choice = (Config and Config.VehicleKeysScript) or 'auto'
    if choice == 'none' then return end

    -- Explicit override: fire exactly one backend (still no-ops gracefully
    -- if that resource isn't actually started or the export is missing).
    if choice ~= 'auto' then
        local fn = backends[choice]
        if not fn then
            if Config and Config.Debug then
                print(('^3[nex_donatorsystem][vkeys]^7 unknown Config.VehicleKeysScript value %q'):format(tostring(choice)))
            end
            return
        end
        fn(plate, model)
        return
    end

    -- Auto: fire every backend whose resource is currently running.  Each
    -- backend gates on running()/hasExport(), so unrelated scripts are
    -- silently skipped.
    for _, fn in pairs(backends) do
        fn(plate, model)
    end
end
