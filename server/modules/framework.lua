
local M = Nex.module('Framework')

local detected

-- Map the user-facing Config.Framework values to internal kind tags.
local CONFIG_MAP = {
    qbox        = 'qbx',
    qbcore      = 'qb',
    esx         = 'esx',
    standalone  = 'none',
}

function M.kind()
    if detected then return detected end

    -- Honour the explicit Config.Framework override before any auto-detect.
    local cfg = (Config and Config.Framework or 'auto')
    if cfg and cfg ~= 'auto' then
        detected = CONFIG_MAP[cfg]
        if not detected then
            print(('^1[nexdev_donatorsystem][framework]^7 unknown Config.Framework value %q - falling back to auto'):format(tostring(cfg)))
        else
            return detected
        end
    end

    if GetResourceState('qbx_core') == 'started' and exports.qbx_core then
        detected = 'qbx'
    elseif GetResourceState('qb-core') == 'started' and exports['qb-core'] then
        detected = 'qb'
    elseif GetResourceState('es_extended') == 'started' then
        detected = 'esx'
    else
        detected = 'none'
    end
    return detected
end

-- ============================================================
-- qb-core shared object cache
-- ============================================================
local qbCore
local function qb()
    if qbCore then return qbCore end
    qbCore = exports['qb-core']:GetCoreObject()
    return qbCore
end

-- ============================================================
-- ESX shared object cache (handles both modern + legacy)
-- ============================================================
local esx
local function loadESX()
    if esx then return esx end
    -- Modern ESX (1.10+) exposes the shared object via export
    if exports.es_extended and exports.es_extended.getSharedObject then
        local ok, obj = pcall(function() return exports.es_extended:getSharedObject() end)
        if ok and obj then esx = obj; return esx end
    end
    -- Some forks still rely on the legacy global
    if _G.ESX then esx = _G.ESX; return esx end
    return nil
end

-- ============================================================
-- Player resolution
-- ============================================================
function M.getPlayer(src)
    local k = M.kind()
    if k == 'qbx' then return exports.qbx_core:GetPlayer(src) end
    if k == 'qb'  then return qb().Functions.GetPlayer(src) end
    if k == 'esx' then
        local ESX = loadESX()
        if ESX and ESX.GetPlayerFromId then return ESX.GetPlayerFromId(src) end
    end
    return nil
end

function M.getPlayerName(src)
    local k = M.kind()
    local p = M.getPlayer(src)

    -- ESX: xPlayer has firstName / lastName / getName()
    if k == 'esx' and p then
        local first = p.firstName or (p.get and p.get('firstName')) or ''
        local last  = p.lastName  or (p.get and p.get('lastName'))  or ''
        local full  = (first .. ' ' .. last):gsub('^%s+', ''):gsub('%s+$', '')
        if full ~= '' then return full end
        if p.getName then
            local ok, name = pcall(function() return p:getName() end)
            if ok and name and name ~= '' then return name end
        end
    end

    -- QBCore / Qbox: PlayerData.charinfo.{firstname,lastname}
    if p and p.PlayerData and p.PlayerData.charinfo then
        local ci = p.PlayerData.charinfo
        return (ci.firstname or '') .. ' ' .. (ci.lastname or '')
    end

    return GetPlayerName(src) or 'Player'
end

-- Returns the framework's primary character identifier.
--   QBCore / Qbox  -> PlayerData.citizenid  (8-char alphanumeric)
--   ESX            -> xPlayer.identifier    (steam:hex / license:hex)
-- Used as the `citizenid` / `owner` column when persisting vehicles.
function M.getCitizenId(src)
    local k = M.kind()
    local p = M.getPlayer(src)
    if k == 'esx' and p then
        return p.identifier or (p.get and p.get('identifier')) or nil
    end
    return p and p.PlayerData and p.PlayerData.citizenid or nil
end

function M.getLicense(src)
    for _, id in ipairs(GetPlayerIdentifiers(src)) do
        if id:sub(1, 8) == 'license:' then return id end
    end
    return nil
end

-- License is the universal coin-wallet key.  Works for every framework
-- because `license:` is a FiveM identifier, not a framework one.
function M.getIdentifier(src)
    return M.getLicense(src) or ('source:%d'):format(src)
end
