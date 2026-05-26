
local M  = Nex.module('Delivery')
local FW = Nex.Framework
local DB = Nex.DB

local function tr(k, ...) return T and T(k, ...) or k end

-- ============================================================
-- Inventory item delivery (items + tools, also weapons via ox_inv)
-- ============================================================
local function giveInventoryItem(src, name, count)
    count = count or 1
    -- ox_inventory: works on Qbox / QBCore / ESX-with-ox installs.
    if GetResourceState('ox_inventory') == 'started' and exports.ox_inventory then
        local ok = exports.ox_inventory:AddItem(src, name, count)
        return ok and true or false
    end

    local p = FW.getPlayer(src)
    if not p then return false end

    -- ESX native
    if FW.kind() == 'esx' and p.addInventoryItem then
        local ok = pcall(function() p.addInventoryItem(name, count) end)
        return ok
    end

    -- QBCore / Qbox native
    if p.Functions and p.Functions.AddItem then
        return p.Functions.AddItem(name, count, false) and true or false
    end

    return false
end

-- ============================================================
-- Weapon delivery
-- ============================================================
local function giveWeapon(src, item)
    -- Pull the name once; falls back from itemName -> weaponName.
    local invName = (item.itemName and item.itemName ~= '') and item.itemName
                 or (item.weaponName and item.weaponName ~= '' and item.weaponName:lower())

    -- ox_inventory treats weapons as items (weapon_xxx).
    if invName and GetResourceState('ox_inventory') == 'started' and exports.ox_inventory then
        if exports.ox_inventory:AddItem(src, invName, 1) then return true end
    end

    local p = FW.getPlayer(src)
    if not p then return false end

    -- ESX uses xPlayer.addWeapon('WEAPON_XXX', ammo)
    if FW.kind() == 'esx' and p.addWeapon then
        local wep = (item.weaponName and item.weaponName ~= '') and item.weaponName or invName
        if not wep or wep == '' then return false end
        local upper = wep:upper()
        if not upper:match('^WEAPON_') then upper = 'WEAPON_' .. upper end
        local ok = pcall(function() p.addWeapon(upper, 250) end)
        return ok
    end

    -- QBCore / Qbox native (treat as inventory item if no ox_inv)
    if invName and p.Functions and p.Functions.AddItem then
        return p.Functions.AddItem(invName, 1, false) and true or false
    end

    return false
end

-- ============================================================
-- Plate generation
-- ============================================================
local PLATE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
local function generatePlate()
    local out = {}
    for _ = 1, 8 do
        local i = math.random(1, #PLATE_CHARS)
        out[#out + 1] = PLATE_CHARS:sub(i, i)
    end
    return table.concat(out)
end

-- ============================================================
-- Vehicle delivery — different DB schema per framework
-- ============================================================
local function registerVehicle(src, item)
    local plate = generatePlate()
    local kind  = FW.kind()

    if kind == 'esx' then
        -- ESX schema: owned_vehicles(owner, plate, vehicle, type)
        --   owner   = xPlayer.identifier (steam:hex / license:hex)
        --   vehicle = JSON props blob, must include model + plate
        --   type    = 'car' (or boat / plane / helicopter)
        local owner = FW.getCitizenId(src) or FW.getLicense(src) or ''
        local props = json.encode({ model = joaat(item.spawnName), plate = plate })
        local ok = pcall(function()
            DB.insert(
                'INSERT INTO owned_vehicles (owner, plate, vehicle, type) VALUES (?, ?, ?, ?)',
                { owner, plate, props, 'car' }
            )
        end)
        return ok and plate or nil
    end

    -- QBCore / Qbox schema: player_vehicles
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

-- ============================================================
-- Public dispatcher
-- ============================================================
function M.deliver(src, item)
    if item.category == 'vehicle' then
        local plate = registerVehicle(src, item)
        if not plate then return false, tr('failed_register_vehicle') end
        TriggerClientEvent('nex_donatorsystem:client:spawnVehicle', src, item.spawnName, plate)
        return true
    end

    if item.category == 'weapon' then
        if giveWeapon(src, item) then return true end
        return false, tr('failed_give_weapon')
    end

    -- item / tool
    if not item.itemName or item.itemName == '' then
        return false, tr('failed_give_item')
    end
    if not giveInventoryItem(src, item.itemName, item.itemCount or 1) then
        return false, tr('failed_give_item')
    end
    return true
end
