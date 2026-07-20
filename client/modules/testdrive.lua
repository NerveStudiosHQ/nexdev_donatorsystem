
local M     = Nex.module('TestDrive')
local UI    = Nex.UI
local VKEYS = Nex.VKeys

M.active = false
local activeVehicle = nil
local activePlate   = nil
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
    -- Revoke the temp keys on systems that persist them past despawn.
    if activePlate and VKEYS and VKEYS.release then VKEYS.release(activePlate) end
    activePlate = nil
    if activeVehicle and DoesEntityExist(activeVehicle) then
        SetEntityAsMissionEntity(activeVehicle, true, true)
        DeleteVehicle(activeVehicle)
    end
    activeVehicle = nil
    teleportBack()
    SendNUIMessage({ action = 'testDriveHUD', mode = 'hide' })
    -- Send the player back to the main routing bucket.  Fire-and-forget
    -- is fine here - they're already back at their original coords.
    TriggerServerEvent('nexdev_donatorsystem:server:exitTestDriveBucket')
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

    -- Move to an isolated routing bucket BEFORE spawning the car so the
    -- vehicle ends up in the player's private bucket (entities inherit
    -- the bucket of their creator at network registration time).  Awaits
    -- the server ack via ox_lib callback so we don't race the move.
    if lib and lib.callback and lib.callback.await then
        lib.callback.await('nexdev_donatorsystem:server:enterTestDriveBucket', false)
    else
        TriggerServerEvent('nexdev_donatorsystem:server:enterTestDriveBucket')
        Wait(150) -- best-effort delay when ox_lib callbacks unavailable
    end

    local spawn = Config.TestDriveLocation
    local veh = CreateVehicle(model, spawn.x, spawn.y, spawn.z, spawn.w or 0.0, true, false)
    SetModelAsNoLongerNeeded(model)

    if not DoesEntityExist(veh) then
        UI.notify(T('failed_load_vehicle'), 'error')
        returnPos = nil
        -- Spawn failed AFTER the bucket move - release it so the
        -- player isn't stranded in an empty private world.
        TriggerServerEvent('nexdev_donatorsystem:server:exitTestDriveBucket')
        return
    end

    local plate = ('TST%05d'):format(math.random(0, 99999))
    SetVehicleNumberPlateText(veh, plate)
    SetVehicleOnGroundProperly(veh)
    SetEntityAsMissionEntity(veh, true, true)
    SetPedIntoVehicle(ped, veh, -1)

    -- Hand keys so common keys scripts let the player actually drive.
    -- 'testdrive' = temporary keys where the script distinguishes
    -- (jaksam, t1ger); revoked again in M.stop via VKEYS.release.
    if VKEYS and VKEYS.give then VKEYS.give(plate, spawnName, veh, 'testdrive') end

    M.active        = true
    activeVehicle   = veh
    activePlate     = plate

    local duration = Config.TestDriveDuration or 60
    UI.notify(T('test_drive_started', duration), 'success')

    -- Push the timer HUD up to the React layer.  The NUI runs its own
    -- countdown from this initial duration; we only send 'hide' when the
    -- drive ends so the two stay in sync without per-second messaging.
    SendNUIMessage({
        action   = 'testDriveHUD',
        mode     = 'show',
        duration = duration,
        position = (Config and Config.TestDriveHUDPosition) or 'top',
    })

    -- Timer thread: ends the drive when the configured duration elapses.
    CreateThread(function()
        local left = duration
        while left > 0 and M.active do
            Wait(1000)
            left = left - 1
        end
        M.stop()
    end)

    -- Exit watcher: ends the drive the moment the player leaves the seat.
    -- 1.5s grace period lets the SetPedIntoVehicle animation fully settle
    -- before we start checking, and we require ~1s of sustained "not in
    -- vehicle" to avoid false triggers during seat-swap animations.
    CreateThread(function()
        Wait(1500)
        local missed = 0
        while M.active do
            Wait(400)
            if not activeVehicle or not DoesEntityExist(activeVehicle) then
                M.stop()
                return
            end
            if IsPedInVehicle(PlayerPedId(), activeVehicle, false) then
                missed = 0
            else
                missed = missed + 1
                if missed >= 3 then
                    M.stop()
                    return
                end
            end
        end
    end)
end
