--[[
    nex_donatorsystem :: server/modules/framework.lua
    NEX Development | wreckzy

    Framework bridge.  Detects whether qbx_core or qb-core is running
    and exposes a small, uniform API for the rest of the resource so
    callers never have to branch on framework type.
]]

local M = Nex.module('Framework')

local detected

function M.kind()
    if detected then return detected end
    if GetResourceState('qbx_core') == 'started' and exports.qbx_core then
        detected = 'qbx'
    elseif GetResourceState('qb-core') == 'started' and exports['qb-core'] then
        detected = 'qb'
    else
        detected = 'none'
    end
    return detected
end

local qbCore
local function qb()
    if qbCore then return qbCore end
    qbCore = exports['qb-core']:GetCoreObject()
    return qbCore
end

function M.getPlayer(src)
    local k = M.kind()
    if k == 'qbx' then return exports.qbx_core:GetPlayer(src) end
    if k == 'qb'  then return qb().Functions.GetPlayer(src) end
    return nil
end

function M.getPlayerName(src)
    local p = M.getPlayer(src)
    if p and p.PlayerData and p.PlayerData.charinfo then
        local ci = p.PlayerData.charinfo
        return (ci.firstname or '') .. ' ' .. (ci.lastname or '')
    end
    return GetPlayerName(src) or 'Player'
end

function M.getCitizenId(src)
    local p = M.getPlayer(src)
    return p and p.PlayerData and p.PlayerData.citizenid or nil
end

function M.getLicense(src)
    for _, id in ipairs(GetPlayerIdentifiers(src)) do
        if id:sub(1, 8) == 'license:' then return id end
    end
    return nil
end

-- License is the universal coin-wallet key.  Falls back to source-id
-- only if a player somehow has no license identifier.
function M.getIdentifier(src)
    return M.getLicense(src) or ('source:%d'):format(src)
end
