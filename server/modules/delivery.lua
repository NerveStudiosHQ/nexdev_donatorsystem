
local M  = Nex.module('Delivery')
local FW = Nex.Framework
local DB = Nex.DB

local function tr(k, ...) return T and T(k, ...) or k end

-- ============================================================
-- Inventory resolver (honours Config.Inventory)
-- ============================================================
-- Resolves Config.Inventory + what's actually running into a single
-- backend tag.  'auto' prefers ox_inventory and falls back to the
-- framework adapter.  Any explicit override that isn't running falls
-- back the same way so a misconfigured server still delivers items.
local function inventoryBackend()
    local cfg = (Config and Config.Inventory) or 'auto'

    if cfg == 'ox' or (cfg == 'auto' and GetResourceState('ox_inventory') == 'started' and exports.ox_inventory) then
        if GetResourceState('ox_inventory') == 'started' and exports.ox_inventory then return 'ox' end
    end
    if cfg == 'qs' and GetResourceState('qs-inventory') == 'started' and exports['qs-inventory'] then
        return 'qs'
    end
    if cfg == 'ps' and GetResourceState('ps-inventory') == 'started' and exports['ps-inventory'] then
        return 'ps'
    end
    if cfg == 'qb' then return 'framework' end -- QBCore native = framework path
    return 'framework'
end

-- ============================================================
-- Inventory item delivery (items + tools, also weapons via ox_inv)
-- ============================================================
local function giveInventoryItem(src, name, count)
    count = count or 1
    local backend = inventoryBackend()

    if backend == 'ox' then
        local ok = exports.ox_inventory:AddItem(src, name, count)
        return ok and true or false
    end
    if backend == 'qs' then
        local ok = pcall(function() exports['qs-inventory']:AddItem(src, name, count) end)
        return ok
    end
    if backend == 'ps' then
        local ok = pcall(function() exports['ps-inventory']:AddItem(src, name, count) end)
        return ok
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

    -- Inventory-based weapon delivery (weapon_xxx item id).  Routes
    -- through the same Config.Inventory selector so ox / qs / ps all
    -- work uniformly.
    if invName and giveInventoryItem(src, invName, 1) then return true end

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
