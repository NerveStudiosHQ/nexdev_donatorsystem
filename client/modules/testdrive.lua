--[[
    nex_donatorsystem :: client/modules/testdrive.lua
    NEX Development | wreckzy

    Temporary test-drive vehicle.  Spawns at Config.TestDriveLocation,
    seats the player, and tears down after Config.TestDriveDuration
    seconds (or when the resource stops).
]]

local M  = Nex.module('TestDrive')
local UI = Nex.UI

M.active = false
local activeVehicle = nil

function M.stop()
    if not M.active then return end
    M.active = false
    if activeVehicle and DoesEntityExist(activeVehicle) then
        SetEntityAsMissionEntity(activeVehicle, true, true)
        DeleteVehicle(activeVehicle)
    end
    activeVehicle = nil
    UI.notify(T('test_drive_ended'), 'inform')
end

function M.start(spawnName)
    if M.active then
        UI.notify(T('test_drive_already_active'), 'error')
        return
    end
    if not spawnName or spawnName == '' then
        UI.notify(T('vehicle_not_found'), 'error')
        return
    end

    local model = joaat(spawnName)
    if not IsModelInCdimage(model) or not IsModelAVehicle(model) then
        UI.notify(T('vehicle_not_found'), 'error')
        return
    end

    RequestModel(model)
    local deadline = GetGameTimer() + 5000
    while not HasModelLoaded(model) and GetGameTimer() < deadline do Wait(10) end
    if not HasModelLoaded(model) then
        UI.notify(T('failed_load_vehicle'), 'error')
        return
    end

    local spawn = Config.TestDriveLocation
    local veh = CreateVehicle(model, spawn.x, spawn.y, spawn.z, spawn.w or 0.0, true, false)
    SetModelAsNoLongerNeeded(model)

    if not DoesEntityExist(veh) then
        UI.notify(T('failed_load_vehicle'), 'error')
        return
    end

    SetVehicleNumberPlateText(veh, ('TST%05d'):format(math.random(0, 99999)))
    SetVehicleOnGroundProperly(veh)
    SetEntityAsMissionEntity(veh, true, true)
    SetPedIntoVehicle(PlayerPedId(), veh, -1)

    M.active = true
    activeVehicle = veh

    local duration = Config.TestDriveDuration or 60
    UI.notify(T('test_drive_started', duration), 'success')

    CreateThread(function()
        local left = duration
        while left > 0 and M.active do
            Wait(1000)
            left = left - 1
        end
        M.stop()
    end)
end
