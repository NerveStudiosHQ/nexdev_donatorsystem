
local M     = Nex.module('Vehicle')
local VKEYS = Nex.VKeys

function M.spawnPurchased(spawnName, plate)
    if not spawnName or spawnName == '' then return false end
    local model = joaat(spawnName)
    if not IsModelInCdimage(model) or not IsModelAVehicle(model) then
        return false
    end

    RequestModel(model)
    local deadline = GetGameTimer() + 5000
    while not HasModelLoaded(model) and GetGameTimer() < deadline do Wait(10) end
    if not HasModelLoaded(model) then return false end

    local ped     = PlayerPedId()
    local coords  = GetEntityCoords(ped)
    local heading = GetEntityHeading(ped)
    local fwd     = GetEntityForwardVector(ped)
    local sx      = coords.x + fwd.x * (Config.TestDriveSpawnDistance or 5.0)
    local sy      = coords.y + fwd.y * (Config.TestDriveSpawnDistance or 5.0)

    local veh = CreateVehicle(model, sx, sy, coords.z, heading + 90.0, true, false)
    SetModelAsNoLongerNeeded(model)
    if not DoesEntityExist(veh) then return false end

    SetVehicleNumberPlateText(veh, plate)
    SetVehicleOnGroundProperly(veh)
    SetVehicleEngineOn(veh, true, true, false)

    local netId = NetworkGetNetworkIdFromEntity(veh)
    SetNetworkIdCanMigrate(netId, true)
    SetVehicleHasBeenOwnedByPlayer(veh, true)
    SetEntityAsMissionEntity(veh, true, true)

    -- Hand keys via every supported keys script so the player can drive
    -- immediately after delivery.  No-op if Config.GiveVehicleKeys = false.
    -- 'purchase' = permanent/owned keys; the DB row was inserted before
    -- this event fired, which DB-backed key scripts (t1ger, jaksam) need.
    if VKEYS and VKEYS.give then VKEYS.give(plate, spawnName, veh, 'purchase') end

    TriggerServerEvent('nexdev_donatorsystem:server:vehicleSpawned', netId, plate)
    return true
end
