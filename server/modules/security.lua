--[[
    nex_donatorsystem :: server/modules/security.lua
    NEX Development | wreckzy

    Security layer:
      * isAdmin(src)            - license whitelist check
      * checkRate(src, name)    - per-source / per-callback sliding window
      * requireAdmin(src, name) - admin gate + anti-cheat strike system
      * input validators        - type/range/whitelist helpers
      * protectedCallback(...)  - wraps lib.callback.register with rate
                                  limit and optional admin enforcement
]]

local M  = Nex.module('Security')
local FW = Nex.Framework

-- ============================================================
-- Admin whitelist (license-based)
-- ============================================================
function M.isAdmin(src)
    local lic = FW.getLicense(src)
    if not lic or not Config or not Config.Admins then return false end
    for _, a in ipairs(Config.Admins) do
        if a == lic then return true end
    end
    return false
end

-- ============================================================
-- Rate limiting (per source, per callback name)
-- ============================================================
local RATE_WINDOW_MS = 10000     -- 10s sliding window
local RATE_LIMITS = {
    purchaseItem      = 5,
    purchaseDeal      = 5,
    redeemCode        = 3,       -- Tebex calls are expensive; cap hard
    getShopData       = 6,
    getItem           = 30,
    admin             = 20,      -- baseline for admin-only callbacks
    default           = 30,
}

local hits = {}   -- hits[src][name] = { ts1, ts2, ... }

local function purge(arr, cutoff)
    local i = 1
    while i <= #arr do
        if arr[i] < cutoff then table.remove(arr, i) else i = i + 1 end
    end
end

function M.checkRate(src, name, limit)
    limit = limit or RATE_LIMITS[name] or RATE_LIMITS.default
    local now = GetGameTimer()
    hits[src] = hits[src] or {}
    hits[src][name] = hits[src][name] or {}
    purge(hits[src][name], now - RATE_WINDOW_MS)
    if #hits[src][name] >= limit then return false end
    table.insert(hits[src][name], now)
    return true
end

AddEventHandler('playerDropped', function()
    hits[source] = nil
end)

-- ============================================================
-- Anti-cheat: strike system for forged admin-only callbacks
-- ============================================================
local strikes = {}
local MAX_STRIKES = 5

function M.flagAdminAbuse(src, callback)
    strikes[src] = (strikes[src] or 0) + 1
    print(('^1[nex_donatorsystem][security]^7 src=%d hit admin callback `%s` without permission (strike %d/%d)')
        :format(src, callback or '?', strikes[src], MAX_STRIKES))
    if strikes[src] >= MAX_STRIKES then
        DropPlayer(src, 'Suspicious activity detected (nex_donatorsystem).')
        strikes[src] = nil
    end
end

function M.requireAdmin(src, callback)
    if M.isAdmin(src) then return true end
    M.flagAdminAbuse(src, callback)
    return false
end

AddEventHandler('playerDropped', function()
    strikes[source] = nil
end)

-- ============================================================
-- Input validators
-- ============================================================
local PRICE_MAX = 999999999

function M.isString(v, maxLen)
    if type(v) ~= 'string' then return false end
    if maxLen and #v > maxLen then return false end
    return true
end

function M.isNonEmptyString(v, maxLen)
    return M.isString(v, maxLen) and v ~= ''
end

function M.isPositiveInt(v, min, max)
    local n = tonumber(v)
    if not n then return false end
    if n ~= math.floor(n) then return false end
    if n < (min or 1) then return false end
    if max and n > max then return false end
    return true, n
end

function M.isStringArray(arr, maxItems, maxLen)
    if type(arr) ~= 'table' then return false end
    if maxItems and #arr > maxItems then return false end
    for _, v in ipairs(arr) do
        if type(v) ~= 'string' or (maxLen and #v > maxLen) then return false end
    end
    return true
end

function M.sanitizeString(v, maxLen)
    if type(v) ~= 'string' then return '' end
    if maxLen and #v > maxLen then v = v:sub(1, maxLen) end
    return v
end

function M.isValidPrice(v)
    return M.isPositiveInt(v, 1, PRICE_MAX)
end

-- ============================================================
-- Protected callback wrapper
-- ============================================================
function M.protectedCallback(name, opts, handler)
    opts = opts or {}
    lib.callback.register('nex_donatorsystem:server:' .. name, function(src, payload)
        if opts.admin and not M.requireAdmin(src, name) then
            return { success = false, message = (T and T('no_permission')) or 'No permission' }
        end
        local limit = opts.admin and RATE_LIMITS.admin or (RATE_LIMITS[name] or RATE_LIMITS.default)
        if not M.checkRate(src, name, limit) then
            return { success = false, message = 'Slow down. Try again in a few seconds.' }
        end
        return handler(src, payload or {})
    end)
end
