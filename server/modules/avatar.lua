
local M = Nex.module('Avatar')

-- Cloudflare worker that proxies the Discord API so the game server
-- doesn't need a bot token.  GET /api/v1/user/<discordId> returns
-- { id, username, avatar = { id, link, is_animated }, global_name }.
local ENDPOINT = 'https://discord-api-cfworker.chroniclesla.workers.dev/api/v1/user/'

-- Resolved avatar URLs keyed by discord id.  '' means the lookup ran
-- and found nothing (no avatar set / unknown user) — cached too, so a
-- player without an avatar doesn't cost an HTTP hit on every shop open.
local cache = {}

local function getDiscordId(src)
    for _, id in ipairs(GetPlayerIdentifiers(src)) do
        if id:sub(1, 8) == 'discord:' then return id:sub(9) end
    end
    return nil
end

-- Async: resolves the player's Discord avatar URL and calls cb(url),
-- where url is '' whenever one can't be determined.
function M.get(src, cb)
    local discordId = getDiscordId(src)
    if not discordId then cb('') return end

    local hit = cache[discordId]
    if hit ~= nil then cb(hit) return end

    PerformHttpRequest(ENDPOINT .. discordId, function(status, body)
        local url = ''
        if status == 200 and body and body ~= '' then
            local ok, data = pcall(json.decode, body)
            if ok and type(data) == 'table' and type(data.avatar) == 'table'
                and type(data.avatar.link) == 'string' and data.avatar.link ~= '' then
                -- The worker's link has no extension; ask the CDN for a
                -- sized png (gif when the avatar is animated).
                local ext = data.avatar.is_animated and 'gif' or 'png'
                url = ('%s.%s?size=128'):format(data.avatar.link, ext)
            end
        end
        -- Only cache definitive answers; a transient worker error (429/5xx/
        -- timeout) shouldn't pin '' for the rest of the server session.
        if status == 200 or status == 404 then
            cache[discordId] = url
        end
        cb(url)
    end, 'GET', '', { ['Accept'] = 'application/json' })
end
