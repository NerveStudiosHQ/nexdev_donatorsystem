--[[
    nex_donatorsystem :: client/modules/vkeys.lua
    NEX Development | wreckzy

    Vehicle-keys bridge.  After we spawn a purchased / test-drive
    vehicle, this helper hands the player keys via whichever keys
    script the server is running.  Every common FiveM keys script is
    covered; missing ones are silently skipped via GetResourceState
    + pcall so a typo or stopped resource never blows up delivery.

    Supported (auto-detected):
      * qbx_vehiclekeys        - Qbox default
      * qb-vehiclekeys         - QBCore default
      * wasabi_carlock         - Wasabi / MrNewb fork
      * MrNewbVehicleKeys      - original
      * qs-vehiclekeys         - Quasar
      * Renewed-Vehiclekeys    - Renewed Scripts
      * t1ger_keys             - T1GER
      * mono_carkeys           - mono
      * jaksam_vehicles_keys   - jaksam / vehicles_keys
]]

local M = Nex.module('VKeys')

local function safeCall(fn)
    local ok, err = pcall(fn)
    if not ok and Config and Config.Debug then
        print(('^3[nex_donatorsystem][vkeys]^7 give skipped: %s'):format(tostring(err)))
    end
end

local function running(name)
    return GetResourceState(name) == 'started'
end

function M.give(plate, model)
    if Config and Config.GiveVehicleKeys == false then return end
    if not plate or plate == '' then return end

    -- Qbox official
    if running('qbx_vehiclekeys') and exports.qbx_vehiclekeys then
        safeCall(function() exports.qbx_vehiclekeys:GiveKeys(plate) end)
    end

    -- QBCore default
    if running('qb-vehiclekeys') then
        safeCall(function() TriggerEvent('vehiclekeys:client:SetOwner', plate) end)
        safeCall(function() TriggerServerEvent('qb-vehiclekeys:server:AcquireVehicleKeys', plate) end)
    end

    -- wasabi_carlock
    if running('wasabi_carlock') and exports.wasabi_carlock then
        safeCall(function() exports.wasabi_carlock:GiveKey(plate) end)
    end

    -- MrNewbVehicleKeys (original)
    if running('MrNewbVehicleKeys') and exports.MrNewbVehicleKeys then
        safeCall(function() exports.MrNewbVehicleKeys:GiveKey(plate) end)
    end

    -- qs-vehiclekeys
    if running('qs-vehiclekeys') and exports['qs-vehiclekeys'] then
        safeCall(function() exports['qs-vehiclekeys']:GiveKeys(plate, model) end)
    end

    -- Renewed-Vehiclekeys
    if running('Renewed-Vehiclekeys') and exports['Renewed-Vehiclekeys'] then
        safeCall(function() exports['Renewed-Vehiclekeys']:addKey(plate) end)
    end

    -- t1ger_keys
    if running('t1ger_keys') then
        safeCall(function() TriggerEvent('t1ger_keys:setOwner', plate) end)
    end

    -- mono_carkeys
    if running('mono_carkeys') and exports.mono_carkeys then
        safeCall(function() exports.mono_carkeys:GiveKey(plate) end)
    end

    -- jaksam_vehicles_keys / vehicles_keys
    if running('vehicles_keys') then
        safeCall(function() TriggerEvent('vehicles_keys:selfGiveVehicleKeys', plate) end)
    end
    if running('jaksam_vehicles_keys') then
        safeCall(function() TriggerEvent('vehicles_keys:selfGiveVehicleKeys', plate) end)
    end
end
