
local UI  = Nex.UI
local TD  = Nex.TestDrive
local VEH = Nex.Vehicle

-- ============================================================
-- Server -> client net events
-- ============================================================
RegisterNetEvent('nexdev_donatorsystem:client:updateCoins', function(coins)
    SendNUIMessage({ action = 'updateCoins', coins = coins or 0 })
end)

RegisterNetEvent('nexdev_donatorsystem:client:refreshItems', function(items)
    SendNUIMessage({ action = 'refreshItems', items = items or {} })
end)

RegisterNetEvent('nexdev_donatorsystem:client:refreshCategories', function(categories)
    SendNUIMessage({ action = 'refreshCategories', categories = categories or {} })
end)

RegisterNetEvent('nexdev_donatorsystem:client:refreshDeals', function(deals)
    SendNUIMessage({ action = 'refreshDeals', deals = deals or {} })
end)

RegisterNetEvent('nexdev_donatorsystem:client:notify', function(msg, ntype)
    UI.notify(msg, ntype)
end)

RegisterNetEvent('nexdev_donatorsystem:client:spawnVehicle', function(spawnName, plate)
    if not VEH.spawnPurchased(spawnName, plate) then
        UI.notify(T('failed_spawn_vehicle'), 'error')
        return
    end
    UI.notify(T('vehicle_purchased', plate), 'success')
end)

RegisterNetEvent('nexdev_donatorsystem:client:forceClose', function()
    UI.close()
end)

-- ============================================================
-- Command + keybind
-- ============================================================
local cmd = (Config and Config.Command) or 'prettyshop'
RegisterCommand(cmd, function() UI.open() end, false)

if Config and Config.Key and Config.Key ~= '' then
    RegisterKeyMapping(cmd, Config.KeyDescription or 'Open Coin Shop', 'keyboard', Config.Key)
end

-- ============================================================
-- Cleanup
-- ============================================================
AddEventHandler('onResourceStop', function(res)
    if res ~= GetCurrentResourceName() then return end
    if UI.isOpen then UI.setFocus(false) end
    if TD.active then TD.stop() end
end)
