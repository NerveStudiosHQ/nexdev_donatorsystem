local M = Nex.module('VKeys')

-- Silently swallow "No such export" errors (the resource is running but
-- doesn't expose that specific API, which is normal across script
-- versions).  Anything else still prints when Config.Debug = true.
local function safeCall(fn)
    local ok, err = pcall(fn)
    if not ok and Config and Config.Debug then
        local msg = tostring(err or '')
        if msg:find('No such export', 1, true) then return end
        print(('^3[nexdev_donatorsystem][vkeys]^7 give skipped: %s'):format(msg))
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

-- Hop a hand-off over to the server for keys scripts whose give-keys API
-- is a SERVER export (qbx_vehiclekeys, jaksam's vehicles_keys).  The
-- server validates the plate (owned row, or a TSTxxxxx test plate)
-- before calling the export.
local function serverGive(system, plate, veh, kind)
    local netId = nil
    if veh and veh ~= 0 and DoesEntityExist(veh) then
        netId = NetworkGetNetworkIdFromEntity(veh)
    end
    TriggerServerEvent('nexdev_donatorsystem:server:giveVehicleKeys', {
        system = system, plate = plate, netId = netId, kind = kind,
    })
end

-- Pretty vehicle label for key menus that display one (t1ger temp keys).
local function displayNameFor(model)
    local ok, label = pcall(function()
        return GetLabelText(GetDisplayNameFromVehicleModel(joaat(model)))
    end)
    if ok and label and label ~= 'NULL' and label ~= '' then return label end
    return tostring(model)
end

-- ============================================================
-- Per-backend givers — fn(plate, model, veh, kind)
--   plate : plate string set on the entity / written to the DB
--   model : spawn name string
--   veh   : vehicle entity handle when available (may be nil/0)
--   kind  : 'purchase' (DB row already inserted) | 'testdrive'
-- ============================================================
local backends = {
    qbx = function(plate, _, veh, kind)
        if not running('qbx_vehiclekeys') then return end
        -- qbx's native API is the server export GiveKeys(src, vehicle); it
        -- still answers the qb compat event, used when no entity is known.
        if veh and veh ~= 0 and DoesEntityExist(veh) then
            serverGive('qbx', plate, veh, kind)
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
        -- Client-side GiveKey(plate) keys the LOCAL player — exactly who
        -- bought / is test-driving the car here.
        if running('wasabi_carlock') and hasExport('wasabi_carlock', 'GiveKey') then
            safeCall(function() exports.wasabi_carlock:GiveKey(plate) end)
        end
    end,
    mrnewb = function(plate, _, veh, kind)
        if not running('MrNewbVehicleKeys') then return end
        -- Documented client export is GiveKeysByPlate (the old GiveKey name
        -- never existed). Server export GiveKeysByPlate(src, plate) is the
        -- fallback for forks that dropped the client one.
        if hasExport('MrNewbVehicleKeys', 'GiveKeysByPlate') then
            safeCall(function() exports.MrNewbVehicleKeys:GiveKeysByPlate(plate) end)
        else
            serverGive('mrnewb', plate, veh, kind)
        end
    end,
    qs = function(plate, model)
        if running('qs-vehiclekeys') and hasExport('qs-vehiclekeys', 'GiveKeys') then
            -- Third arg bypasses Quasar's key-validation check so the give
            -- always sticks for a brand-new plate.
            safeCall(function() exports['qs-vehiclekeys']:GiveKeys(plate, model, true) end)
        end
    end,
    renewed = function(plate)
        if running('Renewed-Vehiclekeys') and hasExport('Renewed-Vehiclekeys', 'addKey') then
            safeCall(function() exports['Renewed-Vehiclekeys']:addKey(plate) end)
        end
    end,
    mk = function(plate, _, veh)
        if not running('mk_vehiclekeys') then return end
        -- mk's documented client export is AddKey(vehicleEntity); the qb
        -- compat event resolves by plate when no entity is at hand.
        if veh and veh ~= 0 and DoesEntityExist(veh) and hasExport('mk_vehiclekeys', 'AddKey') then
            safeCall(function() exports['mk_vehiclekeys']:AddKey(veh) end)
        else
            safeCall(function() TriggerEvent('vehiclekeys:client:SetOwner', plate) end)
        end
    end,
    t1ger = function(plate, model, _, kind)
        if not running('t1ger_keys') then return end
        if kind == 'testdrive' then
            -- Owned keys require the vehicle in the DB, which a test car
            -- never is — T1GER's temporary keys cover exactly this case.
            safeCall(function()
                exports['t1ger_keys']:GiveTemporaryKeys(plate, displayNameFor(model), 'testdrive')
            end)
        else
            -- Purchase: delivery.lua inserts the row BEFORE the spawn event
            -- reaches us, which t1ger's owned-keys flow requires.
            safeCall(function() TriggerServerEvent('t1ger_keys:updateOwnedKeys', plate, true) end)
        end
    end,
    mono = function(plate)
        if running('mono_carkeys') and hasExport('mono_carkeys', 'GiveKey') then
            safeCall(function() exports.mono_carkeys:GiveKey(plate) end)
        end
    end,
    jaksam = function(plate, _, veh, kind)
        -- The real jaksam API is the SERVER export giveVehicleKeysToPlayerId
        -- ('owned' / 'temporary'); the old vehicles_keys:selfGiveVehicleKeys
        -- client event isn't part of its documented surface.
        if running('vehicles_keys') or running('jaksam_vehicles_keys') then
            serverGive('jaksam', plate, veh, kind)
        end
    end,
    frealcar = function(plate)
        if running('F_RealCarKeysSystem') then
            safeCall(function() TriggerServerEvent('F_RealCarKeysSystem:generateVehicleKeys', plate) end)
        end
    end,
    cd = function(plate, model, _, kind)
        -- Codesign garage's built-in key system. AddKeys gives session keys;
        -- AddKeysOwnedVehicle also registers a bought car in the persistent
        -- keys UI (skipped for test drives).
        if not running('cd_garage') then return end
        safeCall(function() TriggerEvent('cd_garage:AddKeys', plate) end)
        if kind ~= 'testdrive' then
            safeCall(function() TriggerServerEvent('cd_garage:AddKeysOwnedVehicle', plate, joaat(model)) end)
        end
    end,
}

-- veh / kind are optional for backwards compatibility: omitted means a
-- purchased vehicle with no known entity handle.
function M.give(plate, model, veh, kind)
    if Config and Config.GiveVehicleKeys == false then return end
    if not plate or plate == '' then return end
    kind = kind == 'testdrive' and 'testdrive' or 'purchase'

    local choice = (Config and Config.VehicleKeysScript) or 'auto'
    if choice == 'none' then return end

    -- Explicit override: fire exactly one backend (still no-ops gracefully
    -- if that resource isn't actually started or the export is missing).
    if choice ~= 'auto' then
        local fn = backends[choice]
        if not fn then
            if Config and Config.Debug then
                print(('^3[nexdev_donatorsystem][vkeys]^7 unknown Config.VehicleKeysScript value %q'):format(tostring(choice)))
            end
            return
        end
        fn(plate, model, veh, kind)
        return
    end

    -- Auto: fire every backend whose resource is currently running.  Each
    -- backend gates on running()/hasExport(), so unrelated scripts are
    -- silently skipped.
    for _, fn in pairs(backends) do
        fn(plate, model, veh, kind)
    end
end

-- Revoke keys handed out for a test drive.  Only systems that persist keys
-- past the vehicle's despawn need this; session/entity-based systems lose
-- the keys with the car.  Best-effort, never throws.
function M.release(plate)
    if not plate or plate == '' then return end
    if running('cd_garage') then
        safeCall(function() TriggerEvent('cd_garage:RemoveKeys', plate) end)
    end
    if running('F_RealCarKeysSystem') then
        safeCall(function() TriggerEvent('F_RealCarKeysSystem:removeVehicleKeysByPlate', plate) end)
    end
    if running('MrNewbVehicleKeys') and hasExport('MrNewbVehicleKeys', 'RemoveKeysByPlate') then
        safeCall(function() exports.MrNewbVehicleKeys:RemoveKeysByPlate(plate) end)
    end
end
