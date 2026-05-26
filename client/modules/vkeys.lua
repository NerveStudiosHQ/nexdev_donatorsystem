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

function M.give(plate, model)
    if Config and Config.GiveVehicleKeys == false then return end
    if not plate or plate == '' then return end

    -- ============================================================
    -- Qbox official (qbx_vehiclekeys)
    -- Newer versions only expose GiveKeys() server-side, so we try
    -- the client export first and fall back to the qb-compat event
    -- which the qbx server listens for.
    -- ============================================================
    if running('qbx_vehiclekeys') then
        if hasExport('qbx_vehiclekeys', 'GiveKeys') then
            safeCall(function() exports.qbx_vehiclekeys:GiveKeys(plate) end)
        else
            safeCall(function() TriggerServerEvent('qb-vehiclekeys:server:AcquireVehicleKeys', plate) end)
        end
    end

    -- ============================================================
    -- QBCore default (qb-vehiclekeys)
    -- ============================================================
    if running('qb-vehiclekeys') then
        safeCall(function() TriggerEvent('vehiclekeys:client:SetOwner', plate) end)
        safeCall(function() TriggerServerEvent('qb-vehiclekeys:server:AcquireVehicleKeys', plate) end)
    end

    -- ============================================================
    -- wasabi_carlock / MrNewbVehicleKeys (original)
    -- ============================================================
    if running('wasabi_carlock') and hasExport('wasabi_carlock', 'GiveKey') then
        safeCall(function() exports.wasabi_carlock:GiveKey(plate) end)
    end
    if running('MrNewbVehicleKeys') and hasExport('MrNewbVehicleKeys', 'GiveKey') then
        safeCall(function() exports.MrNewbVehicleKeys:GiveKey(plate) end)
    end

    -- ============================================================
    -- qs-vehiclekeys
    -- ============================================================
    if running('qs-vehiclekeys') and hasExport('qs-vehiclekeys', 'GiveKeys') then
        safeCall(function() exports['qs-vehiclekeys']:GiveKeys(plate, model) end)
    end

    -- ============================================================
    -- Renewed-Vehiclekeys
    -- ============================================================
    if running('Renewed-Vehiclekeys') and hasExport('Renewed-Vehiclekeys', 'addKey') then
        safeCall(function() exports['Renewed-Vehiclekeys']:addKey(plate) end)
    end

    -- ============================================================
    -- t1ger_keys
    -- ============================================================
    if running('t1ger_keys') then
        safeCall(function() TriggerEvent('t1ger_keys:setOwner', plate) end)
    end

    -- ============================================================
    -- mono_carkeys
    -- ============================================================
    if running('mono_carkeys') and hasExport('mono_carkeys', 'GiveKey') then
        safeCall(function() exports.mono_carkeys:GiveKey(plate) end)
    end

    -- ============================================================
    -- jaksam_vehicles_keys / vehicles_keys
    -- ============================================================
    if running('vehicles_keys') or running('jaksam_vehicles_keys') then
        safeCall(function() TriggerEvent('vehicles_keys:selfGiveVehicleKeys', plate) end)
    end
end
