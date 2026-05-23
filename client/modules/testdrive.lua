--[[
    nex_donatorsystem :: client/modules/testdrive.lua
    NEX Development | wreckzy

    Temporary test-drive vehicle.  Snapshots the player's position
    before teleporting, spawns the vehicle at Config.TestDriveLocation,
    hands them keys so they can actually drive it, then on timer
    expiry (or resource stop) deletes the vehicle and teleports the
    player back to exactly where they came from.
]]

local M     = Nex.module('TestDrive')
local UI    = Nex.UI
local VKEYS = Nex.VKeys

M.active = false
local activeVehicle = nil
local returnPos     = nil    -- vec3 of where the player was standing
local returnHeading = 0.0

local function teleportBack()
    if not returnPos then return end
    local ped = PlayerPedId()
    -- If player is in any vehicle, kick them out first so the teleport doesn't take the vehicle with them.
    if IsPedInAnyVehicle(ped, false) then
        TaskLeaveVehicle(ped, GetVehiclePedIsIn(ped, false), 16)
        Wait(150)
    end
    SetEntityCoords(ped, returnPos.x, returnPos.y, returnPos.z, false, false, false, false)
    SetEntityHeading(ped, returnHeading)
    returnPos = nil
end

function M.stop()
    if not M.active then return end
    M.active = false
    if activeVehicle and DoesEntityExist(activeVehicle) then
        SetEntityAsMissionEntity(activeVehicle, true, true)
        DeleteVehicle(activeVehicle)
    end
    activeVehicle = nil
    teleportBack()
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

    -- Snapshot where the player is BEFORE teleporting.  We restore
    -- this exact position when the test drive ends.
    local ped       = PlayerPedId()
    returnPos       = GetEntityCoords(ped)
    returnHeading   = GetEntityHeading(ped)

    local spawn = Config.TestDriveLocation
    local veh = CreateVehicle(model, spawn.x, spawn.y, spawn.z, spawn.w or 0.0, true, false)
    SetModelAsNoLongerNeeded(model)

    if not DoesEntityExist(veh) then
        UI.notify(T('failed_load_vehicle'), 'error')
        returnPos = nil
        return
    end

    local plate = ('TST%05d'):format(math.random(0, 99999))
    SetVehicleNumberPlateText(veh, plate)
    SetVehicleOnGroundProperly(veh)
    SetEntityAsMissionEntity(veh, true, true)
    SetPedIntoVehicle(ped, veh, -1)

    -- Hand keys so common keys scripts let the player actually drive.
    if VKEYS and VKEYS.give then VKEYS.give(plate, spawnName) end

    M.active        = true
    activeVehicle   = veh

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
