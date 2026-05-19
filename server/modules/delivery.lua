--[[
    nex_donatorsystem :: server/modules/delivery.lua
    NEX Development | wreckzy

    Item delivery layer.  Dispatches on item category to give the
    player a vehicle (registered in player_vehicles + spawned via
    client event), an inventory item, or a weapon (also routed
    through ox_inventory in modern Qbox setups).
]]

local M  = Nex.module('Delivery')
local FW = Nex.Framework
local DB = Nex.DB

local function tr(k, ...) return T and T(k, ...) or k end

local function giveInventoryItem(src, name, count)
    count = count or 1
    if GetResourceState('ox_inventory') == 'started' and exports.ox_inventory then
        local ok = exports.ox_inventory:AddItem(src, name, count)
        return ok and true or false
    end
    local p = FW.getPlayer(src)
    if p and p.Functions and p.Functions.AddItem then
        return p.Functions.AddItem(name, count, false) and true or false
    end
    return false
end

local PLATE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
local function generatePlate()
    local out = {}
    for _ = 1, 8 do
        local i = math.random(1, #PLATE_CHARS)
        out[#out + 1] = PLATE_CHARS:sub(i, i)
    end
    return table.concat(out)
end

local function registerVehicle(src, item)
    local plate     = generatePlate()
    local citizenid = FW.getCitizenId(src) or ('NEX' .. tostring(src))
    local license   = FW.getLicense(src) or ''
    local hash      = joaat(item.spawnName)

    local ok = pcall(function()
        DB.insert(
            'INSERT INTO player_vehicles (license, citizenid, vehicle, hash, mods, plate, fakeplate, garage, fuel, engine, body, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            { license, citizenid, item.spawnName, hash, '{}', plate, '', 'pillboxgarage', 100, 1000.0, 1000.0, 1 }
        )
    end)
    return ok and plate or nil
end

function M.deliver(src, item)
    if item.category == 'vehicle' then
        local plate = registerVehicle(src, item)
        if not plate then return false, tr('failed_register_vehicle') end
        TriggerClientEvent('nex_donatorsystem:client:spawnVehicle', src, item.spawnName, plate)
        return true
    end

    if item.category == 'weapon' then
        local invName = item.itemName
        if (not invName or invName == '') and item.weaponName and item.weaponName ~= '' then
            invName = item.weaponName:lower()
        end
        if not invName or invName == '' then return false, tr('failed_give_weapon') end
        if not giveInventoryItem(src, invName, 1) then return false, tr('failed_give_weapon') end
        return true
    end

    if not item.itemName or item.itemName == '' then
        return false, tr('failed_give_item')
    end
    if not giveInventoryItem(src, item.itemName, item.itemCount or 1) then
        return false, tr('failed_give_item')
    end
    return true
end
