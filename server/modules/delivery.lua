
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

-- Returns a plate that isn't already present in `tbl`, so a random
-- collision can't make the INSERT die on the UNIQUE(plate) key.  Falls
-- back to a raw plate after 20 tries (astronomically unlikely) or if the
-- lookup query itself errors — in which case the INSERT surfaces the real
-- problem instead of this masking it.
local function uniquePlate(tbl)
    for _ = 1, 20 do
        local plate = generatePlate()
        local ok, taken = pcall(DB.scalar,
            ('SELECT 1 FROM %s WHERE plate = ? LIMIT 1'):format(tbl), { plate })
        if not ok or not taken then return plate end
    end
    return generatePlate()
end

-- Log the real reason an insert/resolve failed.  The old code swallowed
-- every DB error inside a bare pcall, so a schema mismatch looked
-- identical to "nothing happened" from the admin's side.
local function vehErr(stage, detail)
    print(('^1[nexdev_donatorsystem][vehicle]^7 %s: %s'):format(stage, tostring(detail)))
end

-- ============================================================
-- Schema-aware INSERT builder
-- ============================================================
-- The framework vehicle table is never vanilla on a real server: garage
-- scripts bolt extra columns onto it.  ZSX_Garages in particular adds
-- `parked_state`, `disabled`, `impounded_time` and `is_impounded`, and a
-- vehicle is only ever listed/spawnable when those are populated
-- (`disabled = 0`, `parked_state` = the garage being opened OR the
-- sentinel 'garage_not_defined').  Rather than hard-code one schema and
-- break the other, we introspect the live table once and only write
-- columns that actually exist — so the same code feeds a vanilla qb/esx
-- table and a ZSX-extended one alike.
local columnCache = {}
local function tableColumns(tbl)
    if columnCache[tbl] then return columnCache[tbl] end
    local cols = {}
    local ok, rows = pcall(DB.query,
        'SELECT COLUMN_NAME AS name FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
        { tbl })
    if ok and type(rows) == 'table' and #rows > 0 then
        for _, r in ipairs(rows) do
            if r.name then cols[r.name] = true end
        end
        columnCache[tbl] = cols
    end
    -- On a failed/empty lookup we deliberately DON'T cache, so it retries
    -- next purchase; the builder falls back to base columns this time.
    return cols
end

-- Builds `INSERT INTO tbl (...) VALUES (...)` from an ordered field list.
-- Each field is { name, value, isBase }.  When introspection succeeded we
-- include a field iff the column exists; if it failed we include only the
-- base columns every framework guarantees.
local function buildInsert(tbl, fields)
    local have  = tableColumns(tbl)
    local known = next(have) ~= nil
    local cols, marks, params = {}, {}, {}
    for _, f in ipairs(fields) do
        local include = known and (have[f[1]] == true) or (not known and f[3] == true)
        if include then
            cols[#cols + 1]     = '`' .. f[1] .. '`'
            marks[#marks + 1]   = '?'
            params[#params + 1] = f[2]
        end
    end
    return ('INSERT INTO `%s` (%s) VALUES (%s)'):format(
        tbl, table.concat(cols, ', '), table.concat(marks, ', ')), params
end

-- The JSON props blob every garage reads the model + condition out of.
-- We deliberately emit a COMPLETE vehicle-properties table with neutral
-- "brand new" defaults — the same shape ESX.Game.GetVehicleProperties /
-- lib.getVehicleProperties produce.  Garage scripts feed this straight
-- into SetVehicleProperties and many index fields like modEngine or
-- fuelLevel WITHOUT nil-guards (some reject a row that doesn't "look
-- like" a full property set).  A minimal { model, plate } blob spawns
-- fine from some garages and breaks others; the full shape works across
-- esx_advancedgarage, wasabi_advgarage, cgarage, loaf_garage, brutal,
-- ZSX_Garages, jg-advancedgarages, cd_garage, qb-garages, okokGarage,
-- qs-advancedgarages, ….
-- Returns the TABLE: the qbx_vehicles export consumes it as-is, the
-- direct-SQL paths json.encode it into the column value.
local function vehicleProps(hash, plate)
    return {
        model              = hash,
        plate              = plate,
        plateIndex         = 0,

        -- condition: brand new, full tank, clean.
        bodyHealth         = 1000.0,
        engineHealth       = 1000.0,
        tankHealth         = 1000.0,
        fuelLevel          = 100.0,
        dirtLevel          = 0.0,

        -- paint / colours (factory).
        color1             = 0,
        color2             = 0,
        pearlescentColor   = 0,
        wheelColor         = 0,
        interiorColor      = 0,
        dashboardColor     = 0,
        windowTint         = 0,
        xenonColor         = 255,
        neonEnabled        = { false, false, false, false },
        neonColor          = { 255, 255, 255 },
        tyreSmokeColor     = { 255, 255, 255 },

        -- wheels.
        wheels             = 0,
        modFrontWheels     = -1,
        modBackWheels      = -1,
        modCustomFrontWheels = false,
        modCustomBackWheels  = false,

        -- every cosmetic/performance mod slot: -1 = stock.
        modSpoilers        = -1,
        modFrontBumper     = -1,
        modRearBumper      = -1,
        modSideSkirt       = -1,
        modExhaust         = -1,
        modFrame           = -1,
        modGrille          = -1,
        modHood            = -1,
        modFender          = -1,
        modRightFender     = -1,
        modRoof            = -1,
        modEngine          = -1,
        modBrakes          = -1,
        modTransmission    = -1,
        modHorns           = -1,
        modSuspension      = -1,
        modArmor           = -1,
        modTurbo           = false,
        modSmokeEnabled    = false,
        modXenon           = false,
        modPlateHolder     = -1,
        modVanityPlate     = -1,
        modTrimA           = -1,
        modOrnaments       = -1,
        modDashboard       = -1,
        modDial            = -1,
        modDoorSpeaker     = -1,
        modSeats           = -1,
        modSteeringWheel   = -1,
        modShifterLeavers  = -1,
        modAPlate          = -1,
        modSpeakers        = -1,
        modTrunk           = -1,
        modHydrolic        = -1,   -- ESX's historical spelling; kept for compat
        modEngineBlock     = -1,
        modAirFilter       = -1,
        modStruts          = -1,
        modArchCover       = -1,
        modAerials         = -1,
        modTrimB           = -1,
        modTank            = -1,
        modWindows         = -1,
        modLivery          = -1,
        modRoofLivery      = -1,
        modLightbar        = -1,

        -- damage / state: undamaged.
        tyresCanBurst      = true,
        windowsBroken      = {},
        doorsBroken        = {},
        tyreBurst          = {},
        extras             = {},
    }
end

-- Garage name written into the routing columns (`parking` / `garage`).
-- Must exist in your garage script's config; ZSX ignores it (it keys off
-- parked_state) and cd_garage routes by its own garage_id default.
local function defaultGarage()
    return (Config and Config.VehicleGarage) or 'pillboxgarage'
end

-- Backfill garage-routing columns on a row some OTHER writer created
-- (qbx_vehicles:CreatePlayerVehicle inserts the canonical qbox row but
-- knows nothing about the columns garage scripts bolt on — ZSX's
-- parked_state/disabled in particular stay NULL, which ZSX treats as
-- "in no garage at all").  Only columns that actually exist are touched.
local function backfillRoutingColumns(tbl, plate)
    local have = tableColumns(tbl)
    if not next(have) then return end
    local sets, params = {}, {}
    for _, f in ipairs({
        { 'last_garage',    defaultGarage() },
        { 'stored',         1 },                    -- some QB forks
        { 'in_garage',      1 },                    -- cd_garage
        { 'parked_state',   'garage_not_defined' }, -- ZSX_Garages
        { 'disabled',       0 },                    -- ZSX_Garages
        { 'impounded_time', 0 },                    -- ZSX_Garages
        { 'is_impounded',   0 },                    -- ZSX_Garages
    }) do
        if have[f[1]] then
            sets[#sets + 1]     = '`' .. f[1] .. '` = ?'
            params[#params + 1] = f[2]
        end
    end
    if #sets == 0 then return end
    params[#params + 1] = plate
    local ok, err = pcall(DB.update,
        ('UPDATE `%s` SET %s WHERE `plate` = ?'):format(tbl, table.concat(sets, ', ')), params)
    if not ok then vehErr('routing backfill', err) end
end

-- ============================================================
-- Vehicle delivery — different DB schema per framework
-- ============================================================
local function registerVehicle(src, item)
    local spawn = item.spawnName
    if type(spawn) ~= 'string' or spawn == '' then
        vehErr('register', ('item %q has no spawn_name configured'):format(tostring(item.id)))
        return nil
    end

    local kind = FW.kind()

    -- Standalone: there is no framework vehicle table to persist into.
    -- Still hand the player the car (the dispatcher spawns it) — just
    -- skip the DB write rather than erroring against a missing table.
    if kind == 'none' then
        return generatePlate()
    end

    -- Match the framework's own hashing (qb/qbx write GetHashKey(...)).
    local hash = GetHashKey(spawn)

    if kind == 'esx' then
        -- ESX: owned_vehicles. `owner` = xPlayer.identifier; `vehicle` is
        -- the props blob (must carry the model).  ZSX columns appended when
        -- present; `stored` keeps vanilla esx garages happy.
        local owner = FW.getCitizenId(src) or FW.getLicense(src)
        if not owner or owner == '' then
            vehErr('register', 'could not resolve ESX owner identifier for source ' .. tostring(src))
            return nil
        end
        local plate = uniquePlate('owned_vehicles')
        local sql, params = buildInsert('owned_vehicles', {
            { 'owner',          owner,                     true  },
            { 'plate',          plate,                     true  },
            { 'vehicle',        json.encode(vehicleProps(hash, plate)), true },
            { 'type',           'car',                     true  },
            { 'stored',         1,                         false }, -- vanilla esx garage
            { 'state',          1,                         false }, -- ESX forks mirroring QB
            { 'in_garage',      1,                         false }, -- cd_garage
            { 'parking',        defaultGarage(),           false }, -- esx_advancedgarage / wasabi / loaf / okok
            { 'garage',         defaultGarage(),           false }, -- misc forks
            { 'last_garage',    defaultGarage(),           false },
            { 'parked_state',   'garage_not_defined',      false }, -- ZSX_Garages
            { 'disabled',       0,                         false }, -- ZSX_Garages
            { 'impounded_time', 0,                         false }, -- ZSX_Garages
            { 'is_impounded',   0,                         false }, -- ZSX_Garages
        })
        local ok, err = pcall(DB.insert, sql, params)
        if not ok then vehErr('owned_vehicles insert', err); return nil end
        return plate
    end

    -- QBCore / Qbox: player_vehicles.  `vehicle` = model name string,
    -- `mods` = props blob (ZSX reads the model out of THIS, not `vehicle`).
    local citizenid = FW.getCitizenId(src)
    if not citizenid or citizenid == '' then
        -- No loaded character = no valid owner key.  Fail loudly instead of
        -- writing a junk citizenid that no garage will ever match.
        vehErr('register', 'could not resolve citizenid for source ' .. tostring(src) .. ' (character not loaded?)')
        return nil
    end
    local plate = uniquePlate('player_vehicles')

    -- Qbox: let qbx_vehicles write the row.  It speaks the exact dialect
    -- the qbx ecosystem (and garage scripts running on it) expects — in
    -- particular it resolves `license` FROM the players table, which on
    -- qbox holds the license2: identifier; the GetPlayerIdentifiers
    -- license: string we'd write directly never matches it, and garage
    -- scripts that key off it can't see the row.  The plate must travel
    -- INSIDE props: CreatePlayerVehicle ignores a top-level plate field
    -- and would mint a random one.
    if kind == 'qbx' and GetResourceState('qbx_vehicles') == 'started' then
        local props = vehicleProps(hash, plate)
        local pOk, vehicleId, qErr = pcall(function()
            return exports.qbx_vehicles:CreatePlayerVehicle({
                model     = spawn,
                citizenid = citizenid,
                garage    = defaultGarage(),
                props     = props,
            })
        end)
        if pOk and vehicleId then
            backfillRoutingColumns('player_vehicles', plate)
            return plate
        end
        -- Fall through to the direct insert so the sale still completes.
        local reason = not pOk and vehicleId or (type(qErr) == 'table' and qErr.message) or qErr
        vehErr('qbx_vehicles CreatePlayerVehicle', reason or 'unknown error')
    end

    -- QBCore (or qbx_vehicles unavailable): schema-aware direct insert.
    -- Prefer the framework's own license value (qbox: license2:) over the
    -- raw identifier so the row matches what the players table holds.
    local p = FW.getPlayer(src)
    local license = (p and p.PlayerData and p.PlayerData.license) or FW.getLicense(src) or ''

    local sql, params = buildInsert('player_vehicles', {
        { 'license',        license,                    true  },
        { 'citizenid',      citizenid,                  true  },
        { 'vehicle',        spawn,                      true  },
        { 'hash',           hash,                       true  },
        { 'mods',           json.encode(vehicleProps(hash, plate)), true },
        { 'plate',          plate,                      true  },
        { 'garage',         defaultGarage(),            false }, -- qb-garages / jg / okok / qs
        { 'last_garage',    defaultGarage(),            false },
        { 'fuel',           100,                        false },
        { 'engine',         1000.0,                     false },
        { 'body',           1000.0,                     false },
        { 'state',          1,                          false }, -- qb: 1 = garaged
        { 'stored',         1,                          false }, -- some QB forks
        { 'in_garage',      1,                          false }, -- cd_garage
        { 'parked_state',   'garage_not_defined',       false }, -- ZSX_Garages
        { 'disabled',       0,                          false }, -- ZSX_Garages
        { 'impounded_time', 0,                          false }, -- ZSX_Garages
        { 'is_impounded',   0,                          false }, -- ZSX_Garages
    })
    local ok, err = pcall(DB.insert, sql, params)
    if not ok then vehErr('player_vehicles insert', err); return nil end
    return plate
end

-- ============================================================
-- Garage cache refresh
-- ============================================================
-- Garage scripts serve their menus from an in-memory cache built when the
-- player loads, so a row we INSERT directly is invisible to them until they
-- re-read the DB — that's why a freshly bought car shows "no stored
-- vehicles" until a relog/restart.  Nudge any supported garage that's
-- running to rebuild this player's list so the car appears immediately.
local function refreshGarageCache(src)
    -- ZSX_Garages: exports.ZSX_Garages:RefreshVehiclesListForPlayer(source)
    if GetResourceState('ZSX_Garages') == 'started' then
        pcall(function() exports.ZSX_Garages:RefreshVehiclesListForPlayer(src) end)
    end

    -- jaksam's vehicles_keys mirrors the player's OWNED vehicles from the
    -- DB into its own cache, so keys to a just-delivered car wouldn't work
    -- until reconnect without this nudge.
    for _, res in ipairs({ 'vehicles_keys', 'jaksam_vehicles_keys' }) do
        if GetResourceState(res) == 'started' then
            pcall(function() exports[res]:refreshPlayerOwnedVehicles(src, true) end)
        end
    end
end

-- ============================================================
-- Public dispatcher
-- ============================================================
function M.deliver(src, item)
    if item.category == 'vehicle' then
        local plate = registerVehicle(src, item)
        if not plate then return false, tr('failed_register_vehicle') end
        refreshGarageCache(src)

        -- The car is delivered parked, never spawned into the world: it is
        -- born with parked_state 'garage_not_defined' (ZSX lists it in any
        -- garage the player opens) / Config.VehicleGarage for the rest.
        -- Standalone is the one exception — there is no vehicle table, so
        -- spawning is the only way the player ever receives the car.
        if FW.kind() == 'none' then
            TriggerClientEvent('nexdev_donatorsystem:client:spawnVehicle', src, item.spawnName, plate)
        else
            TriggerClientEvent('nexdev_donatorsystem:client:notify', src,
                tr('vehicle_in_garage', plate), 'success')
        end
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
